import { browserApiUrl } from '@/lib/env';

/**
 * Base de la API del punto de venta: vive en el mismo servidor que la API del sitio, en /api/pos
 * (NEXT_PUBLIC_API_URL termina en /api/v1 → se usa /api/pos).
 */
export const POS_API_BASE = browserApiUrl.replace(/\/v\d+$/, '') + '/pos';
const BASE = POS_API_BASE;

/** Pantalla de inicio de sesión del punto de venta. */
export const POS_LOGIN_PATH = '/pos/login';

// ---------------------------------------------------------------------------
// Sesión
// ---------------------------------------------------------------------------

const TOKEN_KEY = 'pos-token';
const USUARIO_KEY = 'pos-usuario';
const ADMIN_TOKEN_KEY = 'pos-admin-token';

export type PermisosPOS = {
  hacerVentas: boolean;
  darDeBajaProductos: boolean;
  actualizarProductos: boolean;
  borrarProductos: boolean;
  /** Cobrar en caja los pedidos que se mandan desde Ventas. */
  cobrarEnCaja?: boolean;
};

/** 'pos' = solo punto de venta; 'combinada' = además su tienda en línea. La Tienda virtual no entra al POS. */
export type PlanPOS = 'pos' | 'combinada';

export type UsuarioSesion = {
  nombre: string;
  email: string;
  /** Administrador del negocio (propietario). */
  principal: boolean;
  permisos: PermisosPOS;
  /** Negocio al que pertenece la cuenta (plataforma multi-negocio). */
  negocio?: { id: number; nombre: string; plan?: PlanPOS };
};

