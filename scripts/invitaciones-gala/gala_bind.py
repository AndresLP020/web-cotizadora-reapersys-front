"""Convierte las 25 plantillas de gala generadas (textos fijos) en plantillas editables.

Uso: python3 -I gala_bind.py RAW_DIR OUT_DIR

Para cada plantilla, los datos de ejemplo (SPEC) se formatean igual que en el frontend (gala/format.ts) y
cada texto resultante debe aparecer tal cual en el diseño: así los ejemplos reproducen la referencia.
Escribe las plantillas y `samples.ts` (datos de ejemplo y campos que usa cada diseño).
"""
import json, os, re, sys
from datetime import date

RAW, OUT = sys.argv[1], sys.argv[2]
CATS = {"1": "boda", "2": "xv", "3": "bautizo", "4": "presentacion", "5": "cumpleanos"}

# ---------------------------------------------------------------- formatos (espejo de gala/format.ts)
DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]  # date.weekday()
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
ABREV = {"febrero": "Feb.", "agosto": "Ago.", "septiembre": "Sept.", "octubre": "Oct.", "noviembre": "Nov.", "diciembre": "Dic."}
cap = lambda s: s[:1].upper() + s[1:]
def D(f): y, m, d = map(int, f.split("-")); return date(y, m, d)
diaSemana = lambda f: DIAS[D(f).weekday()]
diaDos = lambda f: f"{D(f).day:02d}"
diaNum = lambda f: str(D(f).day)
mesAnio = lambda f: f"{ABREV.get(MESES[D(f).month-1], cap(MESES[D(f).month-1]))} {D(f).year}"
fechaPuntos = lambda f: f"{diaSemana(f)} · {D(f).day} · {cap(MESES[D(f).month-1])} · {D(f).year}"
fechaSobre = lambda f: f"{diaSemana(f)} {D(f).day} de {MESES[D(f).month-1]} · {D(f).year}"
fechaEditorial = lambda f: f"{diaSemana(f)} {D(f).day} de {MESES[D(f).month-1]}, {D(f).year}"
horaH = lambda h: f"{h} h" if h else ""
join = lambda parts: " · ".join(p for p in parts if p)
eventoLinea = lambda e: join([e["etiqueta"], horaH(e["hora"]), e["lugar"]])
horaLugar = lambda e: join([horaH(e["hora"]), e["lugar"]])
def romano(v):
    n = int(v); out = ""
    for val, s in [(1000,"M"),(900,"CM"),(500,"D"),(400,"CD"),(100,"C"),(90,"XC"),(50,"L"),(40,"XL"),(10,"X"),(9,"IX"),(5,"V"),(4,"IV"),(1,"I")]:
        while n >= val: out += s; n -= val
    return out

def ev(etiqueta, hora, lugar, direccion=""):
    return {"etiqueta": etiqueta, "hora": hora, "lugar": lugar, "direccion": direccion}

