import { cacheLife, cacheTag } from "next/cache";
import { publicEnv } from "@/lib/env";
import type { InvitationData } from "./invitation-info";

/**
 * Invitaciones digitales animadas (página /i/[slug]). Se crean con el editor (/invitaciones/crear/…)
 * o desde el panel, y se leen de la API; solo las publicadas son visibles.
 */
export type PublicInvitation = InvitationData & { slug: string };

const apiBase = process.env.API_INTERNAL_URL || publicEnv.NEXT_PUBLIC_API_URL;
const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;

/**
 * Invitación publicada o null. Cacheada unos segundos: los cambios se ven casi de inmediato
 * y una invitación compartida en un grupo no golpea la API con cada visita.
 */
export async function getInvitation(slug: string): Promise<PublicInvitation | null> {
  "use cache";
  cacheLife("seconds");
  cacheTag(`invitation:${slug}`);
  if (!SLUG.test(slug)) return null;
  try {
    const response = await fetch(`${apiBase}/invitations/${slug}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    const data = (await response.json()) as PublicInvitation;
    // Respuestas anteriores a las invitaciones de gala no traen la familia: son de fiesta.
    return { ...data, family: data.family ?? "fiesta" } as PublicInvitation;
  } catch {
    return null;
  }
}
