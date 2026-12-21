import { publicEnv } from "@/lib/env";

/**
 * Direcciones de las páginas de presentaciones (tarjetas NFC /t/… e invitaciones /i/…).
 * Viven dentro del sitio principal, así que comparten su dominio.
 */
export const SITE_URL = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");

/** Página del sitio (p. ej. «/ecommerce»). */
export function mainSite(path: string): string {
  return path;
}
