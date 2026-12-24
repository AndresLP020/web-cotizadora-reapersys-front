import type { ConfigTienda } from '@/features/pos/lib/api';
import type { ProductoPublico, Tienda } from './tipos';

/** Mensajes entre el panel y el iframe de la vista previa (siempre del mismo origen). */
export const MENSAJE_LISTA = 'tienda-vista-previa:lista';
export const MENSAJE_BORRADOR = 'tienda-vista-previa:borrador';
/** El panel manda solo lo que edita; lo demás sale del borrador guardado. */
export type MensajeBorrador = { tipo: typeof MENSAJE_BORRADOR; token: string; negocioId: number; config: Partial<ConfigTienda> };

/** Aplica el borrador que se está editando sobre los datos que entregó la API. */
export function conBorrador(tienda: Tienda, c: Partial<ConfigTienda>, negocioId: number, destacado: ProductoPublico | null): Tienda {
  const mode = c.mode ?? tienda.mode;
  const showPrices = c.showPrices ?? tienda.showPrices;
  const vende = mode === 'pos' && showPrices;
  return {
    ...tienda,
    mode,
    vende,
    layout: c.layout ?? tienda.layout,
    theme: c.theme ?? tienda.theme,
    accent: c.accent ?? tienda.accent,
    showPrices,
    showStock: mode === 'pos' || (c.showStock ?? tienda.showStock),
    marca: c.marca ? { ...c.marca, logo: c.marca.logo ? `/public/images/${negocioId}/${c.marca.logo}` : null } : tienda.marca,
    portada: c.portada ?? tienda.portada,
    anuncio: c.anuncio ?? tienda.anuncio,
    contacto: c.contacto ?? tienda.contacto,
    entrega: vende ? c.entrega ?? tienda.entrega : null,
    pago: vende ? c.pago ?? tienda.pago : null,
    destacado,
  };
}
