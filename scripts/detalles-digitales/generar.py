"""
Genera los componentes React de los detalles digitales (src/features/digital/detalles/disenos) a partir de los
HTML aprobados de referencias/. Uso: python3 -I generar.py [carpeta-de-salida]

Conversión mecánica, sin reinterpretar el diseño:
  - El <div> raíz de cada archivo se vuelve JSX (estilos en línea → objetos de estilo; SVG con sus atributos en camelCase).
  - Cada <template data-if="x"> se vuelve {v.x && (...)}: se monta al activarse y se desmonta al salir, como el script
    del archivo; así las animaciones arrancan desde cero cada vez que se abre.
  - data-on="accion" → onClick={v.accion}; data-t="dato" → {v.dato}; los valores numéricos (--pct, --barw) van como
    variables CSS en la raíz, igual que en el archivo.
  - El <style> pasa a un .css propio con prefijo por diseño (clases, @keyframes e ids de SVG): no chocan entre sí.
  - Las partículas, estrellas y frases conservan sus posiciones y retrasos exactos del archivo (no se recalculan).
  - Los textos de ejemplo se sustituyen por los campos editables (SPEC). Si un texto del SPEC no aparece en el diseño,
    o aparece un número distinto de veces, el script se detiene: así el diseño y los datos nunca se desalinean.
"""
import json
import os
import re
import sys
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, "referencias")
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "..", "src", "features", "digital", "detalles", "disenos")

# Tipografías de Google de cada archivo → variables de next/font (detalles/fonts.ts).
FONTS = {
    "Poppins": "--ddf-poppins",
    "Dancing Script": "--ddf-dancing",
    "Playfair Display": "--ddf-playfair",
    "Jost": "--ddf-jost",
    "JetBrains Mono": "--ddf-jetbrains",
    "Space Grotesk": "--ddf-space-grotesk",
    "Gochi Hand": "--ddf-gochi",
    "Cormorant Garamond": "--ddf-cormorant",
    "Outfit": "--ddf-outfit",
    "Great Vibes": "--ddf-great-vibes",
}

SVG_TAGS = {"lineargradient": "linearGradient", "radialgradient": "radialGradient", "textpath": "textPath"}
ATTRS = {
    "class": "className",
    "viewbox": "viewBox",
    "pathlength": "pathLength",
    "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "stroke-opacity": "strokeOpacity",
    "stop-color": "stopColor",
    "stop-opacity": "stopOpacity",
    "font-size": "fontSize",
    "font-weight": "fontWeight",
    "letter-spacing": "letterSpacing",
    "aria-hidden": "aria-hidden",
    "aria-label": "aria-label",
}
SVG_ONLY = {"svg", "g", "path", "circle", "ellipse", "defs", "linearGradient", "radialGradient", "stop", "use", "text", "textPath", "rect", "line", "polygon"}
VOID = {"br", "img", "input"}

# --------------------------------------------------------------------------------------------- diseños

def jl_letters(_node):
    return "{letras(c.titulo)}"


def phrase_slots(default_list_name):
    """Frases repetidas en el diseño: cada lugar toma una frase de la lista del cliente (pick, en runtime.tsx)."""
    seen = {}
    defaults = []

    def fn(text, base_count_ref):
        if text not in seen:
            seen[text] = 0
            defaults.append(text)
            r = -1
        else:
            seen[text] += 1
            r = sum(seen.values()) - 1  # orden entre las repeticiones
        return defaults.index(text), r

    return fn, defaults


