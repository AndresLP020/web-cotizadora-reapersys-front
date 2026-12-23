#!/usr/bin/env python3
"""
Genera src/features/digital/tarjetas/designs/premium/piezas/<slug>.tsx y premium-keyframes.css a partir de los 19
archivos aprobados de la colección Premium.

De cada archivo salen, con sus mismos valores, el frente, el reverso, la portada de la demo, la animación de entrada y
los colores del aviso; los textos de ejemplo se cambian por los datos de la tarjeta. De los 10 de negocio (26 a 35), que
comparten estructura, sale además su tema para PaginaPremiumNegocio. La página de los otros 9 está escrita a mano
(designs/premium/<nombre>.tsx). Si un archivo no cumple un patrón, el script se detiene: nunca adivina un valor.

Uso: npm run tarjetas:generar
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from html_a_jsx import Jsx, keyframes, parse  # noqa: E402

REFS = HERE / "referencias" / "premium"
OUT = HERE.parent.parent / "src/features/digital/tarjetas/designs/premium"

# Ancho medio de una letra (en veces el tamaño) para saber cuántas caben antes de achicar un título.
WIDTH = {"DM Serif Display": .5, "Young Serif": .56, "Anton": .45, "Playfair Display": .52, "Gloock": .53, "Bricolage Grotesque": .52, "Instrument Serif": .42,
         "Big Shoulders Display": .42, "Libre Caslon Text": .53, "Saira Extra Condensed": .37, "Sora": .62, "Syncopate": .88, "Manrope": .58, "Unbounded": .76, "Cormorant Garamond": .44,
         "Fraunces": .53, "Italiana": .5, "Tenor Sans": .62, "Bellefair": .48, "Cinzel": .78}

# archivo: (nombre, eslogan, persona del reverso, cargo del reverso, renglones del reverso, ancho libre del frente)
CARDS = {
    "17": ("NEXORA", "TECHNOLOGIES", "Ing. Daniel Ortega", "DIRECTOR DE TECNOLOGÍA · CTO", "correo-sitio", 300),
    "18": ("VÉRTICE", "GRUPO INDUSTRIAL", "Lic. Mariana Treviño", "DIRECTORA GENERAL", "correo-sitio", 400),
    "19": ("aurum", "DATA LABS", "Sofía Elizondo", "VP DE DATOS E INTELIGENCIA ARTIFICIAL", "correo-sitio", 310),
    "20": ("Magnolia", "ATELIER FLORAL · CDMX", "Andrea Villarreal", "DISEÑADORA FLORAL", "correo-direccion", 260),
    "21": ("Fiesta Mía", "DISEÑO Y DECORACIÓN DE EVENTOS", "Karla Mendoza", "DIRECTORA CREATIVA", "correo-direccion", 340),
    "22": ("ÉLITE", "SERVICIO DE MESEROS PARA EVENTOS", "Javier Castillo", "COORDINADOR DE SERVICIO", "correo-direccion", 400),
    "23": ("ALTURA", "BIENES RAÍCES DE LUJO", "Valeria Sandoval", "ASESORA PATRIMONIAL CERTIFICADA", "correo-direccion", 380),
    "24": ("AUREA", "SPA & WELLNESS", "Mariel Fuentes", "DIRECTORA DE BIENESTAR", "correo-direccion", 220),
    "25": ("LUMIÈRE", "ALTA JOYERÍA", "Alejandra Duarte", "GEMÓLOGA · DISEÑO A LA MEDIDA", "correo-direccion", 410),
    "26": ("El Güero", "TAQUERÍA DE AUTOR", 'Ramiro "El Güero" Ávila', "TAQUERO DESDE 1998", "negocio", 250),
    "27": ("La Esquina", "ABARROTES · DESDE 1987", "Lupita Sánchez", "ENCARGADA", "negocio", 310),
    "28": ("BRASA", "POLLOS AL CARBÓN · MTY", "BETO RAMÍREZ", "MAESTRO PARRILLERO", "negocio", 380),
    "29": ("Corte Fino", "CARNICERÍA · TIJUANA", "Julio Hernández", "MAESTRO CARNICERO", "negocio", 380),
    "30": ("Masa Madre", "PANADERÍA · PUEBLA", "Carmen Ortiz", "MAESTRA PANADERA", "negocio", 300),
    "31": ("Nixtamal", "TORTILLERÍA ARTESANAL", "Rosa Martínez", "MAÍZ NIXTAMALIZADO DEL DÍA", "negocio", 370),
    "32": ("Huerta", "FRUTA Y VERDURA · MÉRIDA", "Memo Torres", "DE LA HUERTA A TU MESA", "negocio", 250),
    "33": ("FIERRO", "FERRETERÍA INDUSTRIAL · LEÓN", "ING. PEDRO SALAS", "GERENTE · COTIZACIONES", "negocio", 280),
    "34": ("Folio", "PAPELERÍA & IMPRESIÓN", "Sofía Ramos", "IMPRESIÓN DIGITAL Y OFFSET", "correo-direccion", 280),
    "35": ("MOTORWORKS", "TALLER MECÁNICO · CHIHUAHUA", "LUIS ORTEGA", "MECÁNICO EN JEFE · GRÚA 24 H", "negocio", 370),
}
# Los de negocio llevan «-premium»: el mismo giro existe en estándar.
SLUG = lambda number, stem: f"{stem}-premium" if int(number) >= 26 else stem


def one(pattern, text, what):
    found = re.findall(pattern, text, re.S)
    if len(found) != 1:
        sys.exit(f"{what}: se esperaba 1 coincidencia y hay {len(found)}")
    return found[0]


def capacity(style, width, sample):
    """(tamaño, letras de la palabra más larga, letras en total) que caben al tamaño del diseño."""
    size = float(one(r"font-size: ([\d.]+)px", style, "título"))
    spacing = re.search(r"letter-spacing: (-?[\d.]+)em", style)
    family = re.search(r"font-family: '([^']+)'", style)
    letter = WIDTH[family.group(1) if family else "Manrope"] * (1.18 if sample.isupper() else 1) + (float(spacing.group(1)) if spacing else 0)
    word = max(len(max(sample.split(), key=len)), int(width / (size * letter)))
    return size, word, max(len(sample), word * 2 - 2)


def binder(jsx, number, used, entrance=False):
    name, slogan, person, role, lines, front_width = CARDS[number]
    display = {
        name: ("c.nombreNegocio", True), name.upper(): ("c.nombreNegocio", True), slogan: ("c.eslogan", False),
        person: ("nombreTarjeta(c)", True), role: ("cargoTarjeta(c)", False),
    }

    def bind(node):
        style = node.style
        # Renglones de contacto del reverso.
        if node.tag == "div" and "flex-direction: column; gap: 6px; font-size: 13px" in style:
            used.add("lineas")
            return f'<div{jsx.attrs(node, False)}>{{renglones(c, "{lines}").map((line) => <span key={{line}} style={{css("max-width: 300px")}}>{{line}}</span>)}}</div>'
        if node.tag == "button" and "data-on" in node.attrs:
            if node.attrs["data-on"] != "open":
                sys.exit(f"{number}: botón {node.attrs['data-on']}")
            return f'<button type="button" onClick={{onOpen}} style={{css("{jsx.css(style)}")}}>{jsx.children(node)}</button>'
        text = re.sub(r"\s+", " ", node.content()).strip()
        if node.tag not in ("p", "span", "div") or text not in display or any(c.tag in ("div", "p", "svg") for c in node.children):
            return None
        value, fits = display[text]
        used.add(text)
        shown = f"upper({value})" if text.isupper() else value
        if number == "21" and text == name:
            shown = f"<UltimaCursiva texto={{{value}}} />"
        if not fits:
            return f"<{node.tag}{jsx.attrs(node, False)}>{{{shown}}}</{node.tag}>"
        width = 330 if jsx.zone == "cover" else 372 if jsx.zone == "back" else front_width
        if number == "23" and jsx.zone == "back" and text == name:
            width = 170
        if "font-size" not in style:
            return f"<{node.tag}{jsx.attrs(node, False)}>{{{shown}}}</{node.tag}>"
        size, word, total = capacity(style if "font-family" in style else style + f"; font-family: '{jsx.body}'", width, text)
        rest = jsx.css(re.sub(r"\s*font-size: [\d.]+px;?", "", style)).strip()
        return f'<{node.tag} style={{{{ ...css("{rest}"), fontSize: fitSize({value}, {size:g}, {word}, {total}) }}}}>{shown if shown.startswith("<") else "{" + shown + "}"}</{node.tag}>'

    return bind


def template(source, name):
    # La página de la inmobiliaria lleva otro <template> adentro: se corta en el siguiente data-if, no en el primer cierre.
    after = one(rf'<template data-if="{name}">(.*)', source, name).split('<template data-if="')[0]
    return after[: after.rindex("</template>")]


ICON = {"M4 20l1.5-4A8": "whatsapp", "M3 6h11v10H3z": "domicilio", "M6 3h8l4 4v14H6z": "documento", 'rect x="3" y="5" width="18" height="16"': "calendario"}


def business_theme(number, page):
    """Valores de la página de un negocio (plantilla común de los archivos 26 a 35)."""
    t = {}
    page = re.sub(r"\n\s*", "", page)
    t["bg"], t["ink"] = one(r'^<div style="position: absolute; inset: 0; background: ([^;]+); color: ([^;]+); display: flex; flex-direction: column">', page, f"{number} página")
    t["photoBg"], t["photoInk"], t["photoLabel"] = one(r'<div data-picture-slot style="position: absolute; inset: 0; background: (.+?); color: ([^;]+); animation: zoomin 2\.2s ease-out 1\.1s both; [^"]+">([^<]+)</div>', page, f"{number} foto")
    t["shade"] = one(r"background: linear-gradient\(180deg, transparent 38%, (rgba\([^)]+\))\)", page, f"{number} sombra")
    hero = one(r'bottom: 18px; animation: up \.7s ease-out 1\.35s both"><p style="margin: 0; ([^"]+)">', page, f"{number} título")
    t["displayFont"] = one(r"font-family: ([^;]+);", hero, number)
    t["titleInk"] = one(r"; color: ([^;]+)$", hero, number)
    name = CARDS[number][0]
    size, word, total = capacity(hero, 340, name)
    t["title"] = [size, word, total]
    t["titleStyle"] = "; ".join(p for p in hero.split("; ") if not p.startswith(("font-family", "font-size", "color")))
    t["titleUpper"] = name.isupper()
    t["subtitleInk"] = one(r'<p style="margin: 6px 0 0; font-size: 10px; letter-spacing: 0\.4em; color: ([^"]+)">', page, f"{number} subtítulo")
    t["muted"] = one(r'<p style="margin: 0; font-size: 13px; color: ([^;]+); animation: up \.6s ease-out 1\.45s both">', page, f"{number} persona")
    links = re.findall(r'width: 74px; text-decoration: none; color: ([^;]+); font-size: 12px; font-weight: 500"><span style="width: 48px; height: 48px; border-radius: ([^;]+); border: 1px solid ([^;]+); background: transparent; display: flex; align-items: center; justify-content: center"><svg aria-hidden="true" width="19"[^>]* stroke="([^"]+)" stroke-width="1\.5"', page)
    if len(links) != 4 or len(set(links)) != 1 or links[0][0] != t["ink"] or links[0][3] != t["ink"]:
        sys.exit(f"{number}: accesos {links}")
    t["linkRadius"], t["line"] = links[0][1:3]
    radius, t["ctaBg"], t["ctaInk"], svg = one(r'style="flex-grow: 1; height: 50px; border-radius: ([^;]+); background: ([^;]+); color: ([^;]+); text-decoration: none; font-size: 13px; font-weight: 700; letter-spacing: 0\.14em; [^"]+"><svg[^>]* stroke-width="1\.7"[^>]*>(.*?)</svg>', page, f"{number} botón")
    t["radius"] = int(radius.removesuffix("px"))
    t["ctaIcon"] = next(icon for start, icon in ICON.items() if start in svg)
    save = one(r'aria-label="Guardar contacto" style="width: 50px; height: 50px; border: 1px solid ([^;]+); border-radius: ([^;]+); background: transparent', page, f"{number} guardar")
    if save != (t["line"], radius):
        sys.exit(f"{number}: guardar {save}")
    t["noteInk"] = one(r'<span style="font-size: 10px; font-weight: 600; letter-spacing: 0\.24em; color: ([^"]+)">', page, f"{number} nota")
    rows = set(re.findall(r'padding: 10px 0; border-bottom: 1px solid ([^;]+);.*?<span style="font-family: [^;]+; font-size: 19px; color: ([^"]+)">', page))
    tags = set(re.findall(r'<span style="padding: 8px 13px; border: 1px solid ([^;]+); border-radius: ([\d.]+)px; font-size: 13px;', page))
    if len(rows) + len(tags) != 1:
        sys.exit(f"{number}: sección {rows} {tags}")
    if rows:
        line, t["price"] = rows.pop()
        t["tagLine"], t["tagRadius"] = t["line"], min(t["radius"], 999)
        if line != t["line"]:
            sys.exit(f"{number}: renglones {line}")
    else:
        t["tagLine"], tag_radius = tags.pop()
        t["tagRadius"], t["price"] = float(tag_radius), t["ink"]
    address, reset = one(r"gap: 6px; font-size: 13px; color: ([^;]+); animation: fade \.6s ease-out 2\.3s both", page, number), one(r'data-on="reset" style="height: 34px; padding: 0 14px; border: 1px solid ([^;]+); border-radius: ([^;]+); background: transparent; color: ([^;]+);', page, f"{number} pie")
    if address != t["muted"] or reset != (t["line"], radius, t["muted"]) or t["noteInk"] != t["muted"]:
        sys.exit(f"{number}: pie {address} {reset} {t['noteInk']}")
    del t["noteInk"]
    return t


css_out, written = [], []
for path in sorted(REFS.glob("*/*.html"), key=lambda p: p.name):
    number, stem = path.stem.split("-", 1)
    source = path.read_text(encoding="utf-8")
    prefix = f"tn{number}"
    frames, frames_css = keyframes(source, prefix)
    css_out += [f"\n/* {path.stem} */", *frames_css]
    body = source.split("<body>")[1].split("<script>")[0]
    canvas, body_font = one(r'<div[^>]* style="width: 970px; height: 844px; display: flex; background: ([^;]+); font-family: ([^"]+)">', body, number)
    label = one(r'color: ([^;"]+)">FRENTE</p>', body, number)
    material_ink = one(r'top: 770px; margin: 0; font-size: 12px; color: ([^"]+)">', body, number)
    front_html = one(r"FRENTE</p>\s*(.*?)<p style=\"position: absolute; left: 50px; top: 412px", body, number)
    back_html = one(r"REVERSO</p>\s*(.*?)<p style=\"position: absolute; left: 50px; top: 770px", body, number)
    page_bg, page_ink = one(r'<div style="width: 390px; height: 844px; position: relative; overflow: hidden; background: ([^;]+); color: ([^"]+)">', body, number)
    cover, page, saved = template(body, "cover"), template(body, "page"), template(body, "saved")
    toast = one(r"animation: toast \.4s ease-out both; background: ([^;]+); color: ([^;\"]+)(?:; border: ([^\"]+))?\"><svg[^>]* stroke=\"([^\"]+)\"", saved, number)

    used = set()
    jsx = Jsx(prefix, frames)
    jsx.body = one(r"^'([^']+)'", body_font, number)
    jsx.bind = binder(jsx, number, used)

    def face(html, zone):
        jsx.zone = zone
        node = [n for n in parse(html).children if n.tag][0]
        style = node.style
        # Posición, tamaño, esquinas y sombra los pone CardFace.
        drop = ("position: absolute", "left: 50px", "top: 80px", "top: 440px", "width: 460px", "height: 290px", "box-sizing", "border-radius: 18px", "overflow", "box-shadow: 0 24px 50px")
        kept = "; ".join(p.strip() for p in style.split(";") if p.strip() and not p.strip().startswith(drop))
        node.attrs["style"] = f"position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; {kept}"
        return jsx.node(node)

    front, back = face(front_html, "front"), face(back_html, "back")
    jsx.zone = "cover"
    cover_jsx = "".join(jsx.node(n) for n in parse(cover).children if n.tag)
    children = [n for n in parse(page).children if n.tag]
    main = [n for n in children if n.attrs.get("aria-hidden") != "true"]
    if len(main) != 1:
        sys.exit(f"{number}: {len(main)} páginas")
    jsx.zone = "entrance"
    entrance = "".join(jsx.node(n) for n in children if n is not main[0])
    for text in CARDS[number][:4]:
        if text not in used:
            sys.exit(f"{number}: no se encontró «{text}»")

    slug = SLUG(number, stem)
    content = lambda code, extra="": f"({{ content: c{extra} }}) => (\n    <>{code}</>\n  )" if re.search(r"\bc[.),]", code) else f"({{ onOpen }}) => (\n    <>{code}</>\n  )" if extra else f"() => (\n    <>{code}</>\n  )"
    pieces = f"""{{
  canvas: "{canvas}",
  labelInk: "{label}",
  materialInk: "{material_ink}",
  font: "{body_font}",
  pageBg: "{page_bg}",
  pageInk: "{page_ink}",
  toast: {{ bg: "{toast[0]}", ink: "{toast[1]}", check: "{toast[3]}"{f', border: "{toast[2]}"' if toast[2] else ""} }},
  Front: {content(front)},
  Back: {content(back)},
  Cover: {content(cover_jsx, ", onOpen")},
  Entrance: {content(entrance)},
}}"""
    code = f"export const piezas: PremiumPieces = {pieces};\n"
    if int(number) >= 26:
        theme = business_theme(number, page)
        fields = "\n".join(f"  {k}: {json.dumps(v, ensure_ascii=False)}," for k, v in theme.items())
        code += f"\nexport const tema: PremiumTheme = {{\n{fields}\n}};\n"
    imports = [f for f in ("css", "fitSize", "fontStack", "rawCss", "Svg", "upper") if re.search(rf"\b{f}\b[( ]", code.replace("<Svg", "Svg ") if f == "Svg" else code)]
    parts = [f for f in ("cargoTarjeta", "nombreTarjeta", "renglones", "UltimaCursiva") if re.search(rf"\b{f}\b", code)]
    types = "PremiumPieces, PremiumTheme" if int(number) >= 26 else "PremiumPieces"
    (OUT / "piezas").mkdir(parents=True, exist_ok=True)
    (OUT / "piezas" / f"{slug}.tsx").write_text(
        f"/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de {path.parent.name}/{path.name}: no editar a mano. */\n"
        f'import {{ {", ".join(imports)} }} from "../../../css";\n'
        f'import {{ {", ".join(parts)} }} from "../comunes";\n'
        f'import type {{ {types} }} from "../tipos";\n\n{code}', encoding="utf-8")
    written.append(slug)

(OUT / "premium-keyframes.css").write_text(
    "/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py: @keyframes de los 19 diseños Premium, con prefijo por diseño. */\n"
    "@keyframes tn-zoomin {from{transform:scale(1.12)}}\n" + "\n".join(css_out) + "\n", encoding="utf-8")
print(f"{len(written)} diseños → {OUT}")