# ---------------------------------------------------------------- datos de ejemplo y formato de cada diseño
# nombres: inline | br | br-em ; fecha: cols | puntos | sobre | editorial ; eventos: cols | linea | editorial | hora-lugar | globos
SPEC = {
 "1-1": dict(frasePrevia="Junto con nuestras familias", nombres="Valeria & Andrés", nf="br", subtitulo="tenemos el honor de invitarle a celebrar nuestro matrimonio",
             fecha="2027-05-15", hora="17:00", ff="cols", eventos=[ev("Ceremonia","17:00","Parroquia San Juan Bautista, Coyoacán"), ev("Recepción","19:30","Hacienda Los Morales, Polanco")], ef="cols",
             vestimenta="Etiqueta rigurosa", versiculo="«El amor es paciente, es bondadoso» · 1 Corintios 13:4", iniciales="V&A", textoBoton="Confirmar asistencia"),
 "1-2": dict(frasePrevia="Nos casamos", nombres="Mariana & Diego", subtitulo="y queremos compartir este día contigo", fecha="2027-06-12", hora="18:00", ff="sobre",
             eventos=[ev("Ceremonia","18:00","Jardín Las Magnolias, San Ángel"), ev("Recepción","20:00","Salón Los Arcos")], ef="linea", vestimenta="Vestimenta formal", iniciales="M·D", textoBoton="Confirmar asistencia"),
 "1-3": dict(frasePrevia="Celebra con nosotros", nombres="Sofía & Emilio", subtitulo="Nuestra boda", fecha="2027-11-20", hora="18:00", ff="puntos",
             eventos=[ev("Ceremonia","18:00","Capilla del Rosario, Puebla"), ev("Recepción","20:00","Hacienda San Francisco")], ef="cols", vestimenta="Etiqueta · Paleta esmeralda", textoBoton="Confirmar asistencia"),
 "1-4": dict(frasePrevia="Con la bendición de Dios", nombres="Fernanda & Luis", nf="br", subtitulo="unimos nuestras vidas en matrimonio", fecha="2027-09-03", hora="17:30", ff="cols",
             eventos=[ev("Misa","17:30","Catedral de Querétaro"), ev("Fiesta","20:00","Quinta Los Laureles")], ef="cols", vestimenta="Vestimenta formal",
             versiculo="«Lo que Dios ha unido, que no lo separe el hombre» · Marcos 10:9", textoBoton="Confirmar"),
 "1-5": dict(frasePrevia="La boda de", nombres="Daniela y Pablo", nf="br-em", subtitulo="Una noche de gala, a la luz de las velas", fecha="2027-05-15", hora="19:00", ff="editorial", diaGrande=True,
             eventos=[ev("Ceremonia","19:00","Parroquia del Carmen"), ev("Recepción","20:30","Casa de los Azulejos")], ef="editorial", vestimenta="Black tie", textoBoton="Confirmar asistencia"),
 "2-1": dict(numeroDestacado="XV", frasePrevia="Mis XV años", nombres="Isabella", subtitulo="Con la bendición de Dios y el amor de mis padres", fecha="2027-09-18", hora="18:00", ff="puntos",
             eventos=[ev("Misa","18:00","Parroquia Santa Teresita"), ev("Recepción","20:30","Salón Gran Princess")], ef="cols", textoBoton="Confirmar asistencia"),
 "2-2": dict(frasePrevia="Una noche bajo las estrellas", nombres="Camila", subtitulo="te invita a celebrar sus XV años", fecha="2027-10-09", hora="19:00", ff="cols",
             eventos=[ev("Misa","19:00","Templo de San Francisco"), ev("Baile","21:00","Salón Cristal, Monterrey")], ef="cols", vestimenta="Gala · Tonos azul y plata", textoBoton="Confirmar asistencia"),
 "2-3": dict(frasePrevia="Mis XV años", nombres="Valentina", subtitulo="Un sueño que se hace realidad", fecha="2027-11-21", hora="17:00", ff="cols",
             eventos=[ev("Misa","17:00","Parroquia de Guadalupe"), ev("Recepción","19:30","Jardín Lavanda, Cuernavaca")], ef="cols", vestimenta="Vestimenta formal", textoBoton="Confirmar"),
 "2-4": dict(numeroDestacado="XV", frasePrevia="Celebra conmigo", nombres="Ximena", subtitulo="mis quince primaveras", fecha="2027-12-04", hora="18:30", ff="editorial",
             eventos=[ev("Misa","18:30","Parroquia San Agustín"), ev("Recepción","20:30","Salón Versalles")], ef="editorial", vestimenta="Etiqueta", textoBoton="Confirmar asistencia"),
 "2-5": dict(frasePrevia="Mis XV años", nombres="Renata", subtitulo="Te espero para celebrar juntos", fecha="2028-01-15", hora="18:00", ff="sobre",
             eventos=[ev("Misa","18:00","Parroquia de San Miguel"), ev("Recepción","20:00","Hacienda Santa Clara")], ef="linea", vestimenta="Etiqueta", iniciales="R", textoBoton="Confirmar asistencia"),
 "3-1": dict(frasePrevia="Mi Bautizo", nombres="Santiago", subtitulo="Con mucha alegría te invito a acompañarme a recibir el sacramento del Bautismo", fecha="2027-03-14", hora="12:00", ff="puntos",
             eventos=[ev("Ceremonia","12:00","Parroquia de San José"), ev("Recepción","14:00","Jardín Los Olivos")], ef="cols", padrinos="Laura Méndez y Jorge Ruiz",
             versiculo="«Dejen que los niños vengan a mí» · Mateo 19:14", textoBoton="Confirmar asistencia"),
 "3-2": dict(frasePrevia="Mi Bautizo", nombres="María José", subtitulo="Mis papás y padrinos te invitan a celebrar este día", fecha="2027-04-24", hora="11:00", ff="cols",
             eventos=[ev("Misa","11:00","Capilla de la Santa Cruz"), ev("Comida","13:30","Casa Lomas")], ef="cols", padrinos="Andrea y Carlos",
             versiculo="«Yo te bautizo en el nombre del Padre, del Hijo y del Espíritu Santo»", textoBoton="Confirmar"),
 "3-3": dict(frasePrevia="Con amor te invitamos al Bautizo de", nombres="Ana Sofía", subtitulo="Que Dios bendiga su camino", fecha="2027-06-06", hora="13:00", ff="cols",
             eventos=[ev("Ceremonia","13:00","Parroquia del Espíritu Santo"), ev("Celebración","15:00","Salón Jardín Real")], ef="cols", padrinos="Mariana López y Rodrigo Díaz",
             versiculo="«Antes de formarte en el vientre, ya te conocía» · Jeremías 1:5", textoBoton="Confirmar asistencia"),
 "3-4": dict(frasePrevia="Celebremos el Bautizo de", nombres="Mateo", subtitulo="Hijo de Elena y Ricardo", fecha="2027-09-19", hora="12:00", ff="editorial",
             eventos=[ev("Misa","12:00","Parroquia de la Asunción"), ev("Recepción","14:00","Terraza Del Valle")], ef="editorial", padrinos="Sofía Torres y Javier Gómez", textoBoton="Confirmar asistencia"),
 "3-5": dict(frasePrevia="Mi Bautizo", nombres="Lucía", subtitulo="Acompáñame en este día tan especial", fecha="2027-05-08", hora="12:00", ff="sobre",
             eventos=[ev("Misa","12:00","Parroquia San Ángel"), ev("Comida","14:00","Casa Jardín")], ef="linea", padrinos="Fer y Toño", iniciales="L", textoBoton="Confirmar asistencia"),
 "4-1": dict(frasePrevia="Mi Presentación", nombres="Regina", subtitulo="Cumplo 3 años y quiero dar gracias a Dios contigo", fecha="2027-07-10", hora="12:00", ff="cols",
             eventos=[ev("Misa","12:00","Parroquia Sagrado Corazón"), ev("Fiesta","14:00","Jardín Las Flores")], ef="cols", padrinos="Gaby y Manuel",
             versiculo="«Los hijos son un regalo del Señor» · Salmo 127:3", textoBoton="Confirmar"),
 "4-2": dict(frasePrevia="Mi Presentación al templo", nombres="Sebastián", subtitulo="A mis 3 años quiero dar gracias a Dios", fecha="2027-08-22", hora="13:00", ff="puntos",
             eventos=[ev("Misa","13:00","Parroquia de San Pedro"), ev("Comida","15:00","Casa Jardín, Tlalpan")], ef="cols", padrinos="Laura y Fernando",
             versiculo="«Este niño crecía en gracia ante Dios» · Lucas 2:40", textoBoton="Confirmar asistencia"),
 "4-3": dict(frasePrevia="Con gratitud a Dios", nombres="Romina", subtitulo="celebra sus 3 años y su Presentación", fecha="2027-10-16", hora="11:00", ff="cols",
             eventos=[ev("Misa","11:00","Templo de la Merced"), ev("Celebración","13:30","Salón Menta")], ef="cols", padrinos="Diana y Luis",
             versiculo="«Te alabo porque me hiciste de manera maravillosa» · Salmo 139:14", textoBoton="Confirmar asistencia"),
 "4-4": dict(frasePrevia="Mi Presentación", nombres="Isabel", subtitulo="Mis 3 añitos, de la mano de Dios", fecha="2027-12-05", hora="12:00", ff="sobre",
             eventos=[ev("Misa","12:00","Parroquia de Fátima"), ev("Comida","14:00","Jardín Los Rosales")], ef="linea", padrinos="Ana y Beto", iniciales="I", textoBoton="Confirmar asistencia"),
 "4-5": dict(numeroDestacado="3", frasePrevia="Mi Presentación", nombres="Leonardo", subtitulo="Tres años de bendiciones", fecha="2027-11-13", hora="12:30", ff="editorial",
             eventos=[ev("Misa","12:30","Parroquia de Santa Rosa"), ev("Fiesta","14:30","Hacienda El Encino")], ef="editorial", padrinos="Paola y Andrés", textoBoton="Confirmar asistencia"),
 "5-1": dict(numeroDestacado="50", frasePrevia="Una noche de gala", nombres="Roberto", subtitulo="celebra 50 años de vida", fecha="2027-06-26", hora="21:00", ff="editorial",
             eventos=[ev("","21:00","Club de Industriales, Polanco")], ef="hora-lugar", vestimenta="Black tie", textoBoton="Confirmar asistencia"),
 "5-2": dict(frasePrevia="Brindemos juntos", nombres="Patricia", subtitulo="celebra sus 60 años", fecha="2027-10-15", hora="20:00", ff="puntos",
             eventos=[ev("Cena","20:00","Restaurante Les Moustaches")], ef="cols", vestimenta="Cóctel · Toque dorado", vf="partes", textoBoton="Confirmar asistencia"),
 "5-3": dict(numeroDestacado="40", frasePrevia="Estás invitado a mi fiesta", nombres="Alejandra", subtitulo="Cuarenta y fabulosa", fecha="2027-03-20", hora="20:30", ff="cols",
             eventos=[ev("Cena y baile","20:30","Salón Terraza Real","Guadalajara")], ef="globos", vestimenta="Etiqueta · Toque dorado", versiculo="Tu presencia es mi mejor regalo", textoBoton="Confirmar"),
 "5-4": dict(frasePrevia="Gala de cumpleaños", nombres="Andrea", subtitulo="celebra sus 30 años", fecha="2027-12-11", hora="20:00", ff="cols",
             eventos=[ev("Cena","20:00","Hotel Casa Grande"), ev("Fiesta","22:00","Terraza Esmeralda")], ef="cols", vestimenta="Etiqueta", textoBoton="Confirmar"),
 "5-5": dict(numeroDestacado="70", romano=True, frasePrevia="Celebremos los 70 de", nombres="Gustavo", subtitulo="una vida llena de historias", fecha="2027-10-02", hora="20:00", ff="sobre",
             eventos=[ev("Cena","20:00","Club Campestre"), ev("Música en vivo y baile","","")], ef="linea", vestimenta="Etiqueta", sello="numero", textoBoton="Confirmar asistencia"),
}