DESIGNS = [
    {
        "src": "flores-amarillas/1-jardin-de-luz.html",
        "slug": "jardin-de-luz",
        "prefix": "djl",
        "component": "JardinDeLuz",
        "hook": "useAbrir",
        "text": {
            "ESTE DETALLE ES PARA TI, XIMENA": "ESTE DETALLE ES PARA TI, {up(c.para)}",
            "Estas flores amarillas": "{pick(c.frases, 0, -1, 3)}",
            "son un reflejo de la alegría": "{pick(c.frases, 1, -1, 3)}",
            "que traes a mi vida": "{pick(c.frases, 2, -1, 3)}",
            "Gracias por iluminar mis días": "{c.mensaje}",
            "CON CARIÑO, ANDRÉS": "CON CARIÑO, {up(c.de)}",
        },
        "children_by_class": {"gl": jl_letters},
    },
    {
        "src": "flores-amarillas/2-ramo-que-se-arma.html",
        "slug": "ramo-que-se-arma",
        "prefix": "drm",
        "component": "RamoQueSeArma",
        "hook": "useAbrir",
        "text": {
            "PARA CAMILA": "PARA {up(c.para)}",
            "Tengo un ramo esperándote": "{c.titulo}",
            "para Camila": "para {c.para}",
            "Desde que llegaste, todo tiene más color. — Iván": "{firma(c.mensaje, c.de)}",
        },
    },
    {
        "src": "flores-amarillas/3-codigo-que-florece.html",
        "slug": "codigo-que-florece",
        "prefix": "dcf",
        "component": "CodigoQueFlorece",
        "hook": "useAbrir",
        "text": {
            "Escribí un programa solo para ti": "{c.titulo}",
            '"Renata"': "{`\"${c.para}\"`}",
            "Para ti, Renata": "Para ti, {c.para}",
            "Ninguna línea de código me sale tan bonita como tú. 💛 — Pau": "{firma(c.mensaje, c.de)}",
        },
    },
    {
        "src": "flores-amarillas/4-universo-de-frases.html",
        "slug": "universo-de-frases",
        "prefix": "duf",
        "component": "UniversoDeFrases",
        "hook": "useAbrir",
        "text": {
            "Feliz Día de las Flores Amarillas": "{c.titulo}",
            # Dedicatoria (el archivo solo dice «para»): la firma va en un segundo renglón, si la hay.
            "Para ti, Ximena 🌻": 'Para ti, {c.para} 🌻{c.de.trim() && (<><br /><span style={{ fontSize: "18px" }}>de {c.de}</span></>)}',
        },
        # Frases que flotan: las de 38px son las «grandes»; el resto, las cortas.
        "phrases": {"big_style": "font-size: 38px", "lists": {"frases": "FRASES_UNIVERSO", "frasesGrandes": "FRASES_GRANDES_UNIVERSO"}},
    },
    {
        "src": "virales/1-corazon-de-estrellas.html",
        "slug": "corazon-de-estrellas",
        "prefix": "dce",
        "component": "CorazonDeEstrellas",
        "hook": "useAbrir",
        "text": {
            "PARA SOFÍA": "PARA {up(c.para)}",
            "Mira las estrellas un momento": "{c.titulo}",
            "• Te amo •": "• {pick(c.frases, 0, -1, 6)} •",
            "• Mi universo •": "• {pick(c.frases, 1, -1, 6)} •",
            "• Para siempre •": "• {pick(c.frases, 2, -1, 6)} •",
            "• Mi luz eterna •": "• {pick(c.frases, 3, -1, 6)} •",
            "• Contigo todo •": "• {pick(c.frases, 4, -1, 6)} •",
            "• Infinito •": "• {pick(c.frases, 5, -1, 6)} •",
            "Entre millones de estrellas, siempre te elegiría a ti. — Diego": "{firma(c.mensaje, c.de)}",
        },
    },
    {
        "src": "virales/2-galaxia-de-amor-dia-de-la-novia.html",
        "slug": "galaxia-de-amor",
        "prefix": "dga",
        "component": "GalaxiaDeAmor",
        "hook": "useGalaxia",
        "text": {
            "Feliz Día de la Novia": "{c.titulo}",
            "PARA ADRIANA": "PARA {up(c.para)}",
            "FELIZ DÍA DE LA NOVIA ♥ TE ADORO ♥ PARA EL AMOR DE MI VIDA ♥ CON LOCURA ♥ FELIZ DÍA DE LA NOVIA ♥ TE ADORO ♥ PARA EL AMOR DE MI VIDA ♥ CON LOCURA ♥ ": "{anillo(c.anillo1)}",
            "LA MEJOR NOVIA ♥ MI PERSONA FAVORITA ♥ ERES MI TODO ♥ LA MEJOR NOVIA ♥ MI PERSONA FAVORITA ♥ ERES MI TODO ♥ ": "{anillo(c.anillo2)}",
            "Gracias por hacer de mi vida un lugar más bonito. Contigo cada día es una aventura que no quiero que termine. — Tu novio, Luis": "{firma(c.carta, c.de)}",
        },
        # Espacios para fotos (data-picture-slot): Foto 1–3 orbitan; «Foto de ustedes» va en la carta.
        "photos": {"Foto 1": "c.fotos[0]", "Foto 2": "c.fotos[1]", "Foto 3": "c.fotos[2]", "Foto de ustedes": "c.fotoCarta"},
    },
    {
        "src": "virales/3-ramo-de-flores-moradas.html",
        "slug": "ramo-de-flores-moradas",
        "prefix": "dfm",
        "component": "RamoDeFloresMoradas",
        "hook": "useCarga",
        "text": {
            "Mateo 💜": "{c.nombreChat}",
            "Para Ti 💜.html": "{c.nombreArchivo}",
            "Feliz Día de las Flores Moradas": "{c.titulo}",
            "Cuanto más tiempo estoy contigo, más te quiero.": "{c.textoTarjeta}",
            # Dedicatoria de la tarjeta: «Para <nombre>» … «Te Amo, <firma>» (sin nombres, como el archivo).
            "Para Ti": "{c.para.trim() ? `Para ${c.para}` : \"Para Ti\"}",
            "Te Amo": "{c.de.trim() ? `Te Amo, ${c.de}` : \"Te Amo\"}",
        },
        "vars": ["pct", "barw"],
    },
]

