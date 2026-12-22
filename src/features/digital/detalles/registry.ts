import type { FieldKey } from "@/types/digital";
import { FRASES_GRANDES_UNIVERSO, FRASES_UNIVERSO } from "./disenos/textos";
import type { DetalleContent } from "./runtime";

/*
 * Detalles digitales que el sitio dibuja por sí mismo (lienzo de 390×844), por slug de la plantilla del catálogo.
 * Las plantillas que no están aquí siguen como siempre: su demo vive fuera y el equipo entrega el detalle.
 *
 * Aquí está lo que el editor necesita de cada diseño: qué campos usa, cómo se llaman en ese diseño y los textos de
 * ejemplo (los del archivo aprobado). Los componentes se cargan aparte (designs.tsx) para no pesar en el catálogo.
 */

export type DetalleSlug =
  "jardin-de-luz" | "ramo-que-se-arma" | "codigo-que-florece" | "universo-de-frases" | "corazon-de-estrellas" | "galaxia-de-amor" | "ramo-de-flores-moradas";

/** Cómo pide el editor un campo en este diseño. */
export interface DetalleField {
  key: FieldKey;
  label: string;
  hint?: string;
  /** Lista de frases: una por renglón, con cuántas pide el diseño y su largo máximo. */
  lines?: { min: number; max: number; maxLength: number };
  /** Fotos: qué es cada una, en orden. */
  photoSlots?: string[];
}

export interface DetalleDesign {
  slug: DetalleSlug;
  /** Familia del archivo de referencia (para agrupar en scripts y pruebas). */
  family: "flores-amarillas" | "virales";
  fields: DetalleField[];
  /** Textos de ejemplo del editor y la demo: los del diseño, con la dedicatoria «para Mi Camii, de Andy». */
  defaults: DetalleContent;
  /** Textos exactos del archivo aprobado (comparación con la referencia y datos que una plantilla no pide). */
  reference: DetalleContent;
}

/** Dedicatoria de ejemplo de estos detalles. */
const DEDICATORIA = { para: "Mi Camii", de: "Andy" };

const EMPTY: DetalleContent = {
  para: "",
  de: "",
  titulo: "",
  mensaje: "",
  frases: [],
  frasesGrandes: [],
  anillo1: "",
  anillo2: "",
  carta: "",
  nombreChat: "",
  nombreArchivo: "",
  textoTarjeta: "",
  fotos: [null, null, null],
  fotoCarta: null,
};

const PARA: DetalleField = { key: "recipientName", label: "Para quién es", hint: "Aparece en la portada." };
const DE: DetalleField = { key: "senderName", label: "De parte de", hint: "Tu nombre, como firma." };
const CANCION: DetalleField = {
  key: "audio",
  label: "Canción (opcional)",
  hint: "Un archivo de audio tuyo (MP3, M4A, OGG o WAV, hasta 10 MB) que suena al abrir el detalle. Usa música que tengas derecho a compartir.",
};

