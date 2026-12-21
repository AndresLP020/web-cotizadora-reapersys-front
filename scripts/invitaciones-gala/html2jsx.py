"""Convierte el <div> principal de cada diseño a JSX (mecánico) y extrae el <style>. Uso: python3 -I html2jsx.py archivo.html prefijo"""
import sys, re, html
from html.parser import HTMLParser

ATTR_MAP = {"class": "className", "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin",
            "stop-color": "stopColor", "stop-opacity": "stopOpacity", "clip-path": "clipPath", "font-family": "fontFamily", "font-size": "fontSize",
            "font-weight": "fontWeight", "fill-opacity": "fillOpacity", "stroke-dasharray": "strokeDasharray", "text-anchor": "textAnchor", "for": "htmlFor"}
VOID = {"br", "path", "circle", "rect", "ellipse", "line", "stop", "use", "img", "input"}

def camel(prop):
    prop = prop.strip()
    if prop.startswith("--"):
        return '"' + prop + '"' 
    if prop.startswith("-webkit-"):
        rest = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), prop[8:])
        return "Webkit" + rest[0].upper() + rest[1:]
    return re.sub(r"-([a-z])", lambda m: m.group(1).upper(), prop)

def style_obj(s):
    parts = []
    for decl in re.split(r";(?![^(]*\))", s):
        if ":" not in decl: continue
        k, v = decl.split(":", 1)
        v = v.strip().replace("\\", "\\\\").replace('"', '\\"')
        parts.append(f'{camel(k)}: "{v}"')
    return "{{ " + ", ".join(parts) + " }}"

class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.out = []; self.depth = 0; self.inbody = False; self.css = []; self.instyle = False
    def handle_starttag(self, tag, attrs, selfclose=False):
        if tag == "style": self.instyle = True; return
        if tag == "body": self.inbody = True; return
        if not self.inbody: return
        a = []
        for k, v in attrs:
            name = ATTR_MAP.get(k, k)
            if k == "style": a.append(f"style={style_obj(v)}")
            elif v is None: a.append(name)
            else: a.append(f'{name}="{html.unescape(v)}"')
        s = f"<{tag}{(' ' + ' '.join(a)) if a else ''}"
        self.out.append(s + (" />" if (selfclose or tag in VOID) else ">"))
    def handle_startendtag(self, tag, attrs): self.handle_starttag(tag, attrs, True)
    def handle_endtag(self, tag):
        if tag == "style": self.instyle = False; return
        if tag == "body": self.inbody = False; return
        if self.inbody and tag not in VOID: self.out.append(f"</{tag}>")
    def handle_data(self, d):
        if self.instyle: self.css.append(d); return
        if self.inbody: self.out.append(d.replace("{", "{'{'}").replace("}", "{'}'}"))
    def handle_entityref(self, name):
        if self.inbody: self.out.append({"nbsp": " "}.get(name, html.unescape(f"&{name};")))
    def handle_charref(self, name):
        if self.inbody: self.out.append(html.unescape(f"&#{name};"))

src = open(sys.argv[1], encoding="utf-8").read()
p = P(); p.feed(src)
jsx = "".join(p.out).strip()
css = "".join(p.css)
prefix = sys.argv[2]
kfs = re.findall(r"@keyframes\s+([\w-]+)", css)
classes = sorted(set(re.findall(r"\.([a-zA-Z][\w-]*)", re.sub(r"@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}", "", css))))
for k in kfs:
    jsx = re.sub(rf'(animation: "){k}(?=\s)', rf"\g<1>{prefix}-{k}", jsx)
for c in classes:
    jsx = re.sub(rf'(className="(?:[^"]* )?){c}(?=[ "])', rf"\g<1>{prefix}-{c}", jsx)
print("/* KEYFRAMES:", kfs, "CLASSES:", classes, "*/")
print("/* ===CSS===")
print(css)
print("===JSX=== */")
print(jsx)
