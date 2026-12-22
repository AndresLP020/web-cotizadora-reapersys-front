import type { FieldKey, FileFieldKey, NfcAudience, NfcInclude } from "@/types/digital";

/** Etiquetas de los datos que pide cada plantilla (mismas claves que el backend). */
export const FIELD_LABELS: Record<FieldKey, string> = {
  recipientName: "Para quién es",
  senderName: "De parte de",
  title: "Título",
  message: "Mensaje especial",
  date: "Fecha especial",
  photos: "Fotos",
  song: "Canción (opcional)",
  place: "Lugar y hora",
  rsvp: "Confirmar asistencia",
  phrases: "Frases",
  bigPhrases: "Frases grandes",
  ringText1: "Frases del anillo exterior",
  ringText2: "Frases del anillo interior",
  letter: "Carta",
  chatName: "Nombre en el chat",
  fileName: "Nombre del archivo",
  cardText: "Texto de la tarjeta",
  audio: "Canción (archivo de audio)",
};

/** Texto corto para «Personalizas: …» en el catálogo. */
export const FIELD_SHORT: Record<FieldKey, string> = {
  recipientName: "su nombre",
  senderName: "tu nombre",
  title: "título",
  message: "mensaje",
  date: "fecha",
  photos: "fotos",
  song: "canción",
  place: "lugar",
  rsvp: "confirmación",
  phrases: "frases",
  bigPhrases: "frases grandes",
  ringText1: "frases del anillo",
  ringText2: "frases del anillo",
  letter: "carta",
  chatName: "nombre en el chat",
  fileName: "nombre del archivo",
  cardText: "tarjeta",
  audio: "canción",
};

/** Largo máximo de cada dato de texto (mismo tope que el backend). */
export const FIELD_MAX: Record<Exclude<FieldKey, FileFieldKey>, number> = {
  recipientName: 60,
  senderName: 60,
  title: 80,
  message: 1000,
  date: 10,
  song: 300,
  place: 200,
  rsvp: 20,
  phrases: 1000,
  bigPhrases: 300,
  ringText1: 200,
  ringText2: 200,
  letter: 1000,
  chatName: 40,
  fileName: 60,
  cardText: 300,
};

export const MAX_PHOTOS = 6;
export const MAX_PHOTO_BYTES = 5_000_000;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Canción que sube quien envía el detalle (mismo tope que el backend). */
export const MAX_AUDIO_BYTES = 10_000_000;
export const AUDIO_ACCEPT = "audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/wav,audio/x-wav,.mp3,.m4a,.ogg,.wav";

export const AUDIENCE_LABELS: Record<NfcAudience, string> = { person: "Persona", business: "Negocio", team: "Equipo" };

export const INCLUDE_LABELS: Record<NfcInclude, string> = {
  saveContact: "Guardar contacto",
  whatsapp: "WhatsApp",
  callEmail: "Llamar y correo",
  location: "Ubicación",
  social: "Redes sociales",
  portfolio: "Sitio o portafolio",
};

export const INCLUDE_ORDER: NfcInclude[] = ["saveContact", "whatsapp", "callEmail", "location", "social", "portfolio"];
