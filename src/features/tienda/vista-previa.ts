import type { ConfigTienda } from '@/features/pos/lib/api';
import type { ProductoPublico, Tienda } from './tipos';

/** Mensajes entre el panel y el iframe de la vista previa (siempre del mismo origen). */
export const MENSAJE_LISTA = 'tienda-vista-previa:lista';
export const MENSAJE_BORRADOR = 'tienda-vista-previa:borrador';
export type MensajeBorrador = { tipo: typeof MENSAJE_BORRADOR; token: string; negocioId: number; config: ConfigTienda };

/** Aplica el borrador que se está editando sobre los datos que entregó la API. */
export function conBorrador(tienda: Tienda, c: ConfigTienda, negocioId: number, destacado: ProductoPublico | null): Tienda {
  const vende = c.mode === 'pos' && c.showPrices;
  return {
    ...tienda,
    mode: c.mode,
    vende,
    layout: c.layout,
    theme: c.theme,
    accent: c.accent,
    showPrices: c.showPrices,
    showStock: c.mode === 'pos' || c.showStock,
    marca: { ...c.marca, logo: c.marca.logo ? `/public/images/${negocioId}/${c.marca.logo}` : null },
    portada: c.portada,
    anuncio: c.anuncio,
    contacto: c.contacto,
    entrega: vende ? c.entrega : null,
    pago: vende ? c.pago : null,
    destacado,
  };
}
