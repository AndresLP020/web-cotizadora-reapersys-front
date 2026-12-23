import type { VCardPhoto } from "@/features/presentaciones/tarjetas-nfc/vcard";
import { buildCardVCard } from "./card-vcard";
import type { CardContent } from "./types";

/** Descarga un archivo generado en el navegador. */
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const fileSlug = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "contacto";

/** vCard armada en el navegador: demo del catálogo y vista previa del editor. */
export async function downloadPreviewVCard(content: CardContent, photoUrl?: string) {
  const photo = photoUrl ? await readPhoto(photoUrl).catch(() => null) : null;
  downloadBlob(new Blob([buildCardVCard(content, null, photo)], { type: "text/vcard;charset=utf-8" }), `${fileSlug(content.nombrePersona || content.nombreNegocio)}.vcf`);
}

/** Foto como JPEG cuadrado de 400 px (los teléfonos rechazan contactos muy pesados). */
async function readPhoto(url: string): Promise<VCardPhoto> {
  const bitmap = await createImageBitmap(await (await fetch(url)).blob());
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 400;
  canvas.getContext("2d")!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 400, 400);
  return { type: "JPEG", base64: canvas.toDataURL("image/jpeg", 0.85).split(",")[1]! };
}
