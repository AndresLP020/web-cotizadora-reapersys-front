import type { Apariencia } from '@/features/marfil/Apariencia';
import { API_TIENDA } from '@/features/tienda/api';

/** API del panel de la Tienda virtual. Su sesión es propia de cada tienda y no sirve en el punto de venta. */

export type EtiquetaProducto = '' | 'Nuevo' | 'Oferta' | 'Más vendido';
export type FotoProducto = { detalle: string; miniatura: string; url: string };
export type ColorProducto = { nombre: string; hex: string };
export type ProductoPanel = {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  precioAnterior: number | null;
  etiqueta: EtiquetaProducto;
  visible: boolean;
  destacado: boolean;
  imagenes: FotoProducto[];
  tallas: string[];
  colores: ColorProducto[];
};
export type CambiosProducto = Partial<Omit<ProductoPanel, 'id' | 'imagenes'>> & { imagenes?: Omit<FotoProducto, 'url'>[] };
export type CategoriaPanel = { nombre: string; productos: number };

export type InicioPanel = {
  negocio: { nombre: string; marca: { nombre: string; logoUrl: string | null } };
  usuario: { nombre: string; usuario: string };
  url: string;
  pasos: { logo: boolean; productos: boolean; estilo: boolean; whatsapp: boolean; redes: boolean };
  productos: { visibles: number; ocultos: number };
  categorias: number;
  visitas: number;
  consultas: number;
  masConsultados: { id: number; nombre: string; categoria: string; precio: number; imagen: string | null; consultas: number }[];
};
export type AparienciaPanel = Apariencia & { pendientes: boolean };
export type DatosPanel = {
  marca: { nombre: string; logo: string; lema: string; logoUrl: string | null };
  portada: { titulo: string; subtitulo: string; productoId: number | null };
  anuncio: string;
  contacto: { whatsapp: string; correo: string; direccion: string; horario: string; instagram: string; facebook: string };
  url: string;
};
export type ResultadoImportacion = { creados: number; actualizados: number; errores: { fila: number; error: string }[] };

export const urlFoto = (ruta: string) => `${API_TIENDA}${ruta}`;
export const rutaAcceso = (slug: string) => `/tienda/${slug}/admin/login`;

// --- Sesión ------------------------------------------------------------------

const clave = (slug: string) => `tienda-admin:${slug}`;

export function leerSesion(slug: string): string | null {
  try {
    return sessionStorage.getItem(clave(slug)) ?? localStorage.getItem(clave(slug));
  } catch {
    return null;
  }
}

/** Sin "Mantener la sesión" se guarda solo mientras la pestaña esté abierta. */
function guardarSesion(slug: string, token: string, mantener: boolean) {
  cerrarSesion(slug);
  try {
    (mantener ? localStorage : sessionStorage).setItem(clave(slug), token);
  } catch {
    throw new Error('Tu navegador no permite guardar la sesión. Desactiva el modo privado e inténtalo de nuevo.');
  }
}

export function cerrarSesion(slug: string) {
  try {
    sessionStorage.removeItem(clave(slug));
    localStorage.removeItem(clave(slug));
  } catch {
    // Sin almacenamiento no hay sesión que cerrar.
  }
}

export class ErrorPanel extends Error {
  constructor(readonly status: number, message: string, readonly codigo?: string) {
    super(message);
  }
}
export const mensajeDe = (err: unknown) => (err instanceof ErrorPanel ? err.message : err instanceof Error && err.name !== 'TypeError' ? err.message : 'No pudimos conectar. Revisa tu internet e inténtalo de nuevo.');

async function pedir<T>(slug: string, metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  const archivo = cuerpo instanceof Blob;
  const token = leerSesion(slug);
  const res = await fetch(`${API_TIENDA}/tienda-admin/${encodeURIComponent(slug)}${ruta}`, {
    method: metodo,
    cache: 'no-store',
    headers: { ...(cuerpo === undefined ? {} : { 'Content-Type': archivo ? cuerpo.type : 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo === undefined ? undefined : archivo ? cuerpo : JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(archivo ? 90_000 : 30_000),
  });
  if (res.status === 204) return undefined as T;
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (datos.codigo === 'usa_pos') {
      cerrarSesion(slug);
      window.location.replace('/pos/login');
    } else if (res.status === 401 && ruta !== '/login') {
      cerrarSesion(slug);
      window.location.replace(`${rutaAcceso(slug)}?motivo=sesion`);
    }
    throw new ErrorPanel(res.status, datos.error || 'No se pudo completar. Inténtalo de nuevo.', datos.codigo);
  }
  return datos as T;
}

export async function iniciarSesion(slug: string, usuario: string, password: string, mantener: boolean) {
  const { token } = await pedir<{ token: string }>(slug, 'POST', '/login', { usuario, password, mantener });
  guardarSesion(slug, token, mantener);
}

const parte = encodeURIComponent;
/** Operaciones del panel de una tienda. */
export const crearCliente = (slug: string) => ({
  inicio: () => pedir<InicioPanel>(slug, 'GET', '/inicio'),
  productos: () => pedir<ProductoPanel[]>(slug, 'GET', '/productos'),
  crearProducto: (p: CambiosProducto) => pedir<ProductoPanel>(slug, 'POST', '/productos', p),
  editarProducto: (id: number, p: CambiosProducto) => pedir<ProductoPanel>(slug, 'PUT', `/productos/${id}`, p),
  eliminarProducto: (id: number) => pedir<void>(slug, 'DELETE', `/productos/${id}`),
  importar: (filas: Partial<CambiosProducto>[]) => pedir<ResultadoImportacion>(slug, 'POST', '/productos/importar', { filas }),
  subirImagen: (imagen: Blob) => pedir<{ id: string; url: string }>(slug, 'POST', '/imagenes', imagen),
  categorias: () => pedir<CategoriaPanel[]>(slug, 'GET', '/categorias'),
  crearCategoria: (nombre: string) => pedir<CategoriaPanel[]>(slug, 'POST', '/categorias', { nombre }),
  renombrarCategoria: (actual: string, nombre: string) => pedir<CategoriaPanel[]>(slug, 'PUT', `/categorias/${parte(actual)}`, { nombre }),
  eliminarCategoria: (nombre: string) => pedir<CategoriaPanel[]>(slug, 'DELETE', `/categorias/${parte(nombre)}`),
  ordenarCategorias: (orden: string[]) => pedir<CategoriaPanel[]>(slug, 'PUT', '/categorias', { orden }),
  apariencia: () => pedir<AparienciaPanel>(slug, 'GET', '/apariencia'),
  guardarApariencia: (a: Partial<Apariencia>) => pedir<AparienciaPanel>(slug, 'PUT', '/apariencia', a),
  publicarApariencia: (a: Partial<Apariencia>) => pedir<AparienciaPanel>(slug, 'POST', '/apariencia/publicar', a),
  tokenVistaPrevia: () => pedir<{ token: string }>(slug, 'POST', '/vista-previa'),
  datos: () => pedir<DatosPanel>(slug, 'GET', '/datos'),
  guardarDatos: (d: Omit<DatosPanel, 'url'>) => pedir<DatosPanel>(slug, 'PUT', '/datos', d),
});
export type ClientePanel = ReturnType<typeof crearCliente>;
