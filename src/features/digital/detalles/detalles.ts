import { cacheLife, cacheTag } from "next/cache";
import { browserApiUrl, publicEnv } from "@/lib/env";
import type { FieldKey } from "@/types/digital";

/**
 * Detalles digitales publicados (página /d/[slug]). Los publica el equipo desde «Pedidos digitales» del panel,
 * con los datos que el cliente llenó al pedirlo; se leen de la API y solo existen mientras están publicados.
 */
export interface PublicDetalle {
  slug: string;
  /** Slug de la plantilla (= diseño en registry.ts). */
  template: string;
  fields: Partial<Record<FieldKey, string>>;
  /** URL de cada foto, en orden (null si falta). */
  photos: (string | null)[];
  /** URL de la canción, o null. */
  audio: string | null;
}

interface ApiDetalle {
  slug: string;
  template: string;
  fields: Partial<Record<FieldKey, string>>;
  photos: string[];
  audio: string | null;
}

const apiBase = process.env.API_INTERNAL_URL || publicEnv.NEXT_PUBLIC_API_URL;
export const DETALLE_SLUG = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;

/** Detalle publicado o null. Cacheado unos segundos: un enlace compartido no golpea la API con cada visita. */
export async function getDetalle(slug: string): Promise<PublicDetalle | null> {
  "use cache";
  cacheLife("seconds");
  cacheTag(`detalle:${slug}`);
  if (!DETALLE_SLUG.test(slug)) return null;
  try {
    const response = await fetch(`${apiBase}/digital-gifts/${slug}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    const data = (await response.json()) as ApiDetalle;
    // Las rutas de fotos y canción son relativas a la API; el navegador las pide a su URL pública.
    return {
      slug: data.slug,
      template: data.template,
      fields: data.fields ?? {},
      photos: (data.photos ?? []).map((p) => (p ? `${browserApiUrl}${p}` : null)),
      audio: data.audio ? `${browserApiUrl}${data.audio}` : null,
    };
  } catch {
    return null;
  }
}
