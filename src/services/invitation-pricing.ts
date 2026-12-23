import { cacheLife } from "next/cache";
import { publicEnv } from "@/lib/env";

const apiBase = process.env.API_INTERNAL_URL || publicEnv.NEXT_PUBLIC_API_URL;

/** Renta mensual de una invitación (null si la API no responde). Cacheada: sus páginas se prerenderizan. */
export async function getInvitationMonthlyCents(): Promise<number | null> {
  "use cache";
  cacheLife("minutes");
  try {
    const response = await fetch(`${apiBase}/invitation-pricing`, { signal: AbortSignal.timeout(5_000) });
    if (!response.ok) return null;
    return ((await response.json()) as { monthlyCents: number }).monthlyCents;
  } catch {
    return null;
  }
}
