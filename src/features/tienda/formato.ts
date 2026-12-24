import type { ProductoPublico, Tienda } from './tipos';

export const dinero = (n: number) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const redondear = (n: number, d = 3) => Math.round(n * 10 ** d) / 10 ** d;
export const textoCantidad = (unidad: string, n: number) => (unidad === 'kg' || unidad === 'm' ? `${redondear(n)} ${unidad}` : String(redondear(n)));
export const porUnidad = (p: { unidad: string }) => (p.unidad === 'pieza' ? '' : ` / ${p.unidad}`);
export const textoUnidad = (p: { unidad: string }) => ({ kg: 'Precio por kilo', m: 'Precio por metro' })[p.unidad] ?? 'Pieza';

export const enlaceWhatsApp = (tienda: Tienda, mensaje?: string) =>
  tienda.contacto.whatsapp ? `https://wa.me/${tienda.contacto.whatsapp}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}` : null;

export type Elegidas = Record<string, string>;
export const extraDe = (p: ProductoPublico, elegidas: Elegidas) =>
  p.opciones.reduce((s, g) => s + (g.opciones.find((o) => o.etiqueta === elegidas[g.etiqueta])?.precioExtra ?? 0), 0);

export function mensajeConsulta(p: ProductoPublico, elegidas: Elegidas): string {
  const opciones = Object.entries(elegidas).map(([k, v]) => `${k}: ${v}`).join(', ');
  return `Hola, me interesa: ${p.nombre}${opciones ? ` (${opciones})` : ''}. ¿Me pueden dar más información?`;
}

/** La vista previa recibe todos los datos: aquí se ocultan según los interruptores del panel. */
export function segunTienda(p: ProductoPublico, t: Tienda): ProductoPublico {
  return { ...p, precio: t.showPrices ? p.precio : null, precioAnterior: t.showPrices ? p.precioAnterior : null, precioVariable: t.showPrices && p.precioVariable, existencia: t.showStock ? p.existencia : null };
}

export type Disponibilidad = 'desconocida' | 'disponible' | 'pocas' | 'bajoPedido' | 'agotado';
export function disponibilidad(p: ProductoPublico): Disponibilidad {
  if (p.existencia === null) return 'desconocida';
  if (p.existencia < p.paso) return p.bajoPedido ? 'bajoPedido' : 'agotado';
  return p.existencia <= 3 ? 'pocas' : 'disponible';
}
/** Lo más que se puede pedir de un producto. */
export const maximo = (p: ProductoPublico) => (p.bajoPedido || p.existencia === null ? 9999 : Math.floor(p.existencia / p.paso + 1e-6) * p.paso);
