import type { FieldErrors } from "../order-contact";
import { mailUrl, phoneDigits, quickLinkUrl, safeUrl } from "./links";
import type { CardDesignInfo } from "./registry";
import { TIME_PATTERN } from "./schedule";
import type { CardContent, CardSlug } from "./types";

/** Largo máximo de cada texto (los mismos del backend, modules/digital/nfc-card.content.ts). */
export const MAX = {
  nombreNegocio: 40, eslogan: 40, nombrePersona: 40, cargo: 40, descripcion: 60, siglas: 3, telefono: 20, whatsapp: 20, correo: 254, sitioWeb: 200, direccion: 120, direccionCorta: 60, notaDireccion: 40,
  mapsUrl: 500, instagram: 100, leyendaReverso: 40, textoChip: 24, notaHorario: 30, ctaTexto: 34, ctaUrl: 500, ctaMensaje: 200, seccionTitulo: 40, seccionNota: 160, galeriaTitulo: 40, galeriaUrl: 500,
  cedulaProfesional: 12, telefonoUrgencias: 20,
} satisfies Partial<Record<keyof CardContent, number>>;
export type TextKey = keyof typeof MAX;

export const MAX_LINKS = 4;
export const MIN_ITEMS = 2;
export const MAX_ITEMS = 6;
export const MAX_RANGES = 3;

/** Obligatorios de cada diseño. */
export function requiredKeys(slug: CardSlug): TextKey[] {
  return slug === "consultorio-medico" ? ["nombreNegocio", "nombrePersona", "telefono", "cedulaProfesional"] : ["nombreNegocio", "telefono"];
}

const PHONES = ["telefono", "whatsapp", "telefonoUrgencias"] as const;
const URLS = ["sitioWeb", "mapsUrl", "ctaUrl", "galeriaUrl"] as const;
/** Datos de quien pide: no pueden quedarse con los del ejemplo. */
const PERSONAL = ["nombreNegocio", "nombrePersona", "telefono", "whatsapp", "correo", "sitioWeb", "direccion", "direccionCorta", "instagram", "ctaUrl", "telefonoUrgencias"] as const;

/** Problemas del contenido por campo (el backend vuelve a validar todo). `fresh` = pedido nuevo, que parte del ejemplo. */
export function validateCard(design: CardDesignInfo, content: CardContent, fresh: boolean): FieldErrors {
  const errors: FieldErrors = {};
  for (const key of requiredKeys(design.slug)) if (!content[key].trim()) errors[key] = "Este dato es obligatorio.";
  for (const key of PHONES) if (content[key].trim() && !phoneDigits(content[key])) errors[key] = "Escribe un número de 10 dígitos.";
  for (const key of URLS) if (content[key].trim() && !safeUrl(content[key])) errors[key] = "Escribe un enlace como https://mi-sitio.mx";
  if (content.correo.trim() && !mailUrl(content.correo)) errors.correo = "Escribe un correo válido.";
  if (content.cedulaProfesional.trim() && !/^\d{6,10}$/.test(content.cedulaProfesional.trim())) errors.cedulaProfesional = "La cédula son de 6 a 10 números.";
  if (fresh) {
    for (const key of PERSONAL) {
      const sample = design.defaults[key].trim();
      if (sample && content[key].trim() === sample) errors[key] ??= "Sigue el dato de ejemplo: cámbialo por el tuyo o bórralo.";
    }
  }
  if (content.horario.some((day) => day.some((r) => !TIME_PATTERN.test(r.abre) || !TIME_PATTERN.test(r.cierra)))) errors.horario = "Hay una hora sin llenar en el horario.";
  const samples = new Set(fresh ? design.defaults.accesos.map((a) => a.destino).filter(Boolean) : []);
  content.accesos.forEach((link, i) => {
    if (!link.etiqueta.trim()) errors[`accesos-${i}`] = "Escribe el texto del botón.";
    else if (samples.has(link.destino)) errors[`accesos-${i}`] = "Sigue el destino de ejemplo: cámbialo por el tuyo.";
    else if (!quickLinkUrl(link, content)) errors[`accesos-${i}`] = "A este botón le falta su destino o el dato de contacto que usa.";
  });
  if (design.sections) {
    if (content.seccionItems.length < MIN_ITEMS) errors.seccion = `Agrega al menos ${MIN_ITEMS} elementos.`;
    else if (content.seccionItems.some((i) => !i.nombre.trim())) errors.seccion = "Hay un elemento sin nombre.";
  }
  return errors;
}

/** Quita los datos personales del ejemplo para llenarlos desde cero; los textos de muestra (precios, títulos…) se quedan. */
export function clearSamples(design: CardDesignInfo, content: CardContent): CardContent {
  const next = { ...content, accesos: content.accesos.map((a, i) => (a.destino && a.destino === design.defaults.accesos[i]?.destino ? { ...a, destino: "" } : a)) };
  for (const key of PERSONAL) if (next[key] === design.defaults[key]) next[key] = "";
  if (next.eslogan === design.defaults.eslogan) next.eslogan = "";
  if (next.siglas === design.defaults.siglas) next.siglas = "";
  return next;
}