# --------------------------------------------------------------------------------------------- árbol HTML


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.children = tag, attrs, parent, []

    def text_content(self):
        return "".join(ch if isinstance(ch, str) else ch.text_content() for ch in self.children)


class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", [], None)
        self.cur = self.root
        self.css = []
        self.in_style = False
        self.in_body = False
        self.in_script = False

    def handle_starttag(self, tag, attrs):
        if tag == "style":
            self.in_style = True
            return
        if tag == "script":
            self.in_script = True
            return
        if tag == "body":
            self.in_body = True
            return
        if not self.in_body:
            return
        node = Node(tag, attrs, self.cur)
        self.cur.children.append(node)
        if tag not in VOID:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        if not self.in_body:
            return
        self.cur.children.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        if tag == "style":
            self.in_style = False
            return
        if tag == "script":
            self.in_script = False
            return
        if tag == "body":
            self.in_body = False
            return
        if not self.in_body or tag in VOID:
            return
        if self.cur.tag != tag:
            raise SystemExit(f"Etiqueta mal cerrada: </{tag}> dentro de <{self.cur.tag}>")
        self.cur = self.cur.parent

    def handle_data(self, data):
        if self.in_style:
            self.css.append(data)
        elif self.in_body and not self.in_script:
            self.cur.children.append(data)


# --------------------------------------------------------------------------------------------- CSS


def split_top(value, sep=","):
    """Divide por comas fuera de paréntesis (cubic-bezier(.3,1.5,.5,1) no se parte)."""
    parts, depth, cur = [], 0, ""
    for ch in value:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    parts.append(cur)
    return parts


class Ctx:
    def __init__(self, design, css):
        self.d = design
        self.p = design["prefix"]
        self.keyframes = re.findall(r"@keyframes\s+([\w-]+)", css)
        self.used = {k: 0 for k in design["text"]}
        self.photo_used = {k: 0 for k in design.get("photos", {})}
        self.phrases = None
        if "phrases" in design:
            self.phrases = {"frases": phrase_slots("frases"), "frasesGrandes": phrase_slots("frasesGrandes")}

    def anim(self, value):
        out = []
        for part in split_top(value):
            toks = part.split()
            toks = [f"{self.p}-{t}" if t in self.keyframes else t for t in toks]
            lead = " " if part.startswith(" ") else ""
            out.append(lead + " ".join(toks))
        return ",".join(out)

    def fonts(self, value):
        def rep(m):
            name = m.group(1)
            if name not in FONTS:
                raise SystemExit(f"{self.d['src']}: tipografía sin variable: {name}")
            return f"var({FONTS[name]})"

        return re.sub(r"'([A-Za-z ]+)'", rep, value)

    def urls(self, value):
        return re.sub(r"url\(#([\w-]+)\)", lambda m: f"url(#{self.p}-{m.group(1)})", value)

    def decl_value(self, prop, value):
        prop = prop.strip().lower()
        if prop in ("animation", "animation-name"):
            value = self.anim(value)
        if prop in ("font-family", "font"):
            value = self.fonts(value)
        return self.urls(value)


