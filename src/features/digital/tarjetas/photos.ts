import { PHOTO_TYPES } from "../labels";

const MAX_SIDE = 1400;
const MAX_SOURCE_BYTES = 25_000_000;

/**
 * Prepara la foto que eligió el cliente: JPEG de 1400 px como máximo, con la orientación aplicada y sin los datos
 * ocultos de la cámara (ubicación). El JPEG también es lo que aceptan los contactos de iPhone y Android.
 * `transparent` conserva el fondo transparente (logos): el resultado es PNG.
 */
export async function preparePhoto(file: File, { maxSide = MAX_SIDE, transparent = false } = {}): Promise<Blob> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error("La foto debe ser JPEG, PNG o WebP.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("La foto pesa más de 25 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("No se pudo leer la foto; prueba con otra.");
  });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d")!;
  if (!transparent) {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No se pudo preparar la foto."))), transparent ? "image/png" : "image/jpeg", 0.86));
}

const MAX_PDF_BYTES = 10_000_000;

/** Presentación en PDF: se sube tal cual, después de comprobar que de verdad es un PDF. */
export async function checkPresentation(file: File): Promise<Blob> {
  const start = new TextDecoder("latin1").decode(await file.slice(0, 5).arrayBuffer());
  if (start !== "%PDF-") throw new Error("La presentación debe ser un archivo PDF.");
  if (file.size > MAX_PDF_BYTES) throw new Error("La presentación pesa más de 10 MB.");
  return new Blob([file], { type: "application/pdf" });
}