# ---------------------------------------------------------------- árbol JSX mínimo
TAG = re.compile(r"<(/?)([A-Za-z][A-Za-z0-9.]*)((?:[^>{}]|\{(?:[^{}]|\{[^{}]*\})*\})*?)(/?)>")

class El:
    def __init__(self, tag, start, open_end, parent):
        self.tag, self.start, self.open_end, self.parent = tag, start, open_end, parent
        self.end = None; self.children = []; self.texts = []  # textos de todo el subárbol: (pos, texto)

def parse(s, base):
    root = El("#root", base, base, None); root.end = len(s); cur = root; pos = base
    for m in TAG.finditer(s, base):
        text = s[pos:m.start()]
        for tm in re.finditer(r"\{[^{}]*\}|[^{}\s][^{}]*?(?=\s*$|\s*\{)", text):
            t = tm.group(0).strip()
            if t:
                n = cur
                while n: n.texts.append((pos + tm.start(), t)); n = n.parent
        pos = m.end()
        closing, tag, _, selfclose = m.groups()
        if closing:
            assert cur.tag == tag, (cur.tag, tag, s[m.start()-80:m.end()])
            cur.end = m.end(); cur = cur.parent
        else:
            el = El(tag, m.start(), m.end(), cur); cur.children.append(el)
            if selfclose: el.end = m.end()
            else: cur = el
        if cur is None: break
    return root