def convert_css(ctx, css):
    p = ctx.p
    out = []
    pos = 0
    css = css.strip()
    rules = []
    # Reglas de primer nivel (con @media y @keyframes anidados).
    depth, start = 0, 0
    for i, ch in enumerate(css):
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                rules.append(css[start : i + 1].strip())
                start = i + 1
    for rule in rules:
        sel, body = rule.split("{", 1)
        sel = sel.strip()
        if sel in ("html,body", "#lienzo"):
            continue  # el lienzo y su escala los da DetalleStage (stage.tsx)
        if sel.startswith("@keyframes"):
            name = sel.split()[1]
            out.append(f"@keyframes {p}-{name}{{{body}")
            continue
        if sel.startswith("@media"):
            if "prefers-reduced-motion" not in sel:
                raise SystemExit(f"{ctx.d['src']}: @media inesperado: {sel}")
            inner = body.rsplit("}", 1)[0]
            isel, ibody = inner.split("{", 1)
            if isel.strip() != "*,*::before,*::after":
                raise SystemExit(f"{ctx.d['src']}: regla de movimiento reducido inesperada: {isel}")
            out.append(f"{sel}{{.{p},.{p} *,.{p} *::before,.{p} *::after{{{ibody}}}")
            continue
        if sel == "button":
            out.append(f".{p} button{{{body}")
            continue
        new_sel = re.sub(r"\.([a-zA-Z][\w-]*)", lambda m: f".{p}-{m.group(1)}", sel)
        if not new_sel.startswith("."):
            raise SystemExit(f"{ctx.d['src']}: selector sin clase: {sel}")
        decls = body.rsplit("}", 1)[0]
        new_decls = []
        for decl in split_top(decls, ";"):
            if not decl.strip():
                continue
            k, v = decl.split(":", 1)
            new_decls.append(f"{k}:{ctx.decl_value(k, v)}")
        out.append(f"{new_sel}{{{';'.join(new_decls)}}}")
    return "\n".join(out) + "\n"


# --------------------------------------------------------------------------------------------- JSX


def camel(prop):
    prop = prop.strip()
    if prop.startswith("--"):
        return json.dumps(prop)
    if prop.startswith("-webkit-"):
        rest = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), prop[8:])
        return "Webkit" + rest[0].upper() + rest[1:]
    return re.sub(r"-([a-z])", lambda m: m.group(1).upper(), prop)


def style_obj(ctx, s, extra=None):
    parts = []
    for decl in split_top(s, ";"):
        if ":" not in decl:
            continue
        k, v = decl.split(":", 1)
        parts.append(f"{camel(k)}: {json.dumps(ctx.decl_value(k, v).strip(), ensure_ascii=False)}")
    if extra:
        parts.extend(extra)
    return "{ " + ", ".join(parts) + " }"


def jsx_text(text):
    # Texto tal cual solo si JSX no lo confunde (llaves, < >, comillas o algo que parece comentario: // y /*).
    plain = re.fullmatch(r"[^{}<>\s\"']([^{}<>\"']*[^{}<>\s\"'])?", text)
    if plain and "  " not in text and "\n" not in text and "//" not in text and "/*" not in text:
        return text
    return "{" + json.dumps(text, ensure_ascii=False) + "}"


def in_svg(node):
    while node is not None:
        if node.tag == "svg":
            return True
        node = node.parent
    return False


def in_text(node):
    while node is not None:
        if node.tag in ("text", "textpath"):
            return True
        node = node.parent
    return False


