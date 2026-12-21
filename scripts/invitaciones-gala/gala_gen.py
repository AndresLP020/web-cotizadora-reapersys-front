"""Genera los componentes TSX de las 25 plantillas de gala a partir de la conversión mecánica (html2jsx). Uso: python3 -I gala_gen.py conv-gala salida"""
import sys, os, re, json
SRC, OUT = sys.argv[1], sys.argv[2]
FONTS = {
 "Cinzel": "--ivf-cinzel", "Cinzel Decorative": "--ivf-cinzel-deco", "Cormorant Garamond": "--ivf-cormorant", "Great Vibes": "--ivf-great-vibes",
 "Italiana": "--ivf-italiana", "Italianno": "--ivf-italianno", "Josefin Sans": "--ivf-josefin", "Jost": "--ivf-jost", "Limelight": "--ivf-limelight",
 "Lora": "--ivf-lora", "Marcellus": "--ivf-marcellus", "Parisienne": "--ivf-parisienne", "Pinyon Script": "--ivf-pinyon", "Playfair Display": "--ivf-playfair",
 "Poiret One": "--ivf-poiret", "Bodoni Moda": "--ivf-bodoni",
}
CATS = {"1": "boda", "2": "xv", "3": "bautizo", "4": "presentacion", "5": "cumpleanos"}
COMPOS = {"clasica": "clasica", "clasico": "clasica", "sobre": "sobre", "editorial": "editorial", "arco": "arco"}
index = []
for f in sorted(os.listdir(SRC)):
    if not f.endswith(".txt"): continue
    base = f[:-4]; cat, num, rest = base.split("-", 2)
    txt = open(os.path.join(SRC, f), encoding="utf-8").read()
    jsx = txt.split("===JSX=== */", 1)[1].strip()
    # Cuenta regresiva: el script se sustituye por un hook de React.
    target = None
    m = re.search(r"new Date\('([0-9T:\-]+)'\)", jsx)
    if m: target = m.group(1)
    jsx = re.sub(r"<script>.*?</script>", "", jsx, flags=re.S).strip()
    # SVG sensible a mayúsculas
    jsx = re.sub(r" viewbox=", " viewBox=", jsx)
    for tag in ("radialGradient", "linearGradient", "clipPath", "textPath"):
        jsx = re.sub(rf"<(/?){tag.lower()}\b", rf"<\1{tag}", jsx)
    jsx = jsx.replace(' text-anchor=', ' textAnchor=')
    # Tipografías → variables de next/font
    def font_repl(mm):
        name = mm.group(1)
        return f'"var({FONTS[name]}), {mm.group(2)}"'
    jsx = re.sub(r"\"'([A-Za-z ]+)', ?([a-z-]+)\"", font_repl, jsx)
    jsx = re.sub(r'fontFamily="([A-Za-z ]+), ?([a-z-]+)"', lambda mm: f'style={{{{ fontFamily: "var({FONTS[mm.group(1)]}), {mm.group(2)}" }}}}', jsx)
    # IDs únicos por invitación
    ids = sorted(set(re.findall(r' id="([A-Za-z0-9]+)"', jsx)) - {"cdD", "cdH", "cdM", "cdS"})
    for i in ids:
        jsx = jsx.replace(f' id="{i}"', f' id={{ids.{i}}}')
        jsx = jsx.replace(f'"url(#{i})"', f'{{`url(#${{ids.{i}}})`}}')
        jsx = jsx.replace(f'url(#{i})', f'url(#${{ids.{i}}})')
        jsx = jsx.replace(f'href="#{i}"', f'href={{`#${{ids.{i}}}`}}')
    # Valores de estilo ({ fill: "url(#id)" }) con url(#id) → plantilla literal (solo dentro de objetos de estilo).
    jsx = re.sub(r'(: )"([^"{}]*\$\{ids\.[A-Za-z0-9]+\}[^"{}]*)"', r'\1`\2`', jsx)
    # Contadores
    for k, expr in (("cdD", "cd.d"), ("cdH", "cd.h"), ("cdM", "cd.m"), ("cdS", "cd.s")):
        jsx, n = re.subn(rf' id="{k}"([^>]*)>0<', rf'\1>{{{expr}}}<', jsx)
        if target and n != 1: raise SystemExit(f"{f}: contador {k} no encontrado ({n})")
    # Botón principal
    jsx, nb = re.subn(r'<a href="#"( className="[^"]*")?( style=\{\{.*?\}\})>', lambda mm: f"<Cta onConfirm={{onConfirm}}{mm.group(1) or ''}{mm.group(2)}>", jsx, flags=re.S)
    jsx = jsx.replace("</a>", "</Cta>")
    if nb != 1: raise SystemExit(f"{f}: botones {nb}")
    # Raíz
    jsx = jsx.replace("<div style={{", '<div className="ivt-root ivg" style={{', 1)
    jsx, nr = re.subn(r'(className="ivt-root ivg" style=\{)(\{[^{}]*\})(\}>)', r'\1\2 as CSSProperties\3', jsx, count=1)
    if nr != 1: raise SystemExit(f"{f}: estilo raíz")
    comp = "Gala" + "".join(p.capitalize() for p in re.split(r"[-_]", f"{CATS[cat]}-{num}-{rest}"))
    # Diseños cuyo nombre no dice su composición (ver catalog.ts).
    KIND_FIX = {"2-2": "clasica", "5-1": "editorial", "5-3": "clasica"}
    kind = KIND_FIX.get(f"{cat}-{num}") or next((v for k, v in COMPOS.items() if rest.startswith(k)), "ilustracion")
    hooks = []
    imports = ['import type { CSSProperties } from "react";', 'import { Cta } from "../cta";', 'import type { GalaTemplateProps } from "./types";']
    if ids:
        imports.append('import { useSvgIds } from "../svg-ids";')
        hooks.append(f'  const ids = useSvgIds({", ".join(json.dumps(i) for i in ids)});')
    if target:
        imports.append('import { useCountdown } from "./countdown";')
        hooks.append(f'  const cd = useCountdown("{target}");')
    body = "\n".join("    " + l if l.strip() else l for l in jsx.split("\n"))
    title = re.search(r"/\* ===CSS===", txt) and None
    tsx = f'''"use client";

{chr(10).join(imports)}

/**
 * Plantilla de gala «{rest}» ({CATS[cat]} {num}), composición {kind}.
 * Generada desde disenos/{cat}-.../{num}-{rest}.html (decoración y estilos idénticos a la referencia).
 */
export default function {comp}({{ onConfirm }}: GalaTemplateProps) {{
{chr(10).join(hooks)}
  return (
{body}
  );
}}
'''
    name = f"{cat}-{num}-{rest}"
    open(os.path.join(OUT, f"{name}.tsx"), "w", encoding="utf-8").write(tsx)
    index.append({"file": name, "category": CATS[cat], "num": int(num), "slug": rest, "kind": kind, "component": comp, "countdown": bool(target)})
# (el catálogo se mantiene a mano en catalog.ts)
print(len(index), "plantillas")
