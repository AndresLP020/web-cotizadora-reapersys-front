import { cache } from 'react';
import { ErrorTienda, leerTienda } from './api';
import type { Tienda } from './tipos';

export type ResultadoTienda = { tienda: Tienda } | { apagada: string } | null;

/** Tienda publicada; null si la dirección no existe. Se comparte entre los metadatos y la página. */
export const obtenerTienda = cache(async (slug: string): Promise<ResultadoTienda> => {
  try {
    return { tienda: await leerTienda({ slug }) };
  } catch (err) {
    if (err instanceof ErrorTienda && err.status === 404) return err.datos.codigo === 'apagada' ? { apagada: err.datos.nombre ?? '' } : null;
    // Una falla de la API no es «tienda no encontrada»: se muestra la página de error, que permite reintentar.
    throw err;
  }
});
