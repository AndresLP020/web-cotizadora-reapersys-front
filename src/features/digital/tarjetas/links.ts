import type { CardContent, LinkType, QuickLink } from "./types";

/* Enlaces de la tarjeta: siempre se arman a partir de datos validados y solo con protocolos conocidos. */

const digits = (value: string) => value.replace(/\D/g, "");

/** Teléfono en formato internacional sin «+» (10 dígitos = México); null si no parece un teléfono. */
export function phoneDigits(value: string): string | null {
  const d = digits(value);
  if (d.length === 10) return `52${d}`;
  return d.length >= 11 && d.length <= 15 ? d : null;
}

/** «+52 55 1234 5678» (o «55 1234 5678» sin lada internacional). */
export function displayPhone(value: string, international = true): string {
  const d = phoneDigits(value);
  if (!d) return value.trim();
  if (!d.startsWith("52") || d.length !== 12) return `+${d}`;
  const local = d.slice(2);
  // Ciudad de México, Guadalajara y Monterrey tienen lada de dos dígitos.
  const text = /^(55|56|33|81)/.test(local) ? local.replace(/(\d{2})(\d{4})(\d{4})/, "$1 $2 $3") : local.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
  return international ? `+52 ${text}` : text;
}

/** URL http(s) segura; acepta «mi-sitio.mx». Cualquier otro protocolo (javascript:, data:…) se descarta. */
export function safeUrl(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  const candidate = /^https?:\/\//i.test(text) ? text : /^[a-z][a-z0-9+.-]*:/i.test(text) ? null : `https://${text}`;
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}

/** «https://ruizasociados.mx/» → «ruizasociados.mx», como se imprime. */
export const displayUrl = (value: string): string => value.trim().replace(/^https?:\/\/(www\.)?/i, "").replace(/\/+$/, "");

export const telUrl = (phone: string): string | null => {
  const d = phoneDigits(phone);
  return d ? `tel:+${d}` : null;
};
export const whatsappUrl = (phone: string, message = ""): string | null => {
  const d = phoneDigits(phone);
  return d ? `https://wa.me/${d}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}` : null;
};
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
export const mailUrl = (email: string): string | null => (EMAIL.test(email.trim()) ? `mailto:${email.trim()}` : null);
export const mapsUrl = (content: Pick<CardContent, "mapsUrl" | "direccion">): string | null =>
  safeUrl(content.mapsUrl) ?? (content.direccion.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.direccion.trim())}` : null);

/** «@tacoselguero», «tacoselguero» o la URL del perfil. */
export function socialHandle(value: string): string {
  const text = value.trim();
  if (!text) return "";
  const fromUrl = /^(?:https?:\/\/)?(?:www\.)?(?:instagram|tiktok|facebook)\.com\/@?([^/?#]+)/i.exec(text);
  return `@${(fromUrl?.[1] ?? text).replace(/^@/, "")}`;
}
function socialUrl(host: string, value: string, at = ""): string | null {
  const text = value.trim();
  if (!text) return null;
  if (/^https?:\/\//i.test(text) || text.includes("/")) return safeUrl(text);
  return `https://${host}/${at}${encodeURIComponent(text.replace(/^@/, ""))}`;
}

const whatsappOf = (c: CardContent) => c.whatsapp || c.telefono;

/** Destino de un acceso rápido; null si le falta el dato (no se muestra). `#horario` abre el horario en la página. */
export function quickLinkUrl(link: QuickLink, c: CardContent): string | null {
  const to = link.destino.trim();
  switch (link.tipo) {
    case "llamar":
    case "grua":
      return telUrl(to || c.telefono);
    case "whatsapp":
      return whatsappUrl(to || whatsappOf(c), c.ctaMensaje);
    case "domicilio":
      return safeUrlOrPhone(to, whatsappOf(c), "Hola, quiero un pedido a domicilio");
    case "ubicacion":
      return to ? safeUrl(to) : mapsUrl(c);
    case "correo":
      return mailUrl(to || c.correo);
    case "factura":
      return to && !to.includes("@") ? safeUrl(to) : mailUrl(to || c.correo);
    case "instagram":
      return socialUrl("www.instagram.com", to || c.instagram);
    case "facebook":
      return socialUrl("www.facebook.com", to);
    case "tiktok":
      return socialUrl("www.tiktok.com", to, "@");
    case "linkedin":
      return to && !/[/.]/.test(to) ? `https://www.linkedin.com/in/${encodeURIComponent(to)}` : safeUrl(to);
    case "sitio":
      return safeUrl(to || c.sitioWeb);
    case "compartir":
      return "#compartir";
    case "horario":
      return c.horario.some((day) => day.length > 0) ? "#horario" : null;
    default:
      return safeUrl(to || c.sitioWeb);
  }
}

function safeUrlOrPhone(to: string, phone: string, message: string): string | null {
  if (to && !phoneDigits(to)) return safeUrl(to);
  return whatsappUrl(to || phone, message);
}

/** Botón principal: su enlace o, por defecto, WhatsApp con el mensaje escrito. */
export const ctaUrl = (c: CardContent): string | null => (c.ctaUrl.trim() ? safeUrl(c.ctaUrl) : whatsappUrl(whatsappOf(c), c.ctaMensaje));

export const LINK_LABELS: Record<LinkType, string> = {
  llamar: "Llamar",
  whatsapp: "WhatsApp",
  ubicacion: "Llegar",
  correo: "Correo",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  sitio: "Sitio web",
  domicilio: "Domicilio",
  factura: "Factura",
  grua: "Grúa",
  horario: "Horario",
  menu: "Menú",
  citas: "Citas",
  enlace: "Enlace",
  compartir: "Compartir",
};

/** Qué se escribe en «destino» para cada tipo (y de dónde sale si se deja vacío). */
export const LINK_HINTS: Record<LinkType, string> = {
  llamar: "Teléfono (vacío = tu teléfono)",
  grua: "Teléfono de la grúa (vacío = tu teléfono)",
  whatsapp: "WhatsApp (vacío = tu WhatsApp)",
  domicilio: "WhatsApp o enlace (vacío = tu WhatsApp)",
  ubicacion: "Enlace de Google Maps (vacío = tu dirección)",
  correo: "Correo (vacío = tu correo)",
  factura: "Correo o enlace de facturación (vacío = tu correo)",
  instagram: "@usuario (vacío = tu Instagram)",
  facebook: "Usuario o enlace de tu página",
  tiktok: "@usuario",
  linkedin: "Usuario o enlace de tu perfil",
  sitio: "Enlace (vacío = tu sitio web)",
  horario: "Muestra tu horario en la página",
  menu: "Enlace de tu menú",
  citas: "Enlace de tu agenda",
  enlace: "Enlace que empiece con https://",
  compartir: "Comparte el enlace de tu tarjeta",
};
