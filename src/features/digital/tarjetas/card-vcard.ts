import { escapeText, vcardText, type VCardPhoto } from "@/features/presentaciones/tarjetas-nfc/vcard";
import { phoneDigits, safeUrl, socialHandle } from "./links";
import type { CardContent } from "./types";

const TITLES = /^(?:[a-záéíóúñ]{1,5}\.|don|doña)$/i;

/** Contacto (vCard 3.0) de una tarjeta: nombre, negocio, cargo, teléfonos, correo, sitio, dirección y foto si hay. */
export function buildCardVCard(c: CardContent, pageUrl: string | null, photo: VCardPhoto | null = null): string {
  const name = (c.nombrePersona || c.nombreNegocio).trim();
  const words = name.split(/\s+/);
  // «Dra. Fernanda Cruz» → prefijo «Dra.», nombre «Fernanda», apellido «Cruz».
  const prefix = words.length > 1 && TITLES.test(words[0]!) ? words.shift()! : "";
  const given = words.shift() ?? "";
  const phone = phoneDigits(c.telefono);
  const whatsapp = phoneDigits(c.whatsapp);
  const emergency = phoneDigits(c.telefonoUrgencias);
  const site = safeUrl(c.sitioWeb);
  const instagram = socialHandle(c.instagram);
  return vcardText([
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeText(name)}`,
    `N:${escapeText(words.join(" "))};${escapeText(given)};;${escapeText(prefix)};`,
    c.nombreNegocio && `ORG:${escapeText(c.nombreNegocio)}`,
    c.cargo && `TITLE:${escapeText(c.cargo)}`,
    phone && `TEL;TYPE=CELL,VOICE:+${phone}`,
    whatsapp && whatsapp !== phone && `TEL;TYPE=CELL:+${whatsapp}`,
    emergency && emergency !== phone && `TEL;TYPE=WORK,VOICE:+${emergency}`,
    c.correo && `EMAIL;TYPE=INTERNET:${escapeText(c.correo.trim())}`,
    site && `URL:${site}`,
    pageUrl && pageUrl !== site && `URL:${pageUrl}`,
    c.direccion && `ADR;TYPE=WORK:;;${escapeText(c.direccion)};;;;`,
    instagram && `X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/${encodeURIComponent(instagram.slice(1))}`,
    c.cedulaProfesional && `NOTE:${escapeText(`Cédula profesional ${c.cedulaProfesional}`)}`,
    photo && `PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`,
    "END:VCARD",
  ]);
}
