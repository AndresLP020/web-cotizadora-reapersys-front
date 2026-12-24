import { browserApiUrl, publicEnv } from '@/lib/env';
import type { Filtros, Orden, PaginaProductos, ProductoPublico, SeguimientoPedido, Tienda } from './tipos';

const aPos = (base: string) => base.replace(/\/+$/, '').replace(/\/v\d+$/, '') + '/pos';
/** Base para el navegador (imágenes incluidas) y para el servidor de Next. */
export const API_TIENDA = aPos(browserApiUrl);
const base = () => (typeof window === 'undefined' ? aPos(process.env.API_INTERNAL_URL || publicEnv.NEXT_PUBLIC_API_URL) : API_TIENDA);

export const urlImagen = (ruta: string) => `${API_TIENDA}${ruta}`;
/** Productos por página, como en el diseño. */
const POR_PAGINA = 9;

export class ErrorTienda extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly datos: { codigo?: string; nombre?: string } = {}
  ) {
    super(message);
  }
}

/** De dónde se leen los datos: la tienda publicada o el borrador (vista previa del panel). */
export type Origen = { slug: string; preview?: string };

async function pedir<T>(o: Origen, ruta: string, parametros: Record<string, string> = {}, opciones: RequestInit = {}): Promise<T> {
  const query = new URLSearchParams({ ...parametros, ...(o.preview ? { preview: o.preview } : {}) }).toString();
  const res = await fetch(`${base()}/public/stores/${encodeURIComponent(o.slug)}${ruta}${query ? `?${query}` : ''}`, { cache: 'no-store', ...opciones, signal: opciones.signal ?? AbortSignal.timeout(20_000) });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new ErrorTienda(res.status, datos.error || 'No pudimos conectar con la tienda. Inténtalo de nuevo.', datos);
  return datos as T;
}

export const leerTienda = (o: Origen) => pedir<Tienda>(o, '');

export const leerProductos = (o: Origen, f: Filtros, signal?: AbortSignal) =>
  pedir<PaginaProductos>(o, '/products', { q: f.q, cat: f.cat, sort: f.orden, available: f.disponibles ? '1' : '', page: String(f.pagina), per: String(POR_PAGINA) }, { signal });

export const leerProducto = (o: Origen, id: number) => pedir<ProductoPublico>(o, `/products/${id}`);

/** Contador anónimo por día. Nunca interrumpe a quien visita: si falla, se ignora. */
export function registrarEvento(o: Origen, tipo: 'visita' | 'consulta', productoId?: number) {
  if (o.preview) return;
  pedir(o, '/events', {}, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo, productoId }) }).catch(() => undefined);
}

export type NuevoPedido = {
  clave: string;
  nombre: string;
  telefono: string;
  entrega: 'domicilio' | 'recoger';
  direccion: string;
  notas: string;
  metodoPago: 'transferencia' | 'efectivo';
  totalVisto: number;
  items: { id: number; cantidad: number; opciones: { grupo: string; opcion: string }[] }[];
};

export const crearPedido = (o: Origen, pedido: NuevoPedido) =>
  pedir<{ folio: string; token: string; total: number }>(o, '/orders', {}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pedido) });

export const leerSeguimiento = (o: Origen, folio: string, token: string) => pedir<SeguimientoPedido>(o, `/orders/${encodeURIComponent(folio)}`, { token });

export const subirArchivo = (o: Origen, folio: string, token: string, cual: 'receipt' | 'prescription', archivo: Blob) =>
  pedir<SeguimientoPedido>(o, `/orders/${encodeURIComponent(folio)}/${cual}`, { token }, { method: 'POST', headers: { 'Content-Type': archivo.type }, body: archivo, signal: AbortSignal.timeout(90_000) });

// --- Filtros en la dirección (enlace compartible) ----------------------------

type Consulta = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export function filtrosDeConsulta(c: Consulta): Filtros {
  const orden = uno(c.orden);
  return {
    q: uno(c.q).slice(0, 80),
    cat: uno(c.categoria).slice(0, 80),
    orden: (['asc', 'desc'].includes(orden) ? orden : 'rel') as Orden,
    disponibles: uno(c.disponibles) === '1',
    pagina: Math.max(1, Math.trunc(Number(uno(c.pagina))) || 1),
  };
}

export function consultaDeFiltros(f: Filtros): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.cat) p.set('categoria', f.cat);
  if (f.orden !== 'rel') p.set('orden', f.orden);
  if (f.disponibles) p.set('disponibles', '1');
  if (f.pagina > 1) p.set('pagina', String(f.pagina));
  const s = p.toString();
  return s ? `?${s}` : '';
}