def emit_text(ctx, text, parent):
    if not text.strip():
        if in_svg(parent) and not in_text(parent):
            return ""
        return '{" "}'
    key = text.strip() if text.strip() in ctx.d["text"] else text
    if key in ctx.d["text"]:
        ctx.used[key] += 1
        lead = '{" "}' if text[:1].isspace() and key != text else ""
        trail = '{" "}' if text[-1:].isspace() and key != text else ""
        return lead + ctx.d["text"][key] + trail
    if ctx.phrases is not None and parent.tag == "span":
        style = dict(parent.attrs).get("style", "")
        big = ctx.d["phrases"]["big_style"] in style
        which = "frasesGrandes" if big else "frases"
        fn, defaults = ctx.phrases[which]
        m, r = fn(text, None)
        ctx.phrase_hits = getattr(ctx, "phrase_hits", 0) + 1
        return f"{{pick(c.{which}, {m}, {r}, {ctx.d['phrases']['lists'][which]}.length)}}"
    return jsx_text(text)


def emit(ctx, node, depth=0, root=False):
    if isinstance(node, str):
        return emit_text(ctx, node, None)
    attrs = dict(node.attrs)
    tag = SVG_TAGS.get(node.tag, node.tag)

    if tag == "template":
        cond = attrs["data-if"]
        inner = "".join(emit_child(ctx, ch, node) for ch in node.children)
        return f"{{v.{cond} && (<>{inner}</>)}}"

    if "data-picture-slot" in attrs:
        label = node.text_content().strip()
        if label not in ctx.d.get("photos", {}):
            raise SystemExit(f"{ctx.d['src']}: espacio de foto sin campo: {label}")
        ctx.photo_used[label] += 1
        return f'<PhotoSlot src={{{ctx.d["photos"][label]}}} sample={{sample}} label={json.dumps(label, ensure_ascii=False)} style={{{style_obj(ctx, attrs.get("style", ""))}}} />'

    out_attrs = []
    extra_style = []
    for k, v in node.attrs:
        if k in ("data-if", "data-picture-slot"):
            continue
        if k == "data-on":
            out_attrs.append(f"onClick={{v.{v}}}")
            out_attrs.append('type="button"')
            continue
        if k == "data-t":
            continue
        if k == "style":
            continue
        if k == "class":
            out_attrs.append(f'className="{" ".join(f"{ctx.p}-{c}" for c in v.split())}"')
            continue
        if k == "id":
            out_attrs.append(f'id="{ctx.p}-{v}"')
            continue
        if k == "href" and v.startswith("#"):
            out_attrs.append(f'href="#{ctx.p}-{v[1:]}"')
            continue
        if k == "font-family":
            extra_style.append(f"fontFamily: {json.dumps(ctx.fonts(chr(39) + v.split(',')[0].strip() + chr(39)) + ',' + ','.join(v.split(',')[1:]))}")
            continue
        name = ATTRS.get(k, k)
        if v is None:
            out_attrs.append(name)
        else:
            out_attrs.append(f"{name}={json.dumps(ctx.urls(v), ensure_ascii=False)}")
    if "style" in attrs or extra_style:
        st = style_obj(ctx, attrs.get("style", "") or "", extra_style)
        if root:
            vars_ = [f'"--{n}": v.{n}' for n in ctx.d.get("vars", [])]
            st = st[:-2] + (", " + ", ".join(vars_) if vars_ else "") + " } as CSSProperties"
        elif '"--' in st:
            st += " as CSSProperties"  # variables CSS propias del diseño (--dx, --x…)
        out_attrs.append(f"style={{{st}}}")
    if root:
        out_attrs.insert(0, f'className="ddt-root {ctx.p}"')

    cls = attrs.get("class", "")
    if cls and cls in ctx.d.get("children_by_class", {}):
        inner = ctx.d["children_by_class"][cls](node)
    elif "data-t" in attrs:
        inner = f"{{v.{attrs['data-t']}}}"
    else:
        inner = "".join(emit_child(ctx, ch, node) for ch in node.children)

    a = (" " + " ".join(out_attrs)) if out_attrs else ""
    if not inner and (tag in SVG_ONLY or tag in VOID or tag in ("span", "div")):
        return f"<{tag}{a} />"
    return f"<{tag}{a}>{inner}</{tag}>"


