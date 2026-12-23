import type { NfcProfile } from "./profiles";

/** Escapa un valor de texto de vCard 3.0 (RFC 2426 §4): \ , ; y saltos de línea. */
export function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

/** Pliega las líneas a 75 octetos sin partir caracteres UTF-8 (las continuaciones empiezan con un espacio). */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export interface VCardPhoto {
  base64: string;
  type: "JPEG" | "PNG";
}

export function buildVCard(profile: NfcProfile, pageUrl: string, photo: VCardPhoto | null = null): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeText(profile.name)}`,
    `N:${escapeText(profile.familyName)};${escapeText(profile.givenName)};;;`,
    `ORG:${escapeText(profile.company)}`,
    profile.jobTitle && `TITLE:${escapeText(profile.jobTitle)}`,
    profile.phone && `TEL;TYPE=CELL,VOICE:${profile.phone}`,
    profile.email && `EMAIL;TYPE=INTERNET:${profile.email}`,
    `URL:${pageUrl}`,
    profile.instagram && `X-SOCIALPROFILE;TYPE=instagram:${profile.instagram.url}`,
    profile.facebook && `X-SOCIALPROFILE;TYPE=facebook:${profile.facebook}`,
    profile.bio && `NOTE:${escapeText(profile.bio)}`,
    photo && `PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`,
    "END:VCARD",
  ];
  return vcardText(lines);
}

/** Une las líneas de la vCard (sin las vacías), plegadas y con los saltos que pide el estándar. */
export function vcardText(lines: (string | false | null | undefined)[]): string {
  return `${lines
    .filter((line): line is string => Boolean(line))
    .map(fold)
    .join("\r\n")}\r\n`;
}
