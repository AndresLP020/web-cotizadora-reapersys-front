#!/usr/bin/env python3
"""
Genera src/features/digital/tarjetas/designs/pyme-themes.tsx a partir de los 10 archivos aprobados de PyMEs.

Los 10 comparten la misma estructura; solo cambian colores, tipografías, ilustración, animación de portada y animación
de entrada. Cada valor se toma del archivo con un patrón de la plantilla común: si un archivo no la cumple, el script se
detiene (nunca se adivina un valor). El componente que los dibuja es designs/pyme.tsx.

Uso: python3 scripts/tarjetas-nfc/generar-temas.py
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REFS = HERE / "referencias" / "pymes"
OUT = HERE.parent.parent / "src/features/digital/tarjetas/designs/pyme-themes.tsx"
COMMON = {"up", "fade", "toast", "draw"}
ICONS = {
    '<path d="M5 4h4l2 5': "llamar", '<path d="M4 20l1.5-4A8': "whatsapp", '<path d="M12 21s-7': "ubicacion",
    '<rect x="3" y="3" width="18" height="18" rx="5"/>': "instagram", '<path d="M3 6h11v10H3z': "domicilio",
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5': "horario", '<path d="M6 3h12v18l-3-2': "factura",
    '<rect x="3" y="5" width="18" height="14"': "correo", '<path d="M6 3h8l4 4v14H6z"/>': "documento",
    '<rect x="3" y="5" width="18" height="16" rx="2"/>': "calendario", '<path d="M12 3l9 16H3z"/>': "alerta",
}


def one(pattern, text, what):
    found = re.findall(pattern, text, re.S)
    if len(found) != 1:
        sys.exit(f"{what}: se esperaba 1 coincidencia y hay {len(found)}")
    return found[0]


def icon(svg, what):
    for start, name in ICONS.items():
        if svg.startswith(start):
            return name
    sys.exit(f"{what}: ícono desconocido {svg[:90]}")


def jsx(html, prefix, keyframes):
    """HTML del archivo → JSX con los mismos estilos (css("…")) y las animaciones con prefijo del diseño."""
    def style(m):
        css = m.group(1).strip().rstrip(";")
        def anim(a):
            return re.sub(r"(^|,\s*)([a-zA-Z]+)(?= )", lambda n: n.group(1) + ("tn-" if n.group(2) in COMMON else f"{prefix}-") + n.group(2)
                          if n.group(2) in keyframes | COMMON else n.group(0), a.group(0)[len("animation: "):]).join(["animation: ", ""])
        css = re.sub(r"animation: [^;]+", anim, css)
        return f' style={{css("{css}")}}'
    out = re.sub(r' style="([^"]*)"', style, html)
    out = re.sub(r' ((?:stroke|font|text|pointer)-[a-z]+)=', lambda m: " " + re.sub(r"-(\w)", lambda x: x.group(1).upper(), m.group(1)) + "=", out)
    out = re.sub(r'<svg(?: aria-hidden="true")? width="([\d.]+)" height="([\d.]+)"', r"<Svg w={\1} h={\2}", out).replace("</svg>", "</Svg>")
    if "<svg" in out:
        sys.exit(f"{prefix}: svg sin convertir")
    out = re.sub(r' fontFamily="([^"]+)"', lambda m: f' style={{{{ fontFamily: fontStack("{m.group(1)}") }}}}', out)
    # Dentro de un SVG los px son unidades del propio dibujo (ya escala con su viewBox): esos estilos van sin var(--u).
    out = re.sub(r"(<Svg[^>]*>)(.*?)(</Svg>)", lambda m: m.group(1) + m.group(2).replace("css(", "rawCss(") + m.group(3), out, flags=re.S)
    return out.replace('aria-hidden="true"', "aria-hidden")


themes, keyframes_css = [], []
for path in sorted(REFS.glob("*.html")):
    num, slug = path.stem.split("-", 1)
    src = path.read_text(encoding="utf-8")
    prefix = f"tn{num}"
    frames = dict(re.findall(r"@keyframes (\w+)(\{(?:[^{}]*\{[^{}]*\})*[^{}]*\})", src))
    frames = {k: v for k, v in frames.items() if k not in COMMON | {"wave"}}
    names = set(frames)
    for k, v in frames.items():
        # Los desplazamientos del diseño escalan con el ancho (var(--u) = 1 px del diseño).
        body = re.sub(r"(-?\d*\.?\d+)px", r"calc(var(--u) * \1)", v)
        keyframes_css.append(f"@keyframes {prefix}-{k} {body}")

    left, right = src.split('<div style="width: 390px; height: 844px;', 1)
    cover, page = right.split('<template data-if="page">', 1)
    page, saved = page.split('<template data-if="saved">', 1)
    t = {"num": num, "slug": slug}
    t["canvas"], t["bodyFont"] = one(r"<div style=\"width: 970px; height: 844px; display: flex; background: ([^;]+); font-family: ([^\"]+)\">", left, num)
    t["frontBg"] = one(r"top: 80px; width: 460px; height: 290px;[^\"]*?box-shadow: 0 24px 50px rgba\(0,0,0,\.3\); background: ([^;]+); display: flex; align-items: center; gap: 24px; padding: 0 40px\"", left, num)
    view, art = one(r'<svg aria-hidden="true" width="130" height="130" viewBox="([^"]+)">(.*?)</svg>', left, num)
    if view != "0 0 100 100":
        sys.exit(f"{num}: viewBox {view}")
    t["displayFont"], t["frontName"], name = one(r"<p style=\"margin: 0; font-family: ([^;]+); font-size: 40px; line-height: \.98; color: ([^\"]+)\">([^<]+)</p>", left, num)
    t["frontTagline"], tagline = one(r"<p style=\"margin: 10px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0\.22em; color: ([^\"]+)\">([^<]+)</p>", left, num)
    t["backBg"], t["backInk"] = one(r"top: 440px;[^\"]*?box-sizing: border-box; background: ([^;]+); padding: 34px 36px; color: ([^\"]+)\"", left, num)
    person = one(r"font-size: 34px; line-height: 1\">([^<]+)</p>", left, num)
    t["backAccent"], role = one(r"<p style=\"margin: 8px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0\.18em; color: ([^\"]+)\">([^<]+)</p>", left, num)
    one(rf'stroke="{t["backAccent"]}" stroke-width="2.4" stroke-linecap="round"><path d="M14 12a12', left, f"{num} NFC")
    t["materialInk"], material = one(r"top: 770px; margin: 0; font-size: 12px; color: ([^\"]+)\">([^<]+)</p>", left, num)
    lines = one(r"margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px\">(.*?)</div>", left, num)

    t["pageBg"], t["ink"] = one(r"^ position: relative; overflow: hidden; background: ([^;]+); color: ([^\"]+)\"", cover, num)
    t["coverBg"] = one(r"padding: 110px 30px 56px; box-sizing: border-box; text-align: center; background: ([^\"]+)\"", cover, num)
    scene = one(r"<div style=\"height: 280px; display: flex; align-items: center; justify-content: center\">(.*?)</div>\n\s*<p style=\"margin: 36px 0 0", cover, num)
    t["coverInk"], cover_title = one(r"font-size: 32px; line-height: 1\.1; color: ([^\"]+)\">([^<]+)</p>", cover, num)
    t["coverMuted"] = one(r"<p style=\"margin: 10px 0 0; font-size: 14px; color: ([^\"]+)\">Sin descargar apps", cover, num)
    t["ctaBg"], t["ctaInk"] = one(r"<button data-on=\"open\" style=\"height: 54px; padding: 0 30px; border: none; border-radius: 14px; background: ([^;]+); color: ([^;]+); font-size: 15px; font-weight: 800\">Simular toque NFC", cover, num)

    page_bg, page_anim = one(r"flex-direction: column; padding: 0 0 20px; box-sizing: border-box; background: ([^;\"]+)(; animation: [^\"]+)?\">", page, num)
    if page_bg != t["pageBg"]:
        sys.exit(f"{num}: fondo de página distinto")
    t["headerBg"], base = one(r"<div style=\"height: 186px; padding: 0 22px; background: ([^;]+); display: flex; align-items: center; gap: 16px; animation: fade \.4s ease-out ([\d.]+)s both\">", page, num)
    if one(r'<svg aria-hidden="true" width="92" height="92" viewBox="0 0 100 100">(.*?)</svg>', page, num) != art:
        sys.exit(f"{num}: la ilustración de la página no es la de la tarjeta")
    t["headerInk"] = one(r"font-weight: 400; font-size: 34px; line-height: 1; color: ([^\"]+)\">", page, num)
    t["headerMuted"], who = one(r"<p style=\"margin: 8px 0 0; font-size: 13px; font-weight: 600; color: ([^\"]+)\">([^<]+)</p>", page, num)
    status = one(r"background: #16A34A\"></span>([^<]+)</div>", page, num)
    links = re.findall(r"<a href=\"([^\"]+)\" style=\"display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-decoration: none; color: ([^;]+); font-size: 12px; font-weight: 700\"><span style=\"width: 50px; height: 50px; border-radius: 14px; background: ([^;]+); display: flex; align-items: center; justify-content: center\"><svg[^>]* stroke=\"([^\"]+)\"[^>]*>(.*?)</svg></span>([^<]+)</a>", page)
    if len(links) != 4 or len({l[1:4] for l in links}) != 1:
        sys.exit(f"{num}: accesos rápidos")
    link_ink, t["soft"], t["iconInk"] = links[0][1:4]
    if link_ink != t["ink"]:
        sys.exit(f"{num}: color de accesos {link_ink} ≠ {t['ink']}")
    cta_href, cta_bg, cta_ink, cta_stroke, cta_svg, cta_text = one(r"<a href=\"([^\"]+)\" style=\"margin-top: 14px; height: 54px; border-radius: 14px; background: ([^;]+); color: ([^;]+); text-decoration: none;[^\"]*\"><svg[^>]* stroke=\"([^\"]+)\"[^>]*>(.*?)</svg>([^<]+)</a>", page, num)
    if (cta_bg, cta_ink, cta_stroke) != (t["ctaBg"], t["ctaInk"], t["ctaInk"]):
        sys.exit(f"{num}: botón principal {cta_bg, cta_ink, cta_stroke}")
    t["ctaIcon"] = icon(cta_svg, num)
    section = one(r"<p style=\"margin: 18px 0 6px; font-family: [^;]+; font-size: 20px; color: [^;]+; animation: fade \.5s ease-out [\d.]+s both\">([^<]+)</p>", page, num)
    title_ink = one(r"<p style=\"margin: 18px 0 6px; font-family: [^;]+; font-size: 20px; color: ([^;]+);", page, num)
    if title_ink != t["ink"]:
        sys.exit(f"{num}: título de sección")
    rows = re.findall(r"border-bottom: 1px dashed ([^;]+); font-size: 15px; animation: [^\"]+\"><span>([^<]+)</span><span style=\"[^\"]*color: ([^\"]+)\">([^<]+)</span>", page)
    cells = re.findall(r"padding: 12px; border-radius: 14px; background: ([^;]+); animation: [^\"]+\"><p style=\"margin: 0; font-size: 14px; font-weight: 700\">([^<]+)</p><p style=\"margin: 4px 0 0; font-size: 12px; color: ([^\"]+)\">([^<]+)</p>", page)
    chips = re.findall(r"padding: 9px 13px; border-radius: 999px; background: ([^;]+); font-size: 13px; font-weight: 700; animation: [^\"]+\">([^<]+)</span>", page)
    note = re.findall(r"font-size: 14px; line-height: 1\.5; color: ([^;]+); animation: [^\"]+\">([^<]+)</p>", page)
    save_border, save_ink, save_svg = one(r"<button data-on=\"save\" style=\"[^\"]*border: 1\.5px solid ([^;]+);[^\"]*color: ([^;]+);[^\"]*\"><svg[^>]* stroke=\"([^\"]+)\"", page, num)
    t["muted"], address = one(r"justify-content: center; gap: 6px; font-size: 13px; color: ([^;]+); animation: [^\"]+\"><svg.*?</svg>([^<]+)</p>", page, num)
    t["line"], reset_ink = one(r"<button data-on=\"reset\" style=\"height: 36px; padding: 0 14px; border: 1px solid ([^;]+); border-radius: 999px; background: transparent; color: ([^;]+);", page, num)
    if not (save_border == save_ink == save_svg == t["ink"] and reset_ink == t["muted"]):
        sys.exit(f"{num}: botón guardar / pie ({save_border}, {save_ink}, {save_svg}, {t['ink']}; {reset_ink}, {t['muted']})")
    t["accent"] = t["ctaBg"]
    items, kind = [], None
    if rows:
        kind, items = "lista", [(r[1], r[3]) for r in rows]
        t["accent"] = rows[0][2]
        if rows[0][0] != t["line"]:
            sys.exit(f"{num}: línea {rows[0][0]} ≠ {t['line']}")
    elif cells:
        kind, items = "cuadricula", [(c[1], c[3]) for c in cells]
        if {(c[0], c[2]) for c in cells} != {(t["soft"], t["muted"])}:
            sys.exit(f"{num}: cuadrícula")
    elif chips:
        kind, items = "etiquetas", [(c[1], "") for c in chips]
        if {c[0] for c in chips} != {t["soft"]} or note[0][0] != t["muted"]:
            sys.exit(f"{num}: etiquetas")
    t["toastBg"], t["toastInk"], t["toastCheck"] = one(r"both; background: ([^;]+); color: ([^;\"]+)\"><svg[^>]* stroke=\"([^\"]+)\"", saved, num)
    entrance = page.split("Tarjeta NFC · ReaperSys</span></div>", 1)[1].split("</template>")[0]
    entrance = re.sub(r"^\s*</div>", "", entrance).strip()

    fields = "\n".join(f'    {k}: "{v}"{" as const" if k == "ctaIcon" else ""},' for k, v in t.items() if k not in ("num", "slug"))
    anim = re.sub(r"; animation: (\w+) ", lambda m: f"{prefix}-{m.group(1)} ", page_anim)
    themes.append(f'''  // {path.name}
  "{slug}": {{
{fields}
    coverTitle: "{cover_title}",
    delay: {float(base):g},
    pageAnimation: {f'"{anim}"' if anim else "null"},
    art: <>{jsx(art, prefix, names)}</>,
    cover: <>{jsx(scene, prefix, names)}</>,
    entrance: <>{jsx(entrance, prefix, names)}</>,
  }},''')
    if "--datos" in sys.argv:
        print(num, slug, "|", name, "|", tagline, "|", person, "|", role, "|", who, "|", re.findall(r"<span>([^<]+)</span>", lines), "|", material)
        print("   ", status, "|", [(icon(l[4], num), l[5], l[0]) for l in links], "| CTA", icon(cta_svg, num), cta_text, cta_href)
        print("   ", kind, section, items, note, "|", address)

OUT.write_text(f'''/* Archivo generado por scripts/tarjetas-nfc/generar-temas.py a partir de los diseños aprobados: no editar a mano. */
import {{ css, fontStack, rawCss, Svg }} from "../css";
import type {{ PymeTheme }} from "./pyme";

export const PYME_THEMES = {{
{chr(10).join(themes)}
}} satisfies Record<string, PymeTheme>;
''', encoding="utf-8")
(OUT.parent / "pyme-keyframes.css").write_text(
    "/* Archivo generado por scripts/tarjetas-nfc/generar-temas.py: @keyframes de los 10 diseños de PyMEs, con prefijo por diseño. */\n"
    + "\n".join(keyframes_css) + "\n", encoding="utf-8")
print(f"{len(themes)} temas → {OUT}")