function leer(storage: 'local' | 'session', key: string): string | null {
  try {
    return (storage === 'local' ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function escribir(storage: 'local' | 'session', key: string, value: string | null) {
  try {
    const s = storage === 'local' ? localStorage : sessionStorage;
    if (value == null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {}
}

export function getToken(): string | null {
  return leer('session', ADMIN_TOKEN_KEY) || leer('local', TOKEN_KEY);
}

export function haySesion(): boolean {
  return Boolean(leer('local', TOKEN_KEY));
}

export function getUsuarioSesion(): UsuarioSesion | null {
  const raw = leer('local', USUARIO_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UsuarioSesion;
  } catch {
    return null;
  }
}

/** Nombre del negocio de la sesión actual (para encabezados, tickets y reportes). */
export function nombreNegocio(): string {
  return getUsuarioSesion()?.negocio?.nombre || 'Punto de Venta';
}

/** Plan de la sesión actual. Las sesiones anteriores a los planes son solo punto de venta. */
export function planActual(): PlanPOS {
  return getUsuarioSesion()?.negocio?.plan ?? 'pos';
}

export function tieneAdminToken(): boolean {
  return Boolean(leer('session', ADMIN_TOKEN_KEY));
}

export function setAdminToken(token: string | null) {
  escribir('session', ADMIN_TOKEN_KEY, token);
}

export function cerrarSesion() {
  escribir('local', TOKEN_KEY, null);
  escribir('local', USUARIO_KEY, null);
  escribir('session', ADMIN_TOKEN_KEY, null);
}

/** Error de la API con el código HTTP. */
export class ApiError extends Error {
  status: number;
  /** Panel de la tienda, cuando la cuenta es de una Tienda virtual y no entra al POS. */
  administracion?: string;
  constructor(status: number, message: string, administracion?: string) {
    super(message);
    this.status = status;
    this.administracion = administracion;
  }
}

async function request<T = unknown>(path: string, options: { method?: string; body?: unknown; fallback?: string } = {}): Promise<T> {
  const token = getToken();
  const archivo = options.body instanceof Blob;
  const res = await fetch(`${BASE}${path}`, {
    method: options.method || 'GET',
    headers: {
      ...(options.body !== undefined ? { 'Content-Type': archivo ? (options.body as Blob).type : 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: archivo ? (options.body as Blob) : options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string; codigo?: string; administracion?: string };
    if (res.status === 401 && !path.startsWith('/auth/')) {
      // Sesión vencida o inválida: volver al inicio de sesión.
      cerrarSesion();
      if (typeof window !== 'undefined' && window.location.pathname !== POS_LOGIN_PATH) window.location.href = POS_LOGIN_PATH;
    }
    if (data.codigo === 'usa_tienda' && path !== '/auth/login') {
      // El negocio cambió a Tienda virtual con una sesión abierta: se administra en su propio panel.
      cerrarSesion();
      if (typeof window !== 'undefined') window.location.href = data.administracion ?? POS_LOGIN_PATH;
    }
    if (res.status === 403 && /modo administrador/i.test(data.error || '')) {
      // El token de administrador expiró: salir del modo administrador.
      setAdminToken(null);
    }
    throw new ApiError(res.status, data.error || options.fallback || 'Error de conexión con el servidor', data.administracion);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const get = <T = any>(path: string, fallback?: string) => request<T>(path, { fallback });
const send = <T = any>(method: string, path: string, body?: unknown, fallback?: string) => request<T>(path, { method, body, fallback });

// ---------------------------------------------------------------------------
// Autenticación
// ---------------------------------------------------------------------------

export async function login(usuario: string, password: string): Promise<UsuarioSesion> {
  const data = await send<{ token: string; usuario: UsuarioSesion }>('POST', '/auth/login', { usuario: usuario.trim(), password }, 'Usuario o contraseña incorrectos');
  cerrarSesion();
  escribir('local', TOKEN_KEY, data.token);
  escribir('local', USUARIO_KEY, JSON.stringify(data.usuario));
  return data.usuario;
}

/** Vuelve a leer los datos de la cuenta: si el plan o los permisos cambiaron, no hace falta cerrar sesión. */
export async function refrescarSesion(): Promise<UsuarioSesion> {
  const { nombre, email, principal, permisos, negocio } = await get<UsuarioSesion>('/auth/me');
  const usuario: UsuarioSesion = { nombre, email, principal, permisos, negocio };
  escribir('local', USUARIO_KEY, JSON.stringify(usuario));
  return usuario;
}

export async function verifyAdminPassword(password: string): Promise<{ ok: true }> {
  const data = await send<{ token: string }>('POST', '/auth/verify-admin', { password }, 'Contraseña incorrecta');
  setAdminToken(data.token);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Productos y categorías
// ---------------------------------------------------------------------------

export type OpcionProducto = { etiqueta: string; precioExtra: number; color?: string };
export type GrupoOpciones = { etiqueta: string; obligatorio: boolean; opciones: OpcionProducto[] };
export type ImagenProducto = { detalle: string; miniatura: string };

/** Datos del producto que solo usa la tienda en línea. */
export type CamposTienda = {
  visibleEnTienda?: boolean;
  destacado?: boolean;
  descripcion?: string;
  etiqueta?: '' | 'Nuevo' | 'Oferta' | 'Más vendido';
  /** Se muestra tachado; null = sin oferta. */
  precioAnterior?: number | null;
  imagenes?: ImagenProducto[];
  unidadVenta?: 'pieza' | 'kg' | 'm';
  pasoVenta?: number;
  opciones?: GrupoOpciones[];
  requiereReceta?: boolean;
  permitirBajoPedido?: boolean;
};

/** Unidad de un producto a granel: kg, o metros si así se configuró. */
export const unidadGranel = (p: { unidadVenta?: string }) => (p.unidadVenta === 'm' ? 'm' : 'kg');

export type Producto = {
  id: number;
  nombre: string;
  codigo?: string;
  categoria: string;
  precio: number;
  costo?: number;
  stock: number;
  stockMinimo?: number;
  estado?: string;
  /** Si true, el producto se vende por peso (kg). Precio = precio por kg, stock = stock en kg */
  esGranel?: boolean;
  proveedorId?: number;
} & CamposTienda;

export const getProductos = (proveedorId?: number) =>
  get(proveedorId != null ? `/productos?proveedorId=${proveedorId}` : '/productos', 'Error al cargar productos');

export const getCategorias = () => get('/categorias', 'Error al cargar categorías');

export const postCategoria = (nombre: string) => send('POST', '/categorias', { nombre: nombre.trim() }, 'Error al crear categoría');

export const deleteCategoria = (nombre: string) => send('DELETE', `/categorias/${encodeURIComponent(nombre)}`, undefined, 'Error al eliminar categoría');

export type EstadoPedido = 'por_pagar' | 'pagado' | 'entregado' | 'cancelado';

export type EstadoTienda = 'recibido' | 'confirmado' | 'en_preparacion' | 'en_camino' | 'listo_para_recoger' | 'entregado' | 'cancelado';

export type ArchivoPedido = { tipo: string; fecha: string; estado: 'pendiente' | 'validado' | 'rechazado'; motivo?: string };

export type DatosPedidoTienda = {
  estado: EstadoTienda;
  token: string;
  telefono: string;
  entrega: 'domicilio' | 'recoger';
  direccion?: string;
  notas?: string;
  metodoPago: 'transferencia' | 'efectivo';
  subtotal: number;
  envio: number;
  comprobante?: ArchivoPedido;
  requiereReceta?: boolean;
  receta?: ArchivoPedido;
  historial: { estado: EstadoTienda; fecha: string; usuario?: string }[];
};

export type ItemPedido = {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  costo?: number;
  unidad?: 'pieza' | 'kg' | 'm';
  bajoPedido?: boolean;
  requiereReceta?: boolean;
};

/** Pedido tomado en Ventas que se paga en caja y después se entrega. */
export type Pedido = {
  id: number;
  fecha: string;
  items: ItemPedido[];
  total: number;
  cliente?: string;
  clienteId?: number | null;
  /** Sin valor en los pedidos tomados en Ventas. */
  origen?: 'tienda';
  tienda?: DatosPedidoTienda;
  estado: EstadoPedido;
  usuario?: string;
  usuarioNombre?: string;
  cajeroNombre?: string;
  fechaPago?: string;
  ventaId?: number;
  entregadoPorNombre?: string;
  fechaEntrega?: string;
  fechaCancelacion?: string;
  canceladoPor?: string;
};

export const getPedidos = (estados: EstadoPedido[], limite = 200) =>
  get<Pedido[]>(`/pedidos?estado=${estados.join(',')}&limite=${limite}`, 'Error al cargar pedidos');

// Pedidos de la tienda en línea
export const getPedidosTienda = () => get<Pedido[]>('/pedidos?origen=tienda&limite=300', 'Error al cargar los pedidos en línea');
export const getPedidosNuevos = () => get<{ nuevos: number; ultimoId: number }>('/pedidos/tienda/nuevos');
export const cambiarEstadoTienda = (id: number, estado: EstadoTienda) => send<Pedido>('POST', `/pedidos/${id}/tienda/estado`, { estado }, 'Error al cambiar el estado');
export const validarComprobante = (id: number) => send<Pedido>('POST', `/pedidos/${id}/tienda/validar`, undefined, 'Error al validar el pago');
export const rechazarComprobante = (id: number, motivo: string) => send<Pedido>('POST', `/pedidos/${id}/tienda/rechazar`, { motivo }, 'Error al rechazar el comprobante');
/** Enlace temporal (10 minutos) al comprobante o la receta. */
export const enlaceArchivoPedido = async (id: number, cual: 'comprobante' | 'receta') => {
  const a = await get<{ ruta: string; tipo: string }>(`/pedidos/${id}/tienda/archivo/${cual}`, 'Error al abrir el archivo');
  return { url: `${BASE}${a.ruta}`, tipo: a.tipo };
};

export const postPedido = (body: { items: { id: number; nombre: string; precio: number; cantidad: number }[]; cliente?: string; clienteId?: number }) =>
  send<Pedido & { saldoCliente?: number | null }>('POST', '/pedidos', body, 'Error al crear el pedido');

export const pagarPedido = (id: number, body: { pagado?: number; clienteId?: number | null }) =>
  send<{ pedido: Pedido; venta: Venta; cambio: number }>('POST', `/pedidos/${id}/pagar`, body, 'Error al cobrar el pedido');

export const entregarPedido = (id: number) => send<Pedido>('POST', `/pedidos/${id}/entregar`, undefined, 'Error al entregar el pedido');

export const cancelarPedido = (id: number) => send<Pedido>('POST', `/pedidos/${id}/cancelar`, undefined, 'Error al cancelar el pedido');

/** Configuración del ticket: ancho de papel y logo (data URL PNG) para 58 y 80 mm. */
export type ConfigTicket = { anchoPapel: 58 | 80; mostrarLogo: boolean; ticketLogo58: string; ticketLogo80: string };

export const getConfigTicket = () => get<ConfigTicket>('/config-ticket', 'Error al cargar la configuración del ticket');

export const putConfigTicket = (body: Partial<ConfigTicket>) => send<ConfigTicket>('PUT', '/config-ticket', body, 'Error al guardar la configuración del ticket');

/** Carro o recipiente cuyo peso (tara) se descuenta al pesar productos a granel. */
export type Carro = { id: string; nombre: string; pesoKg: number };

export const getCarros = () => get<Carro[]>('/carros', 'Error al cargar carros');

export const postCarro = (nombre: string, pesoKg: number) => send<Carro[]>('POST', '/carros', { nombre: nombre.trim(), pesoKg }, 'Error al guardar el carro');

export const deleteCarro = (id: string) => send<Carro[]>('DELETE', `/carros/${encodeURIComponent(id)}`, undefined, 'Error al eliminar el carro');

export const getProductoPorCodigo = (codigo: string) => get(`/productos/codigo/${encodeURIComponent(codigo)}`, 'Producto no encontrado');

export const postProducto = (body: { nombre: string; codigo?: string; categoria: string; precio: number; costo?: number; stock?: number; stockMinimo?: number; estado?: string; esGranel?: boolean; proveedorId?: number } & CamposTienda) =>
  send('POST', '/productos', body, 'Error al crear producto');

export const putProducto = (id: number, body: { nombre?: string; codigo?: string; categoria?: string; precio?: number; costo?: number; stock?: number; stockMinimo?: number; estado?: string; esGranel?: boolean; proveedorId?: number | null } & CamposTienda) =>
  send('PUT', `/productos/${id}`, body, 'Error al actualizar producto');

export const subirImagenProducto = (imagen: Blob) => send<{ id: string }>('POST', '/productos/imagenes', imagen, 'Error al subir la imagen');

/** Imagen pública de la tienda (productos y logo). */
export const urlImagenTienda = (id: string) => `${BASE}/public/images/${getUsuarioSesion()?.negocio?.id ?? 0}/${id}`;

/** Suma lo comprado al stock actual y, opcionalmente, actualiza el precio de compra (costo). */
export const surtirProducto = (id: number, cantidad: number, costo?: number) =>
  send<Producto>('POST', `/productos/${id}/surtir`, { cantidad, ...(costo != null ? { costo } : {}) }, 'Error al surtir el producto');

export const deleteProducto = (id: number) => send<void>('DELETE', `/productos/${id}`, undefined, 'Error al eliminar producto');

// ---------------------------------------------------------------------------
// Ventas, abonos y devoluciones
// ---------------------------------------------------------------------------

export type MovimientoVenta = { fecha: string; monto: number; motivo?: string };

export type Venta = {
  id: number;
  fecha: string;
  items: { id: number; nombre: string; precio: number; cantidad: number; costo?: number }[];
  total: number;
  pagado?: number;
  pendiente?: number;
  cliente?: string;
  clienteId?: number;
  estado?: 'pagado' | 'pendiente' | 'cancelada' | string;
  abonos?: MovimientoVenta[];
  reembolsos?: MovimientoVenta[];
  fechaCancelacion?: string;
  usuario?: string;
  usuarioNombre?: string;
  /** Costo de envío incluido en el total (ventas de la tienda en línea). */
  envio?: number;
  origen?: string;
};

export const getVentas = (): Promise<Venta[]> => get('/ventas', 'Error al cargar ventas');

export const postVenta = (body: { items: { id: number; nombre: string; precio: number; cantidad: number; costo?: number }[]; total: number; cliente?: string; clienteId?: number; pagado?: number }) =>
  send<Venta & { cambio: number }>('POST', '/ventas', body, 'Error al registrar venta');

export type VentaItemEdit = { id: number; nombre: string; precio: number; cantidad: number; costo?: number };

export const putVenta = (ventaId: number, body: { items: VentaItemEdit[] }) =>
  send<Venta & { reembolso: number }>('PUT', `/ventas/${ventaId}`, body, 'Error al actualizar venta');

export const cancelarVenta = (ventaId: number) => send<Venta>('POST', `/ventas/${ventaId}/cancelar`, undefined, 'Error al cancelar la venta');

export const abonarVenta = (ventaId: number, monto: number) => send<Venta>('PUT', `/ventas/${ventaId}/abonar`, { monto }, 'Error al registrar abono');

export type DevolucionItem = { productoId: number; nombre: string; cantidad: number; precio: number; costo?: number; tipo: 'revendible' | 'perdida' };
export type Devolucion = { id: number; fecha: string; ventaId: number; items: DevolucionItem[]; reembolso?: number; ajusteCosto?: number };
export type PerdidaItem = { id: number; fecha: string; ventaId: number; productoId: number; nombre: string; cantidad: number; precio: number; valorPerdida: number; costo?: number; costoPerdida?: number };

export const getDevoluciones = (): Promise<Devolucion[]> => get('/devoluciones', 'Error al cargar devoluciones');

export const getPerdidas = (): Promise<PerdidaItem[]> => get('/devoluciones/perdidas', 'Error al cargar pérdidas');

export const postDevolucion = (body: { ventaId?: number | null; items: { id: number; nombre: string; cantidad: number; precio: number; tipo: 'revendible' | 'perdida' }[] }) =>
  send<Devolucion>('POST', '/devoluciones', body, 'Error al registrar devolución');

// ---------------------------------------------------------------------------
// Clientes
// ---------------------------------------------------------------------------

export type Cliente = {
  id: number;
  nombre: string;
  telefono?: string;
  email?: string;
  direccion?: string;
};

export const getClientes = () => get('/clientes', 'Error al cargar clientes');

export const postCliente = (body: { nombre: string; telefono?: string; email?: string; direccion?: string }) => send('POST', '/clientes', body, 'Error al crear cliente');

export const putCliente = (id: number, body: { nombre?: string; telefono?: string; email?: string; direccion?: string }) =>
  send('PUT', `/clientes/${id}`, body, 'Error al actualizar cliente');

export const deleteCliente = (id: number) => send<void>('DELETE', `/clientes/${id}`, undefined, 'Error al eliminar cliente');

// ---------------------------------------------------------------------------
// Proveedores y cuentas con proveedores
// ---------------------------------------------------------------------------

export type Proveedor = {
  id: number;
  nombre: string;
  telefono?: string;
  email?: string;
  direccion?: string;
};

export const getProveedores = () => get('/proveedores', 'Error al cargar proveedores');

export const postProveedor = (body: { nombre: string; telefono?: string; email?: string; direccion?: string }) => send('POST', '/proveedores', body, 'Error al crear proveedor');

export const putProveedor = (id: number, body: { nombre?: string; telefono?: string; email?: string; direccion?: string }) =>
  send('PUT', `/proveedores/${id}`, body, 'Error al actualizar proveedor');

export const deleteProveedor = (id: number) => send<void>('DELETE', `/proveedores/${id}`, undefined, 'Error al eliminar proveedor');

export type CuentaProveedorResumen = {
  proveedorId: number;
  proveedorNombre: string;
  totalDeuda: number;
  totalPagos: number;
  saldoPendiente: number;
};

export type MovimientoCuentaProveedor = {
  id: number;
  proveedorId: number;
  proveedorNombre: string;
  tipo: 'deuda' | 'pago';
  fecha: string;
  descripcion: string;
  monto: number;
};

export const getCuentasProveedoresResumen = (): Promise<CuentaProveedorResumen[]> => get('/cuentas-proveedores', 'Error al cargar cuentas de proveedores');

export const getMovimientosProveedor = (proveedorId: number): Promise<MovimientoCuentaProveedor[]> =>
  get(`/cuentas-proveedores/${proveedorId}`, 'Error al cargar movimientos del proveedor');

export const postMovimientoProveedor = (body: { proveedorId: number; tipo: 'deuda' | 'pago'; monto: number; descripcion?: string; fecha?: string }): Promise<MovimientoCuentaProveedor> =>
  send('POST', '/cuentas-proveedores', body, 'Error al registrar movimiento con proveedor');

export const deleteMovimientoProveedor = (id: number) => send<void>('DELETE', `/cuentas-proveedores/movimiento/${id}`, undefined, 'Error al eliminar movimiento');

// ---------------------------------------------------------------------------
// Lienzo Charro: ingresos (renta caballos) y gastos (mantención)
// ---------------------------------------------------------------------------

export type MovimientoLienzo = {
  id: number;
  fecha: string;
  tipo: 'ingreso' | 'gasto';
  descripcion: string;
  monto: number;
};

export const getMovimientosLienzo = (): Promise<MovimientoLienzo[]> => get('/lienzo-charro', 'Error al cargar movimientos Lienzo Charro');

export const postMovimientoLienzo = (body: { fecha?: string; tipo: 'ingreso' | 'gasto'; descripcion?: string; monto: number }): Promise<MovimientoLienzo> =>
  send('POST', '/lienzo-charro', body, 'Error al registrar movimiento');

export const deleteMovimientoLienzo = (id: number): Promise<void> => send('DELETE', `/lienzo-charro/${id}`, undefined, 'Error al eliminar movimiento');

// ---------------------------------------------------------------------------
// Gastos Administrativos
// ---------------------------------------------------------------------------

export type GastoAdmin = {
  id: number;
  fecha: string;
  descripcion: string;
  categoria: string;
  monto: number;
  /** Generado automáticamente desde una nómina o desde Lienzo Charro (no se edita aquí). */
  nominaId?: number;
  lienzoId?: number;
};

export const CATEGORIAS_GASTOS = [
  'Salud',
  'Automotriz',
  'Escuelas',
  'Diversos',
  'Sueldos',
  'Viáticos',
  'Entretenimiento',
  'Servicios básicos de casa',
  'Compras familiares',
  'seguros, Hacienda (SAT)',
  'Lienzo Charro',
  'Gastos de la empresa',
] as const;

export const getGastosAdmin = () => get('/gastos-admin', 'Error al cargar gastos');

export const postGastoAdmin = (body: { fecha?: string; descripcion: string; categoria: string; monto: number }) => send('POST', '/gastos-admin', body, 'Error al registrar gasto');

export const putGastoAdmin = (id: number, body: { fecha?: string; descripcion?: string; categoria?: string; monto?: number }) =>
  send('PUT', `/gastos-admin/${id}`, body, 'Error al actualizar gasto');

export const deleteGastoAdmin = (id: number) => send<void>('DELETE', `/gastos-admin/${id}`, undefined, 'Error al eliminar gasto');

// ---------------------------------------------------------------------------
// Metas de ahorro (Deudas / objetivos de ahorro)
// ---------------------------------------------------------------------------

export type MetaAhorro = {
  id: number;
  nombre: string;
  meta: number;
  fechaLimite: string;
  estado: string;
};

export const getMetasAhorro = () => get('/deudas', 'Error al cargar metas de ahorro');

export const postMetaAhorro = (body: { nombre: string; meta: number; fechaLimite: string }) => send('POST', '/deudas', body, 'Error al crear meta de ahorro');

export const putMetaAhorro = (id: number, body: { nombre?: string; meta?: number; fechaLimite?: string; estado?: string }) =>
  send('PUT', `/deudas/${id}`, body, 'Error al actualizar meta de ahorro');

export const deleteMetaAhorro = (id: number) => send<void>('DELETE', `/deudas/${id}`, undefined, 'Error al eliminar meta de ahorro');

export type RegistroAhorroDia = { fecha: string; monto: number };

export const getRegistrosAhorro = (metaId: number): Promise<RegistroAhorroDia[]> => get(`/deudas/${metaId}/registros`, 'Error al cargar registros');

export const putRegistroDia = (metaId: number, fecha: string, monto: number): Promise<RegistroAhorroDia> =>
  send('PUT', `/deudas/${metaId}/dias`, { fecha: fecha.slice(0, 10), monto }, 'Error al guardar día');

// ---------------------------------------------------------------------------
// Empleados, nóminas y adelantos
// ---------------------------------------------------------------------------

export type Empleado = {
  id: number;
  nombre: string;
  sueldo: number;
  puesto?: string;
};

export type Nomina = {
  id: number;
  fecha: string;
  items: { empleadoId: number; nombre: string; monto: number; diasTrabajados?: number; semana?: string; adelantoDescontado?: number }[];
  total: number;
};

export const getEmpleados = () => get('/empleados', 'Error al cargar empleados');

export const postEmpleado = (body: { nombre: string; sueldo: number; puesto?: string }) => send('POST', '/empleados', body, 'Error al crear empleado');

export const putEmpleado = (id: number, body: { nombre?: string; sueldo?: number; puesto?: string }) => send('PUT', `/empleados/${id}`, body, 'Error al actualizar empleado');

export const deleteEmpleado = (id: number) => send<void>('DELETE', `/empleados/${id}`, undefined, 'Error al eliminar empleado');

export const getNominas = () => get('/nominas', 'Error al cargar nóminas');

export const deleteNomina = (id: number) => send<{ ok: true; aviso?: string }>('DELETE', `/nominas/${id}`, undefined, 'Error al eliminar nómina');

// Adelantos de sueldo (se descuentan en las siguientes nóminas)
export type Adelanto = {
  id: number;
  empleadoId: number;
  nombre: string;
  montoTotal: number;
  semanas: number;
  montoPorSemana: number;
  saldoPendiente: number;
  fecha: string;
  estado: 'activo' | 'liquidado' | 'cancelado';
};

export const getAdelantos = (estado?: 'activo' | 'liquidado') => get(estado ? `/adelantos?estado=${estado}` : '/adelantos', 'Error al cargar adelantos');

export const postAdelanto = (body: { empleadoId: number; montoTotal: number; semanas: number }) => send('POST', '/adelantos', body, 'Error al registrar adelanto');

export const deleteAdelanto = (id: number) => send<{ ok: true; eliminado: boolean }>('DELETE', `/adelantos/${id}`, undefined, 'Error al cancelar adelanto');

export const postNomina = (body: { items: { empleadoId: number; nombre: string; monto: number; diasTrabajados?: number; semana?: string }[]; total?: number; fecha?: string }) =>
  send('POST', '/nominas', body, 'Error al procesar nómina');

// ---------------------------------------------------------------------------
// Usuarios del sistema (configuración)
// ---------------------------------------------------------------------------

export type Usuario = {
  id: number;
  email: string;
  nombre: string;
  telefono?: string;
  permisos: PermisosPOS;
};

export const getUsuarios = () => get('/usuarios', 'Error al cargar usuarios');

export const postUsuario = (body: { email: string; password: string; nombre: string; telefono?: string; permisos?: PermisosPOS }) =>
  send('POST', '/usuarios', body, 'Error al crear usuario');

export const putUsuario = (id: number, body: { email?: string; password?: string; nombre?: string; telefono?: string; permisos?: PermisosPOS }) =>
  send('PUT', `/usuarios/${id}`, body, 'Error al actualizar usuario');

export const deleteUsuario = (id: number) => send<void>('DELETE', `/usuarios/${id}`, undefined, 'Error al eliminar usuario');

// ---------------------------------------------------------------------------
// Tienda en línea (configuración)
// ---------------------------------------------------------------------------

export type ConfigTienda = {
  enabled: boolean;
  mode: 'pos' | 'catalogo';
  layout: 'cuadricula' | 'editorial' | 'lista';
  theme: 'claro' | 'oscuro';
  accent: string;
  showPrices: boolean;
  showStock: boolean;
  marca: { nombre: string; logo: string; lema: string; ciudad: string };
  portada: { overline: string; titulo: string; subtitulo: string; productoId: number | null };
  anuncio: string;
  contacto: { whatsapp: string; correo: string; direccion: string; horario: string; instagram: string; facebook: string; correoAvisos: string };
  entrega: { domicilio: boolean; costo: number; gratisDesde: number; recoger: boolean };
  pago: { transferencia: boolean; banco: string; clabe: string; titular: string; efectivo: boolean };
  seo: { titulo: string; descripcion: string };
};

export type EstadoConfigTienda = {
  borrador: ConfigTienda;
  publicada: { enabled: boolean; fecha: string } | null;
  pendientes: boolean;
  negocioId: number;
  /** Dirección pública; la asigna y la cambia ReaperSys. */
  slug: string;
  url: string;
};

export const getTienda = () => get<EstadoConfigTienda>('/tienda', 'Error al cargar la tienda en línea');
export const putTienda = (c: ConfigTienda) => send<EstadoConfigTienda>('PUT', '/tienda', c, 'Error al guardar los cambios');
export const publicarTienda = (c: ConfigTienda) => send<EstadoConfigTienda>('POST', '/tienda/publicar', c, 'Error al publicar');
export const getTokenVistaPrevia = () => send<{ token: string }>('POST', '/tienda/vista-previa', undefined, 'Error al abrir la vista previa');
export const subirLogoTienda = (imagen: Blob) => send<{ id: string }>('POST', '/tienda/logo', imagen, 'Error al subir el logo');
