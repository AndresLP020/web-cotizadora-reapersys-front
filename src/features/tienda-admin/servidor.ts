import { cache } from 'react';
import { publicEnv } from '@/lib/env';

export type Acceso = { tipo: 'pos' } | { tipo: 'tienda'; marca: { nombre: string; logo: string | null } };

/** Qué administración le toca a esta dirección; null si no hay tienda. */
export const obtenerAcceso = cache(async (slug: string): Promise<Acceso | null> => {
  const base = (process.env.API_INTERNAL_URL || publicEnv.NEXT_PUBLIC_API_URL).replace(/\/+$/, '').replace(/\/v\d+$/, '');
  const res = await fetch(`${base}/pos/tienda-admin/${encodeURIComponent(slug)}/acceso`, { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Acceso de la tienda: ${res.status}`);
  return (await res.json()) as Acceso;
});
