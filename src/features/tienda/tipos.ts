/** Datos públicos de una tienda, tal como los entrega /api/pos/public/stores/:slug. */
export type Modo = 'pos' | 'catalogo';

export type OpcionPublica = { etiqueta: string; color?: string; precioExtra: number };
export type GrupoPublico = { etiqueta: string; obligatorio: boolean; opciones: OpcionPublica[] };

export type ProductoPublico = {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  /** null = precio a consultar. */
  precio: number | null;
  /** Precio tachado; null si no hay oferta o no se muestran precios. */
  precioAnterior: number | null;
  etiqueta: '' | 'Nuevo' | 'Oferta' | 'Más vendido';
  precioVariable: boolean;
  unidad: 'pieza' | 'kg' | 'm';
  paso: number;
  opciones: GrupoPublico[];
  imagenes: { detalle: string; miniatura: string }[];
  destacado: boolean;
  requiereReceta: boolean;
  bajoPedido: boolean;
  /** null = la tienda no muestra existencias. */
  existencia: number | null;
};

export type Tienda = {
  slug: string;
  /** Dónde se administra: en su propio panel o en el punto de venta. */
  administracion: 'tienda' | 'pos';
  mode: Modo;
  /** Carrito y pedidos activos (modo de venta con precios visibles). */
  vende: boolean;
  layout: 'cuadricula' | 'editorial' | 'lista';
  theme: 'claro' | 'oscuro';
  accent: string;
  showPrices: boolean;
  showStock: boolean;
  marca: { nombre: string; logo: string | null; lema: string; ciudad: string };
  portada: { overline: string; titulo: string; subtitulo: string; productoId: number | null };
  anuncio: string;
  contacto: { whatsapp: string; correo: string; direccion: string; horario: string; instagram: string; facebook: string };
  entrega: { domicilio: boolean; costo: number; gratisDesde: number; recoger: boolean } | null;
  pago: { transferencia: boolean; banco?: string; clabe?: string; titular?: string; efectivo: boolean } | null;
  seo: { titulo: string; descripcion: string };
  destacado: ProductoPublico | null;
  categorias: string[];
};

export type PaginaProductos = { total: number; pagina: number; paginas: number; productos: ProductoPublico[] };

export type Orden = 'rel' | 'asc' | 'desc';
export type Filtros = { q: string; cat: string; orden: Orden; disponibles: boolean; pagina: number };

export type EstadoArchivo = 'falta' | 'pendiente' | 'validado' | 'rechazado';

export type SeguimientoPedido = {
  folio: string;
  fecha: string;
  estado: string;
  /** 1 recibido · 2 preparando · 3 en camino / listo · 4 entregado · 0 cancelado. */
  paso: number;
  entrega: 'domicilio' | 'recoger';
  metodoPago: 'transferencia' | 'efectivo';
  pagado: boolean;
  subtotal: number;
  envio: number;
  total: number;
  items: { nombre: string; cantidad: number; unidad: string; importe: number }[];
  comprobante: EstadoArchivo | null;
  comprobanteMotivo: string | null;
  receta: EstadoArchivo | null;
};