const DESIGNS: Record<DetalleSlug, Omit<DetalleDesign, "defaults"> & { dedicatoria?: Partial<DetalleContent> }> = {
  "jardin-de-luz": {
    slug: "jardin-de-luz",
    family: "flores-amarillas",
    fields: [
      PARA,
      { key: "title", label: "Saludo de la portada", hint: "Sus letras se encienden una por una (hasta 8)." },
      { key: "phrases", label: "Frases", hint: "3 renglones que aparecen uno por uno, como letra de canción.", lines: { min: 3, max: 3, maxLength: 32 } },
      { key: "message", label: "Mensaje final" },
      DE,
      CANCION,
    ],
    reference: {
      ...EMPTY,
      para: "Ximena",
      de: "Andrés",
      titulo: "Hola!",
      mensaje: "Gracias por iluminar mis días",
      frases: ["Estas flores amarillas", "son un reflejo de la alegría", "que traes a mi vida"],
    },
  },
  "ramo-que-se-arma": {
    slug: "ramo-que-se-arma",
    family: "flores-amarillas",
    fields: [PARA, { key: "title", label: "Título de la portada" }, { key: "message", label: "Mensaje final" }, DE, CANCION],
    reference: { ...EMPTY, para: "Camila", de: "Iván", titulo: "Tengo un ramo esperándote", mensaje: "Desde que llegaste, todo tiene más color." },
  },
  "codigo-que-florece": {
    slug: "codigo-que-florece",
    family: "flores-amarillas",
    fields: [
      { ...PARA, hint: 'Aparece en el código (const para = "…") y al final.' },
      { key: "title", label: "Título de la portada" },
      { key: "message", label: "Mensaje final" },
      DE,
      CANCION,
    ],
    reference: {
      ...EMPTY,
      para: "Renata",
      de: "Pau",
      titulo: "Escribí un programa solo para ti",
      mensaje: "Ninguna línea de código me sale tan bonita como tú. 💛",
    },
  },
  "universo-de-frases": {
    slug: "universo-de-frases",
    family: "flores-amarillas",
    fields: [
      PARA,
      { key: "title", label: "Título de la portada" },
      { key: "phrases", label: "Frases que flotan", hint: "De 10 a 20 frases cortas, una por renglón.", lines: { min: 10, max: 20, maxLength: 30 } },
      {
        key: "bigPhrases",
        label: "Frases grandes (opcional)",
        hint: "Las que pasan en letra grande, una por renglón. Si lo dejas vacío, se usan las del diseño.",
        lines: { min: 0, max: 6, maxLength: 16 },
      },
      { ...DE, hint: "Va debajo de su nombre, al final." },
      CANCION,
    ],
    reference: { ...EMPTY, para: "Ximena", titulo: "Feliz Día de las Flores Amarillas", frases: FRASES_UNIVERSO, frasesGrandes: FRASES_GRANDES_UNIVERSO },
  },
  "corazon-de-estrellas": {
    slug: "corazon-de-estrellas",
    family: "virales",
    fields: [
      PARA,
      { key: "title", label: "Título de la portada" },
      { key: "phrases", label: "Etiquetas alrededor del corazón", hint: "6 frases cortas, una por renglón.", lines: { min: 6, max: 6, maxLength: 18 } },
      { key: "message", label: "Mensaje final" },
      DE,
      CANCION,
    ],
    reference: {
      ...EMPTY,
      para: "Sofía",
      de: "Diego",
      titulo: "Mira las estrellas un momento",
      mensaje: "Entre millones de estrellas, siempre te elegiría a ti.",
      frases: ["Te amo", "Mi universo", "Para siempre", "Mi luz eterna", "Contigo todo", "Infinito"],
    },
  },
  "galaxia-de-amor": {
    slug: "galaxia-de-amor",
    family: "virales",
    fields: [
      { key: "title", label: "Título de la tarjeta" },
      PARA,
      { key: "ringText1", label: "Frases del anillo exterior", hint: "Separadas por ♥ (se escriben en mayúsculas)." },
      { key: "ringText2", label: "Frases del anillo interior", hint: "Separadas por ♥ (se escriben en mayúsculas)." },
      {
        key: "photos",
        label: "Fotos",
        hint: "Las 3 primeras giran alrededor del «Te Amo»; la cuarta va en la carta. Sin fotos, los círculos quedan en rosa.",
        photoSlots: ["Foto 1 (órbita)", "Foto 2 (órbita)", "Foto 3 (órbita)", "Foto de la carta"],
      },
      { key: "letter", label: "Tu carta" },
      { ...DE, hint: "Firma de la carta." },
      CANCION,
    ],
    reference: {
      ...EMPTY,
      para: "Adriana",
      de: "Tu novio, Luis",
      titulo: "Feliz Día de la Novia",
      anillo1: "FELIZ DÍA DE LA NOVIA ♥ TE ADORO ♥ PARA EL AMOR DE MI VIDA ♥ CON LOCURA",
      anillo2: "LA MEJOR NOVIA ♥ MI PERSONA FAVORITA ♥ ERES MI TODO",
      carta: "Gracias por hacer de mi vida un lugar más bonito. Contigo cada día es una aventura que no quiero que termine.",
    },
    dedicatoria: { de: "Tu novio, Andy" },
  },
  "ramo-de-flores-moradas": {
    slug: "ramo-de-flores-moradas",
    family: "virales",
    fields: [
      { key: "chatName", label: "Nombre en el chat", hint: "El contacto que manda el archivo (tú)." },
      { key: "fileName", label: "Nombre del archivo" },
      { key: "title", label: "Título del ramo" },
      { ...PARA, hint: "En la tarjeta: «Para …». Vacío: «Para Ti»." },
      { key: "cardText", label: "Texto de la tarjeta" },
      { ...DE, hint: "Firma de la tarjeta: «Te Amo, …»." },
      CANCION,
    ],
    reference: {
      ...EMPTY,
      nombreChat: "Mateo 💜",
      nombreArchivo: "Para Ti 💜.html",
      titulo: "Feliz Día de las Flores Moradas",
      textoTarjeta: "Cuanto más tiempo estoy contigo, más te quiero.",
    },
    dedicatoria: { nombreChat: "Andy 💜" },
  },
};