def walk(el):
    yield el
    for c in el.children: yield from walk(c)

def literal_pos(s, lit, key):
    occ = [m.start() + 1 for m in re.finditer(re.escape(">" + lit + "<"), s)]
    assert len(occ) == 1, f"{key}: «{lit}» aparece {len(occ)} veces"
    return occ[0]

class Doc:
    def __init__(self, s, key):
        self.s, self.key = s, key
        self.base = s.index("return (")
        self.fields = set()

    def tree(self): return parse(self.s, self.base)

    def column(self):
        root = self.tree()
        h1 = [e for e in walk(root) if e.tag == "h1"]
        assert len(h1) == 1, self.key
        col = h1[0].parent
        assert 'flexDirection: "column"' in self.s[col.start:col.open_end], (self.key, self.s[col.start:col.open_end][:200])
        return col

    def wrap(self, lits, cond):
        """Muestra el bloque que contiene `lits` solo si `cond` (sube mientras el contenedor no tenga otros textos)."""
        root = self.tree()
        poss = [literal_pos(self.s, l, self.key) for l in lits]
        col = self.column()
        cands = [e for e in walk(root) if e is not root and all(e.start < p < e.end for p in poss)]
        el = max(cands, key=lambda e: e.start)  # el más interno
        allowed = set(lits)
        while el.parent is not None and el.parent is not root and el.parent.start != col.start and all(t in allowed for _, t in el.parent.texts):
            el = el.parent
        assert el.start != col.start, self.key
        self.s = self.s[:el.start] + "{" + cond + " && (" + self.s[el.start:el.end] + ")}" + self.s[el.end:]
        return el

    def sub(self, lit, expr):
        p = literal_pos(self.s, lit, self.key)
        self.s = self.s[:p] + expr + self.s[p + len(lit):]

    def sub_raw(self, old, new):
        assert self.s.count(old) == 1, (self.key, old[:80], self.s.count(old))
        self.s = self.s.replace(old, new)

