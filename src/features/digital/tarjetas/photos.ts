import { PHOTO_TYPES } from "../labels";

const MAX_SIDE = 1400;
const MAX_SOURCE_BYTES = 25_000_000;

/**
 * Prepara la foto que eligió el cliente: JPEG de 1400 px como máximo, con la orientación aplicada y sin los datos
 * ocultos de la cámara (ubicación). El JPEG también es lo que aceptan los contactos de iPhone y Android.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error("La foto debe ser JPEG, PNG o WebP.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("La foto pesa más de 25 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("No se pudo leer la foto; prueba con otra.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No se pudo preparar la foto."))), "image/jpeg", 0.86));
}