export const DETALLE_DESIGNS = Object.fromEntries(
  Object.entries(DESIGNS).map(([slug, { dedicatoria, ...d }]) => [slug, { ...d, defaults: { ...d.reference, ...DEDICATORIA, ...dedicatoria } }]),
) as Record<DetalleSlug, DetalleDesign>;

export function getDetalleDesign(slug: string | null | undefined): DetalleDesign | null {
  return slug && slug in DETALLE_DESIGNS ? DETALLE_DESIGNS[slug as DetalleSlug] : null;
}

/** Texto de un campo con los datos de ejemplo del diseño (lo que muestra el editor antes de escribir). */
export function defaultText(design: DetalleDesign, key: FieldKey): string {
  const d = design.defaults;
  switch (key) {
    case "recipientName":
      return d.para;
    case "senderName":
      return d.de;
    case "title":
      return d.titulo;
    case "message":
      return d.mensaje;
    case "phrases":
      return d.frases.join("\n");
    case "bigPhrases":
      return d.frasesGrandes.join("\n");
    case "ringText1":
      return d.anillo1;
    case "ringText2":
      return d.anillo2;
    case "letter":
      return d.carta;
    case "chatName":
      return d.nombreChat;
    case "fileName":
      return d.nombreArchivo;
    case "cardText":
      return d.textoTarjeta;
    default:
      return "";
  }
}

const lines = (text: string) =>
  text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Contenido del detalle a partir de los datos guardados (mismas claves que el pedido).
 * - `fallback: "defaults"` (editor y demo): lo que está vacío toma el texto de ejemplo (con la dedicatoria de ejemplo).
 * - `fallback: "reference"` (comparación con el archivo): lo vacío toma el texto exacto del archivo aprobado.
 * - `fallback: "empty"` (enlace público): lo vacío queda vacío, salvo los campos que la plantilla no pide
 *   (esos conservan el texto del diseño) y las frases grandes, que son opcionales por diseño.
 */
export function buildContent(
  design: DetalleDesign,
  values: Partial<Record<FieldKey, string>>,
  photos: (string | null)[],
  fallback: "defaults" | "empty" | "reference",
): DetalleContent {
  // Lo que la plantilla no pide conserva el texto del archivo aprobado (no la dedicatoria de ejemplo).
  const d = fallback === "defaults" ? design.defaults : design.reference;
  const asked = new Set(design.fields.map((f) => f.key));
  const text = (key: FieldKey, def: string) => {
    const v = values[key]?.trim() ?? "";
    if (v) return v;
    return fallback !== "empty" || !asked.has(key) ? def : "";
  };
  const list = (key: FieldKey, def: string[]) => {
    const v = lines(values[key] ?? "");
    if (v.length > 0) return v;
    return fallback !== "empty" || !asked.has(key) || key === "bigPhrases" ? def : [];
  };
  return {
    para: text("recipientName", d.para),
    de: text("senderName", d.de),
    titulo: text("title", d.titulo),
    mensaje: text("message", d.mensaje),
    frases: list("phrases", d.frases),
    frasesGrandes: list("bigPhrases", d.frasesGrandes),
    anillo1: text("ringText1", d.anillo1),
    anillo2: text("ringText2", d.anillo2),
    carta: text("letter", d.carta),
    nombreChat: text("chatName", d.nombreChat),
    nombreArchivo: text("fileName", d.nombreArchivo),
    textoTarjeta: text("cardText", d.textoTarjeta),
    fotos: [photos[0] ?? null, photos[1] ?? null, photos[2] ?? null],
    fotoCarta: photos[3] ?? null,
  };
}

/** Problema con una lista de frases (null si está bien). */
export function checkLines(field: DetalleField, text: string): string | null {
  if (!field.lines) return null;
  const items = lines(text);
  const { min, max, maxLength } = field.lines;
  if (items.length === 0 && min === 0) return null;
  if (items.length < min || items.length > max)
    return min === max ? `Escribe ${min} frases, una por renglón.` : `Escribe de ${min} a ${max} frases, una por renglón.`;
  const long = items.find((s) => s.length > maxLength);
  return long ? `«${long}» es muy larga (máximo ${maxLength} caracteres por frase).` : null;
}