def one_column_unless(d, el, cond):
    """La cuadrícula que contiene `el` pasa a una sola columna cuando `el` no se muestra."""
    gp = max((e for e in walk(d.tree()) if e.end and e.start < el.start < e.end), key=lambda e: e.start)
    opening = d.s[gp.start:gp.open_end]
    two = 'gridTemplateColumns: "repeat(2, minmax(0, 1fr))"'
    assert two in opening, (d.key, opening[:160])
    d.s = d.s[:gp.start] + opening.replace(two, f'gridTemplateColumns: {cond} ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)"') + d.s[gp.open_end:]

def bind(key, raw):
    sp = SPEC[key]
    d = Doc(raw, key)
    c = {k: sp.get(k, "") for k in ["frasePrevia","nombres","subtitulo","fecha","hora","padrinos","vestimenta","versiculo","numeroDestacado","iniciales","textoBoton"]}
    evs = sp["eventos"]; ef = sp["ef"]; ff = sp["ff"]
    countdown = "useCountdown(" in raw
    use = set()

    # --- bloques opcionales (antes de sustituir: se localizan por su texto)
    for f in ["frasePrevia", "subtitulo", "versiculo"]:
        if c[f]: d.wrap([c[f]], f"c.{f}"); use.add(f)
    if c["padrinos"]:
        use.add("padrinos")
        if ">Padrinos: " + c["padrinos"] + "<" in d.s: d.wrap(["Padrinos: " + c["padrinos"]], "c.padrinos")
        else: d.wrap(["Padrinos", c["padrinos"]], "c.padrinos")
    if c["vestimenta"]:
        use.add("vestimenta")
        if sp.get("vf") == "partes":
            a, b = c["vestimenta"].split(" · ")
            one_column_unless(d, d.wrap(["Dress code", a, b], "c.vestimenta"), "c.vestimenta"); d.wrap([b], "vest[1]")
        else:
            labels = [l for l in ["Dress code", "Vestimenta"] if ">" + l + "<" in d.s]
            d.wrap(labels + [c["vestimenta"]], "c.vestimenta")
    if countdown:
        use.add("cuentaRegresiva")
        d.wrap(["Faltan", "Días", "Horas", "Min", "Seg", "{cd.d}", "{cd.h}", "{cd.m}", "{cd.s}"], "c.mostrarCuentaRegresiva")
    if c["numeroDestacado"]:
        use.add("numeroDestacado")
        d.wrap([c["numeroDestacado"]], "c.numeroDestacado")
        if sp.get("romano"): d.wrap([f"— {romano(c['numeroDestacado'])} —"], "romano(c.numeroDestacado)")

    e1, e2 = evs[0], (evs[1] if len(evs) > 1 else None)
    if ef == "cols":
        if e2:
            col2 = d.wrap([e2["etiqueta"], horaH(e2["hora"]), e2["lugar"]], "e2")
            one_column_unless(d, col2, "e2")
            d.wrap([horaH(e2["hora"])], "e2.hora")
        d.wrap([horaH(e1["hora"])], "e1.hora")
    elif ef == "editorial":
        if e2: d.wrap([e2["etiqueta"], horaLugar(e2)], "e2")
    elif ef == "linea":
        if e2: d.wrap([eventoLinea(e2)], "e2")
    elif ef == "globos":
        d.wrap([e1["direccion"]], "e1.direccion")

    # --- sustituciones
    if c["frasePrevia"]: d.sub(c["frasePrevia"], "{c.frasePrevia}")
    nf = sp.get("nf", "inline")
    if nf == "inline": d.sub(c["nombres"], "{c.nombres}")
    else:
        a, b = c["nombres"].split(" & ") if " & " in c["nombres"] else c["nombres"].split(" y ")
        sep = "&" if " & " in c["nombres"] else "y"
        old = f">{a}<br />{sep} {b}<" if nf == "br" else f">{a}<br /><em>{sep}</em> {b}<"
        d.sub_raw(old, f"><NombresDosLineas nombres={{c.nombres}}{' em' if nf == 'br-em' else ''} /><")
    if c["subtitulo"]: d.sub(c["subtitulo"], "{c.subtitulo}")
    f = c["fecha"]
    if ff == "cols":
        d.sub(diaSemana(f), "{diaSemana(c.fecha)}"); d.sub(diaDos(f), "{diaDos(c.fecha)}"); d.sub(mesAnio(f), "{mesAnio(c.fecha)}")
    else:
        fn, name = {"puntos": (fechaPuntos, "fechaPuntos"), "sobre": (fechaSobre, "fechaSobre"), "editorial": (fechaEditorial, "fechaEditorial")}[ff]
        d.sub(fn(f), "{%s(c.fecha)}" % name)
    if sp.get("diaGrande"): d.sub(diaNum(f), "{diaNum(c.fecha)}")

    for i, e in enumerate(evs):
        v = f"e{i+1}"
        if ef == "cols":
            d.sub(e["etiqueta"], f"{{{v}.etiqueta}}"); d.sub(horaH(e["hora"]), f"{{horaH({v}.hora)}}"); d.sub(e["lugar"], f"{{{v}.lugar}}")
        elif ef == "linea": d.sub(eventoLinea(e), f"{{eventoLinea({v})}}")
        elif ef == "editorial": d.sub(e["etiqueta"], f"{{{v}.etiqueta}}"); d.sub(horaLugar(e), f"{{horaLugar({v})}}")
        elif ef == "hora-lugar": d.sub(horaH(e["hora"]), f"{{horaH({v}.hora)}}"); d.sub(e["lugar"], f"{{{v}.lugar}}")
        elif ef == "globos":
            d.sub(horaH(e["hora"]), f"{{horaH({v}.hora)}}"); d.sub(e["etiqueta"], f"{{{v}.etiqueta}}"); d.sub(e["lugar"], f"{{{v}.lugar}}"); d.sub(e["direccion"], f"{{{v}.direccion}}")

    if c["padrinos"]:
        if ">Padrinos: " + c["padrinos"] + "<" in d.s: d.sub("Padrinos: " + c["padrinos"], "Padrinos: {c.padrinos}")
        else: d.sub(c["padrinos"], "{c.padrinos}")
    if c["vestimenta"]:
        if sp.get("vf") == "partes":
            a, b = c["vestimenta"].split(" · "); d.sub(a, "{vest[0]}"); d.sub(b, "{vest[1]}")
        else: d.sub(c["vestimenta"], "{c.vestimenta}")
    if c["versiculo"]: d.sub(c["versiculo"], "{c.versiculo}")
    if c["numeroDestacado"]:
        d.sub(c["numeroDestacado"], "{c.numeroDestacado}")
        if sp.get("romano"): d.sub(f"— {romano(c['numeroDestacado'])} —", "— {romano(c.numeroDestacado)} —")
    if c["iniciales"]:
        # Monograma derivado de los nombres con el separador del diseño («V&A» o «M·D»).
        d.sub(c["iniciales"], '{inicialesDe(c, "&")}' if "&" in c["iniciales"] else "{inicialesDe(c)}"); use.add("iniciales")
    d.sub(c["textoBoton"], "{c.textoBoton}")
    if countdown:
        d.s = re.sub(r'useCountdown\("[^"]*"\)', "useCountdown(countdownTarget(c))", d.s)

    # --- color de acento, ajuste automático del texto
    acc = re.search(r'"--acc": "(#[0-9A-Fa-f]{6})"', d.s).group(1)
    d.sub_raw(f'"--acc": "{acc}"', '"--acc": c.colorAcento')
    d.sub_raw('<div className="ivt-root ivg" style=', '<div ref={fitRef} className="ivt-root ivg" style=')
    col = d.column()
    region = d.s[col.start:col.end]
    region = re.sub(r'fontSize: "(\d+(?:\.\d+)?)px"', r'fontSize: "calc(\1px * var(--ivt-fit, 1))"', region)
    # Sobres: la tarjeta (top 104) queda tapada por el sobre desde y=500; el texto debe caber en lo visible.
    limit = ' data-ivt-limit="396"' if "ivg-cardout" in region[:region.index(">")] else ""
    region = region.replace("<div style=", f"<div data-ivt-content{limit} style=", 1)
    assert region.startswith("<div data-ivt-content"), key
    d.s = d.s[:col.start] + region + d.s[col.end:]

    # Ningún texto del ejemplo debe quedar fijo (salvo los rótulos del diseño).
    for k in ["frasePrevia","nombres","subtitulo","padrinos","versiculo"]:
        if c[k]: assert ">" + c[k] + "<" not in d.s, (key, k)

    # --- encabezado: props, ayudantes y hooks
    s = d.s
    body = s[s.index("export default function"):]
    used = lambda name: re.search(r"\b" + name + r"\(", body) is not None
    helpers = [h for h in ["diaSemana","diaDos","diaNum","mesAnio","fechaPuntos","fechaSobre","fechaEditorial","horaH","eventoLinea","horaLugar","inicialesDe","romano","countdownTarget","vestimentaPartes"] if used(h)]
    needs_e = re.search(r"\be[12]\b", body) is not None
    if needs_e: helpers.append("eventosDe")
    if sp.get("vf") == "partes": helpers.append("vestimentaPartes")
    imports = ['import { useAutoFit } from "../auto-fit";', f'import {{ {", ".join(sorted(set(helpers)))} }} from "./format";']
    if "<NombresDosLineas" in body: imports.append('import { NombresDosLineas } from "./names";')
    s = s.replace('import type { GalaTemplateProps } from "./types";', "\n".join(imports) + '\nimport type { GalaTemplateProps } from "./types";')
    s = re.sub(r'(import \{ Cta \} from "../cta";\n)', r'\1', s)
    pre = ["  const fitRef = useAutoFit<HTMLDivElement>([c]);"]
    if needs_e:
        e_names = "e1, e2" if re.search(r"\be2\b", body) else "e1"
        pre.append(f"  const [{e_names}] = eventosDe(c);")
    if sp.get("vf") == "partes": pre.append("  const vest = vestimentaPartes(c.vestimenta);")
    s = re.sub(r"export default function (\w+)\(\{ onConfirm \}: GalaTemplateProps\) \{\n",
               lambda m: f"export default function {m.group(1)}({{ content: c, onConfirm }}: GalaTemplateProps) {{\n" + "\n".join(pre) + "\n", s)
    s = s.replace("Por ahora muestran los textos de ejemplo.", "")

    nev = len(evs)
    meta = {
        "fields": sorted(use),
        "maxEventos": 1 if ef in ("hora-lugar", "globos") or key == "5-2" else 2,
        "eventoEtiqueta": ef != "hora-lugar",
        "eventoDireccion": ef == "globos",
        "diaGrande": bool(sp.get("diaGrande")),
        "romano": bool(sp.get("romano")),
        "sello": sp.get("sello", "iniciales" if c["iniciales"] else ""),
    }
    sample = {"tipoEvento": CATS[key[0]], **{k: c[k] for k in c}, "eventos": evs, "colorAcento": acc.upper(),
              "mostrarCuentaRegresiva": True}
    order = ["tipoEvento","frasePrevia","nombres","subtitulo","fecha","hora","eventos","padrinos","vestimenta","versiculo","numeroDestacado","iniciales","colorAcento","mostrarCuentaRegresiva","textoBoton"]
    sample = {k: sample[k] for k in order}
    return s, meta, sample