def emit_child(ctx, ch, parent):
    if isinstance(ch, str):
        return emit_text(ctx, ch, parent)
    return emit(ctx, ch)


# --------------------------------------------------------------------------------------------- salida

HEADER = '''"use client";

/*
 * Detalle digital «{title}». GENERADO por scripts/detalles-digitales/generar.py desde
 * scripts/detalles-digitales/referencias/{src}: no lo edites a mano (cambia la referencia o el SPEC y regenera).
 * Lienzo de 390×844; lo escala DetalleStage (stage.tsx).
 */
'''


def build(design):
    src = os.path.join(REF, design["src"])
    html = open(src, encoding="utf-8").read()
    parser = Parser()
    parser.feed(html)
    css = "".join(parser.css)
    ctx = Ctx(design, css)
    title = re.search(r"<title>(.*?)</title>", html).group(1)

    lienzo = next(ch for ch in parser.root.children if not isinstance(ch, str))
    if dict(lienzo.attrs).get("id") != "lienzo":
        raise SystemExit(f"{design['src']}: falta #lienzo")
    root = next(ch for ch in lienzo.children if not isinstance(ch, str))
    jsx = emit(ctx, root, root=True)

    for k, n in ctx.used.items():
        if n != 1:
            raise SystemExit(f"{design['src']}: el texto {k!r} aparece {n} veces (se esperaba 1)")
    for k, n in ctx.photo_used.items():
        if n != 1:
            raise SystemExit(f"{design['src']}: el espacio de foto {k!r} aparece {n} veces")

    imports = ["type DetalleProps", design["hook"]]
    body_uses = lambda name: re.search(rf"\b{name}\(", jsx) is not None
    for helper in ("up", "pick", "firma", "anillo", "letras"):
        if body_uses(helper):
            imports.append(helper)
    if "<PhotoSlot" in jsx:
        imports.append("PhotoSlot")

    lines = [HEADER.format(title=title, src=design["src"])]
    if "as CSSProperties" in jsx:
        lines.append('import type { CSSProperties } from "react";')
    lines.append(f'import {{ {", ".join(sorted(imports, key=lambda s: s.replace("type ", "")))} }} from "../runtime";')
    if ctx.phrases is not None:
        lines.append(f'import {{ {", ".join(design["phrases"]["lists"].values())} }} from "./textos";')
    lines.append(f'import "./{design["slug"]}.css";')
    lines.append("")
    uses_sample = "sample={sample}" in jsx
    props = "{ content: c, " + ("sample, " if uses_sample else "") + "onOpen, onReset }"
    lines.append(f"export default function {design['component']}({props}: DetalleProps) {{")
    lines.append(f"  const v = {design['hook']}({{ onOpen, onReset }});")
    lines.append(f"  return (\n    {jsx}\n  );\n}}\n")

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, f"{design['slug']}.tsx"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    with open(os.path.join(OUT, f"{design['slug']}.css"), "w", encoding="utf-8") as f:
        f.write(f"/* GENERADO desde referencias/{design['src']} (prefijo {ctx.p}-). No editar a mano. */\n")
        f.write(convert_css(ctx, css))
    textos = {}
    if ctx.phrases is not None:
        for which, const in design["phrases"]["lists"].items():
            textos[const] = ctx.phrases[which][1]
    print(f"{design['slug']}: ok ({len(jsx)} caracteres de JSX)")
    return textos


def main():
    textos = {}
    for d in DESIGNS:
        textos.update(build(d))
    with open(os.path.join(OUT, "textos.ts"), "w", encoding="utf-8") as f:
        f.write("/* GENERADO por scripts/detalles-digitales/generar.py: frases de ejemplo de cada diseño, en el orden en que aparecen. */\n\n")
        for name, values in textos.items():
            f.write(f"export const {name}: string[] = {json.dumps(values, ensure_ascii=False, indent=2)};\n\n")


main()
