"""
Convierte un trozo de los archivos aprobados (HTML con estilos en línea) en JSX con los mismos valores: css("…") para los
estilos, <Svg> para las ilustraciones y las animaciones con el prefijo del diseño. Los elementos hermanos que solo cambian
en números o colores (partículas, mosaicos, ventanas…) salen como una lista con .map(). Lo usa generar-premium.py.
"""
import html
import re
from html.parser import HTMLParser

COMMON = {"up", "fade", "toast", "draw", "zoomin"}
VOID = {"br", "img", "input", "hr"}


class Node:
    def __init__(self, tag, attrs=(), text=None):
        self.tag, self.attrs, self.text, self.children = tag, dict(attrs), text, []

    def walk(self):
        yield self
        for child in self.children:
            yield from child.walk()

    def find(self, test):
        return [n for n in self.walk() if n.tag and test(n)]

    @property
    def style(self):
        return self.attrs.get("style", "")

    def content(self):
        return "".join(n.text for n in self.walk() if n.text is not None)


class Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("root")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs)
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if self.stack[-1].tag != tag:
            raise SystemExit(f"etiqueta sin cerrar: {self.stack[-1].tag} / {tag}")
        self.stack.pop()

    def handle_data(self, data):
        # Los saltos de línea entre elementos son sangría del archivo.
        if data.strip() or "\n" not in data and data:
            self.stack[-1].children.append(Node(None, text=re.sub(r"\s*\n\s*", " ", data)))


def parse(source):
    builder = Builder()
    builder.feed(source)
    if len(builder.stack) != 1:
        raise SystemExit("HTML incompleto")
    return builder.root


# HTMLParser pasa los atributos a minúsculas; JSX los quiere así.
SVG_ATTRS = {"viewbox": "viewBox", "pathlength": "pathLength", "gradientunits": "gradientUnits", "patternunits": "patternUnits"}
SVG_TAGS = {"lineargradient": "linearGradient", "radialgradient": "radialGradient", "clippath": "clipPath"}
TOKEN = r"#[0-9A-Fa-f]{3,8}\b|-?(?:\d+\.\d+|\.\d+|\d+)"
# Sin c (los datos de la tarjeta) ni i (el índice).
LETTERS = "abdefghjklmnopqrst"