samples, metas = {}, {}
for f in sorted(os.listdir(RAW)):
    if not re.match(r"\d-\d-.*\.tsx$", f): continue
    key = f[:3]
    slug = f"{CATS[key[0]]}-{f[4:-4]}"
    out, meta, sample = bind(key, open(os.path.join(RAW, f)).read())
    open(os.path.join(OUT, f), "w").write(out)
    samples[slug] = sample; metas[slug] = meta

ts = ['/* Generado por gala_bind.py: datos de ejemplo (los textos de los diseños) y campos que usa cada plantilla. */',
      'import type { GalaContent } from "./types";', '',
      'export interface GalaTemplateMeta {',
      '  /** Campos opcionales que muestra el diseño. */',
      '  fields: ("frasePrevia" | "subtitulo" | "padrinos" | "vestimenta" | "versiculo" | "numeroDestacado" | "iniciales" | "cuentaRegresiva")[];',
      '  /** Cuántos bloques de evento caben (1 o 2). */',
      '  maxEventos: 1 | 2;',
      '  /** El diseño muestra el nombre de cada evento («Ceremonia»). */',
      '  eventoEtiqueta: boolean;',
      '  /** El diseño muestra la dirección del evento. */',
      '  eventoDireccion: boolean;',
      '  /** El número grande es el día del evento. */',
      '  diaGrande: boolean;',
      '  /** El número destacado también se muestra en romanos. */',
      '  romano: boolean;',
      '  /** Qué va en el sello o monograma. */',
      '  sello: "" | "iniciales" | "numero";',
      '}', '',
      f'export const GALA_SAMPLES: Record<string, GalaContent> = {json.dumps(samples, ensure_ascii=False, indent=2)};', '',
      f'export const GALA_META: Record<string, GalaTemplateMeta> = {json.dumps(metas, ensure_ascii=False, indent=2)};', '']
open(os.path.join(OUT, "samples.ts"), "w").write("\n".join(ts))
print(len(samples), "plantillas enlazadas")
