"""Genera el CSS acotado de una plantilla a partir del <style> del diseño. Uso: python3 -I css.py archivo.txt prefijo"""
import sys, re
txt = open(sys.argv[1], encoding="utf-8").read()
css = txt.split("/* ===CSS===", 1)[1].split("===JSX=== */", 1)[0].strip()
pre = sys.argv[2]
kfs = re.findall(r"@keyframes\s+([\w-]+)", css)
out = []
# Reglas en una línea: separar por llaves de primer nivel.
i, depth, start = 0, 0, 0
blocks = []
for i, ch in enumerate(css):
    if ch == "{": depth += 1
    elif ch == "}":
        depth -= 1
        if depth == 0:
            blocks.append(css[start:i + 1].strip()); start = i + 1
for b in blocks:
    head, body = b.split("{", 1)
    head = head.strip()
    if head == "body": continue
    if head.startswith("@keyframes"):
        name = head.split()[1]
        out.append(f"@keyframes {pre}-{name}{{{body}")
        continue
    if head.startswith("@media"):
        out.append(f"@media (prefers-reduced-motion: reduce) {{\n  .{pre}, .{pre} *, .{pre} *::before, .{pre} *::after {{ animation: none !important; }}\n}}")
        continue
    # Selectores: a / a:hover → dentro de la plantilla; .clase → .pre-clase
    sels = []
    for sel in head.split(","):
        sel = sel.strip()
        sel = re.sub(r"\.([a-zA-Z][\w-]*)", lambda m: f".{pre}-{m.group(1)}", sel)
        if re.match(r"^a(:|$)", sel): sel = f".{pre} {sel}"
        sels.append(sel)
    for k in kfs:
        body = re.sub(rf"(animation:\s*){k}(?=\s)", rf"\g<1>{pre}-{k}", body)
    out.append(f"{', '.join(sels)} {{{body}")
print("\n".join(out))