class Jsx:
    """`bind(nodo)` puede devolver el JSX de un nodo (textos editables) o None para dejarlo como está."""

    def __init__(self, prefix, keyframes, bind=lambda node: None):
        self.prefix, self.keyframes, self.bind = prefix, set(keyframes), bind

    def css(self, text):
        text = text.strip().rstrip(";")

        def animation(m):
            names = lambda n: n.group(1) + ("tn-" if n.group(2) in COMMON else f"{self.prefix}-") + n.group(2) if n.group(2) in self.keyframes | COMMON else n.group(0)
            return "animation: " + re.sub(r"(^|,\s*)([a-zA-Z]\w*)(?= )", names, m.group(1))

        return re.sub(r"animation: ([^;]+)", animation, text)

    def attrs(self, node, inside):
        out = []
        for key, value in node.attrs.items():
            if key == "style":
                out.append(f'style={{{"rawCss" if inside else "css"}("{self.css(value)}")}}')
            elif key == "aria-hidden":
                if node.tag != "svg":
                    out.append("aria-hidden")
            elif node.tag == "svg" and key in ("width", "height"):
                out.append(f"{key[0]}={{{value}}}")
            elif value is None:
                raise SystemExit(f"{self.prefix}: atributo {key} sin convertir")
            else:
                name = SVG_ATTRS.get(key, key)
                name = re.sub(r"-(\w)", lambda m: m.group(1).upper(), name) if not name.startswith(("aria-", "data-")) else name
                # Los id de los degradados llevan el prefijo del diseño: en la misma página puede haber varias tarjetas.
                value = f"{self.prefix}-{value}" if name == "id" else re.sub(r"url\(#(\w+)\)", rf"url(#{self.prefix}-\1)", value)
                out.append(f'{name}="{value}"')
        return "".join(f" {a}" for a in out)

    def node(self, node, inside=False):
        if node.tag is None:
            return node.text.replace("{", "&#123;").replace("}", "&#125;")
        bound = self.bind(node)
        if bound is not None:
            return bound
        tag = "Svg" if node.tag == "svg" else SVG_TAGS.get(node.tag, node.tag)
        children = self.children(node, inside or node.tag == "svg")
        return f"<{tag}{self.attrs(node, inside)} />" if not children else f"<{tag}{self.attrs(node, inside)}>{children}</{tag}>"

    def children(self, node, inside=False):
        parts = [self.node(child, inside) for child in node.children]
        out, i = [], 0
        while i < len(parts):
            shape = self.shape(parts[i])
            j = i + 1
            while j < len(parts) and self.shape(parts[j]) == shape:
                j += 1
            out.append(self.loop(parts[i:j]) if j - i >= 4 and parts[i].startswith("<") else "".join(parts[i:j]))
            i = j
        return "".join(out)

    QUOTED = re.compile(r'(css\(|rawCss\(|=)"([^"]*)"|=\{(-?[\d.]+)\}')

    def shape(self, text):
        return self.QUOTED.sub(lambda m: "§" if m.group(3) else m.group(1) + re.sub(TOKEN, "§", m.group(2)), text)

    def loop(self, parts):
        if any(".map(" in p or "{c." in p or "upper(" in p for p in parts) or len(set(parts)) == 1:
            if len(set(parts)) == 1:
                body = re.sub(r"^<(\w+)", r"<\1 key={i}", parts[0])
                return f"{{Array.from({{ length: {len(parts)} }}, (_, i) => ({body}))}}"
            return "".join(parts)
        rows = [[t for m in self.QUOTED.finditer(p) for t in ([m.group(3)] if m.group(3) else re.findall(TOKEN, m.group(2)))] for p in parts]
        columns = list(zip(*rows))
        names, order = {}, []
        for column in columns:
            if len(set(column)) > 1 and column not in names:
                names[column] = LETTERS[len(names)]
                order.append(column)
        position = iter(range(len(columns)))

        def replace(m):
            if m.group(3):
                column = columns[next(position)]
                return f"={{{names[column]}}}" if column in names else m.group(0)
            pieces, last, changed, text = [], 0, False, m.group(2)
            for token in re.finditer(TOKEN, text):
                column = columns[next(position)]
                pieces.append(text[last:token.start()])
                pieces.append(f"${{{names[column]}}}" if column in names else token.group(0))
                changed = changed or column in names
                last = token.end()
            result = "".join(pieces) + text[last:]
            if not changed:
                return m.group(0)
            only = re.fullmatch(r"\$\{(\w)\}", result)
            if m.group(1) == "=":
                return f"={{{only.group(1)}}}" if only else f"={{`{result}`}}"
            return f"{m.group(1)}`{result}`"

        body = self.QUOTED.sub(replace, parts[0])
        value = lambda v: f'"{v}"' if v.startswith("#") else repr(float(v)).removesuffix(".0")
        table = ", ".join("[" + ", ".join(value(c[r]) for c in order) + "]" for r in range(len(parts)))
        body = re.sub(r"^<(\w+)", r"<\1 key={i}", body)
        # Sin anotar, TypeScript vería listas de largo desconocido y mezclaría textos y números.
        types = ", ".join("string" if c[0].startswith("#") else "number" for c in order)
        cast = f"([{table}] as [{types}][])"
        return f"{{{cast}.map(([{', '.join(names[c] for c in order)}], i) => ({body}))}}"


def keyframes(source, prefix, skip=frozenset()):
    """@keyframes propios del archivo con prefijo; los desplazamientos en px escalan con el ancho (var(--u))."""
    frames = dict(re.findall(r"@keyframes (\w+)(\{(?:[^{}]*\{[^{}]*\})*[^{}]*\})", source))
    own = {k: v for k, v in frames.items() if k not in COMMON | {"wave"} | set(skip)}
    css = [f"@keyframes {prefix}-{k} " + re.sub(r"(-?\d*\.?\d+)px", r"calc(var(--u) * \1)", v) for k, v in own.items()]
    return own, css


def text_of(value):
    return html.unescape(value)
