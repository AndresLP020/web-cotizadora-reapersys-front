import { cacheLife, cacheTag } from "next/cache";
import { browserApiUrl, publicEnv } from "@/lib/env";
import { completeContent, getCardDesign } from "./registry";
import type { CardContent, CardPhotos, CardSlug } from "./types";

/** Tarjeta NFC publicada (página /t/[slug]). Se publica desde el panel y el cliente la edita con su enlace privado. */
export interface PublicCard {
  slug: string;
  design: CardSlug;
  content: CardContent;
  photos: CardPhotos;
  /** Imagen para compartir (el frente de la tarjeta), o null. */
  shareImage: string | null;
}

/** Respuesta de la API: rutas relativas a ella. */
export interface ApiCard {
  slug: string;
  design: string;
  content: Partial<CardContent>;
  photos: CardPhotos;
  shareImage: string | null;
}

const apiBase = process.env.API_INTERNAL_URL || publicEnv.NEXT_PUBLIC_API_URL;
const CARD_SLUG = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/;

/** Fotos con la URL que usa el navegador. */
export const photoUrls = (photos: CardPhotos, base = browserApiUrl): CardPhotos => Object.fromEntries(Object.entries(photos).map(([slot, path]) => [slot, `${base}${path}`]));

/** Tarjeta publicada o null. Cacheada unos segundos: los cambios del cliente se ven casi al momento. */
export async function getCard(slug: string): Promise<PublicCard | null> {
  "use cache";
  cacheLife("seconds");
  cacheTag(`tarjeta:${slug}`);
  if (!CARD_SLUG.test(slug)) return null;
  const response = await fetch(`${apiBase}/nfc-cards/${slug}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8_000) }).catch(() => null);
  if (response?.status === 404 || response?.status === 400) return null;
  // Una falla de la API no es «tarjeta no encontrada»: se muestra la página de error, que permite reintentar.
  if (!response?.ok) throw new Error("No se pudo cargar la tarjeta.");
  const data = (await response.json()) as ApiCard;
  const design = getCardDesign(data.design);
  if (!design) return null;
  return { slug: data.slug, design: design.slug, content: completeContent(data.content), photos: data.photos ?? {}, shareImage: data.shareImage };
}

/** Archivo de la tarjeta (ruta de la API) leído desde el servidor. */
export async function readCardFile(path: string): Promise<{ type: string; bytes: ArrayBuffer } | null> {
  const response = await fetch(`${apiBase}${path}`, { signal: AbortSignal.timeout(8_000) }).catch(() => null);
  return response?.ok ? { type: response.headers.get("content-type") ?? "", bytes: await response.arrayBuffer() } : null;
}
