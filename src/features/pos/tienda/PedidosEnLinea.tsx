'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cambiarEstadoTienda,
  cancelarPedido,
  enlaceArchivoPedido,
  getPedidosTienda,
  nombreNegocio,
  rechazarComprobante,
  validarComprobante,
  type EstadoTienda,
  type Pedido,
} from '@/features/pos/lib/api';
import { formatearMoneda, mensajeError } from '@/features/pos/lib/utils';
import { imprimirTicket } from '@/features/pos/lib/ticketPrint';
import { useAdminMode } from '@/features/pos/contexts/AdminModeContext';
import { activarSonido, sonidoActivado } from './avisos';

const REFRESCO_MS = 8000;

const ESTADOS: Record<EstadoTienda, { titulo: string; color: string }> = {
  recibido: { titulo: 'Recibido', color: 'bg-orange-500/20 text-orange-300' },
  confirmado: { titulo: 'Confirmado', color: 'bg-cyan-500/20 text-cyan-300' },
  en_preparacion: { titulo: 'En preparación', color: 'bg-violet-500/20 text-violet-300' },
  en_camino: { titulo: 'En camino', color: 'bg-sky-500/20 text-sky-300' },
  listo_para_recoger: { titulo: 'Listo para recoger', color: 'bg-sky-500/20 text-sky-300' },
  entregado: { titulo: 'Entregado', color: 'bg-emerald-500/20 text-emerald-300' },
  cancelado: { titulo: 'Cancelado', color: 'bg-slate-600/50 text-slate-300' },
};

type Filtro = 'abiertos' | EstadoTienda;
const FILTROS: [Filtro, string][] = [
  ['abiertos', 'Abiertos'],
  ['recibido', 'Recibidos'],
  ['confirmado', 'Confirmados'],
  ['en_preparacion', 'En preparación'],
  ['en_camino', 'En camino'],
  ['listo_para_recoger', 'Para recoger'],
  ['entregado', 'Entregados'],
  ['cancelado', 'Cancelados'],
];

const folio = (p: Pedido) => `T-${p.id}`;
const fecha = (iso?: string) => (iso ? new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }) : '');
const cantidad = (it: Pedido['items'][number]) => (it.unidad && it.unidad !== 'pieza' ? `${it.cantidad} ${it.unidad}` : String(it.cantidad));
const pagado = (p: Pedido) => p.estado === 'pagado' || p.estado === 'entregado';
const pendienteDePago = (p: Pedido) => p.estado === 'por_pagar';

/** Siguiente paso del pedido, si se puede dar ya. */
function siguiente(p: Pedido): { estado: EstadoTienda; texto: string } | null {
  const t = p.tienda!;
  if (t.estado === 'recibido' && t.metodoPago === 'efectivo') return { estado: 'confirmado', texto: 'Confirmar pedido' };
  if (t.estado === 'confirmado') return { estado: 'en_preparacion', texto: 'Empezar a preparar' };
  if (t.estado === 'en_preparacion') return t.entrega === 'domicilio' ? { estado: 'en_camino', texto: 'Marcar en camino' } : { estado: 'listo_para_recoger', texto: 'Listo para recoger' };
  if ((t.estado === 'en_camino' || t.estado === 'listo_para_recoger') && pagado(p)) return { estado: 'entregado', texto: 'Marcar entregado' };
  return null;
}

function mensajeWhatsApp(p: Pedido): string {
  const t = p.tienda!;
  const avance: Partial<Record<EstadoTienda, string>> = {
    recibido: t.comprobante?.estado === 'rechazado' ? `no pudimos validar tu comprobante${t.comprobante.motivo ? ` (${t.comprobante.motivo})` : ''}. Súbelo de nuevo en el enlace.` : 'recibimos tu pedido.',
    confirmado: 'tu pedido está confirmado.',
    en_preparacion: 'estamos preparando tu pedido.',
    en_camino: 'tu pedido va en camino.',
    listo_para_recoger: 'tu pedido está listo para recoger.',
    entregado: 'gracias por tu compra.',
    cancelado: 'tu pedido se canceló.',
  };
  return `Hola ${p.cliente ?? ''}, te escribimos de ${nombreNegocio()} sobre tu pedido ${folio(p)}: ${avance[t.estado]}`;
}

type Props = {
  busqueda: string;
  /** Cambia cuando se cobró un pedido en la ventana de cobro: vuelve a cargar. */
  version: number;
  abrir: number | null;
  onCobrar: (p: Pedido) => void;
  onAviso: (texto: string) => void;
};

export function PedidosEnLinea({ busqueda, version, abrir, onCobrar, onAviso }: Props) {
  const { isAdminMode, puede } = useAdminMode();
  const puedeCobrar = puede('cobrarEnCaja');
  const puedeAtender = puede('hacerVentas');
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('abiertos');
  const [abiertoId, setAbiertoId] = useState<number | null>(abrir);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [sonido, setSonido] = useState(sonidoActivado);

  const cargar = useCallback(
    () =>
      getPedidosTienda().then(
        (lista) => {
          setPedidos(lista);
          setError('');
        },
        (err) => setError(mensajeError(err))
      ),
    []
  );
  useEffect(() => {
    void cargar();
    const t = setInterval(cargar, REFRESCO_MS);
    return () => clearInterval(t);
  }, [cargar, version]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().replace(/^(#|t-)/i, '').toLowerCase();
    return (pedidos ?? []).filter((p) => {
      const e = p.tienda!.estado;
      // Al buscar se mira en todos los estados.
      if (q) return String(p.id) === q || (p.cliente ?? '').toLowerCase().includes(q) || p.tienda!.telefono.includes(q);
      return filtro === 'abiertos' ? e !== 'entregado' && e !== 'cancelado' : e === filtro;
    });
  }, [pedidos, filtro, busqueda]);

  const abierto = pedidos?.find((p) => p.id === abiertoId) ?? null;

  const ejecutar = async (accion: () => Promise<Pedido>, aviso: string) => {
    setOcupado(true);
    try {
      await accion();
      onAviso(aviso);
    } catch (err) {
      alert(mensajeError(err));
    } finally {
      await cargar();
      setOcupado(false);
    }
  };

  const verArchivo = async (p: Pedido, cual: 'comprobante' | 'receta') => {
    // La pestaña se abre antes de pedir el enlace: si no, el navegador la bloquea.
    const pestana = window.open('', '_blank');
    try {
      const { url } = await enlaceArchivoPedido(p.id, cual);
      if (pestana) pestana.location.href = url;
    } catch (err) {
      pestana?.close();
      alert(mensajeError(err));
    }
  };

  const rechazar = (p: Pedido) => {
    const motivo = prompt('¿Por qué no es válido el comprobante? El cliente verá este texto y podrá subir otro.');
    if (motivo !== null) void ejecutar(() => rechazarComprobante(p.id, motivo), `Comprobante de ${folio(p)} rechazado.`);
  };

  const cancelar = (p: Pedido) => {
    const texto = pagado(p) ? `¿Cancelar ${folio(p)}? La venta se cancela, se registra la devolución de $${formatearMoneda(p.total)} y los productos regresan al inventario.` : `¿Cancelar ${folio(p)}? Los productos regresan al inventario.`;
    if (confirm(texto)) void ejecutar(() => cancelarPedido(p.id), `Pedido ${folio(p)} cancelado.`);
  };

  const imprimir = (p: Pedido) => {
    const t = p.tienda!;
    imprimirTicket({
      tipo: pagado(p) ? 'venta' : 'pedido',
      ventaId: p.id,
      cliente: p.cliente,
      vendedor: 'Tienda en linea',
      notas: [`Folio: ${folio(p)}`, `WhatsApp: ${t.telefono}`, t.entrega === 'domicilio' ? `Entregar en: ${t.direccion}` : 'Recoge en tienda', `Pago: ${t.metodoPago}`, ...(t.notas ? [`Notas: ${t.notas}`] : [])],
      items: p.items.map((it) => ({ nombre: it.nombre, cantidad: it.cantidad, precio: it.precio, esGranel: Boolean(it.unidad && it.unidad !== 'pieza'), unidad: it.unidad })),
      envio: t.envio,
      total: p.total,
      pagado: pagado(p) ? p.total : 0,
      sinPagare: true,
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto">
          {FILTROS.map(([id, titulo]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filtro === id}
              onClick={() => setFiltro(id)}
              className={`px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap border ${filtro === id ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'}`}
            >
              {titulo}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={sonido}
            onChange={(e) => {
              setSonido(e.target.checked);
              activarSonido(e.target.checked);
            }}
          />
          Sonar al llegar un pedido
        </label>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {!pedidos ? (
        <p className="text-slate-400">Cargando pedidos…</p>
      ) : visibles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-400">No hay pedidos en línea en esta sección.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((p) => {
            const t = p.tienda!;
            return (
              <button key={p.id} type="button" onClick={() => setAbiertoId(p.id)} className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-left hover:border-slate-500">
                <span className="flex items-start justify-between gap-2">
                  <span>
                    <span className="block text-2xl font-black tracking-tight">{folio(p)}</span>
                    <span className="block text-xs text-slate-400">{fecha(p.fecha)}</span>
                    <span className="block text-sm text-pink-300 mt-0.5">{p.cliente}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xl font-bold tabular-nums">${formatearMoneda(p.total)}</span>
                    <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${ESTADOS[t.estado].color}`}>{ESTADOS[t.estado].titulo}</span>
                  </span>
                </span>
                <span className="mt-3 block text-sm text-slate-300">
                  {p.items.length} {p.items.length === 1 ? 'producto' : 'productos'} · {t.entrega === 'domicilio' ? 'A domicilio' : 'Recoge en tienda'} · {t.metodoPago === 'transferencia' ? 'Transferencia' : 'Efectivo'}
                </span>
                {pendienteDePago(p) && t.comprobante?.estado === 'pendiente' && <span className="mt-2 block text-xs font-semibold text-amber-300">Comprobante por revisar</span>}
                {pendienteDePago(p) && t.metodoPago === 'transferencia' && !t.comprobante && <span className="mt-2 block text-xs text-slate-400">Sin comprobante todavía</span>}
                {pagado(p) && <span className="mt-2 block text-xs text-emerald-300">✓ Pagado{p.ventaId ? ` · Venta #${p.ventaId}` : ''}</span>}
              </button>
            );
          })}
        </div>
      )}

      {abierto && (
        <DetallePedido
          pedido={abierto}
          ocupado={ocupado}
          puedeCobrar={puedeCobrar}
          puedeAtender={puedeAtender}
          puedeCancelar={pagado(abierto) ? isAdminMode : puedeCobrar || puedeAtender}
          onCerrar={() => setAbiertoId(null)}
          onArchivo={(cual) => void verArchivo(abierto, cual)}
          onValidar={() => void ejecutar(() => validarComprobante(abierto.id), `Pago de ${folio(abierto)} validado y venta registrada.`)}
          onRechazar={() => rechazar(abierto)}
          onAvanzar={(estado) => void ejecutar(() => cambiarEstadoTienda(abierto.id, estado), `${folio(abierto)}: ${ESTADOS[estado].titulo.toLowerCase()}.`)}
          onCobrar={() => onCobrar(abierto)}
          onCancelar={() => cancelar(abierto)}
          onImprimir={() => imprimir(abierto)}
        />
      )}
    </>
  );
}

type DetalleProps = {
  pedido: Pedido;
  ocupado: boolean;
  puedeCobrar: boolean;
  puedeAtender: boolean;
  puedeCancelar: boolean;
  onCerrar: () => void;
  onArchivo: (cual: 'comprobante' | 'receta') => void;
  onValidar: () => void;
  onRechazar: () => void;
  onAvanzar: (estado: EstadoTienda) => void;
  onCobrar: () => void;
  onCancelar: () => void;
  onImprimir: () => void;
};

const boton = 'px-4 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50';
const secundario = `${boton} bg-slate-700 hover:bg-slate-600`;

function DetallePedido({ pedido: p, ocupado, puedeCobrar, puedeAtender, puedeCancelar, onCerrar, onArchivo, onValidar, onRechazar, onAvanzar, onCobrar, onCancelar, onImprimir }: DetalleProps) {
  const t = p.tienda!;
  const paso = siguiente(p);
  const cancelado = t.estado === 'cancelado';
  const porRevisar = pendienteDePago(p) && t.comprobante?.estado === 'pendiente';
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);

  return (
    // z-40: la ventana de cobro (z-50) se abre encima.
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onCerrar}>
      <div role="dialog" aria-modal="true" aria-label={`Pedido ${folio(p)}`} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-800 p-5 sm:p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">{folio(p)}</h2>
            <p className="text-xs text-slate-400">{fecha(p.fecha)}</p>
            <span className={`inline-block mt-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTADOS[t.estado].color}`}>{ESTADOS[t.estado].titulo}</span>
          </div>
          <button type="button" autoFocus aria-label="Cerrar" onClick={onCerrar} className="h-10 w-10 rounded-lg bg-slate-700 hover:bg-slate-600">✕</button>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2 text-sm [&_dt]:text-xs [&_dt]:text-slate-400">
          <div><dt>Cliente</dt><dd>{p.cliente}</dd></div>
          <div><dt>WhatsApp</dt><dd>+{t.telefono}</dd></div>
          <div className="sm:col-span-2"><dt>Entrega</dt><dd>{t.entrega === 'domicilio' ? `A domicilio: ${t.direccion}` : 'Recoge en tienda'}</dd></div>
          {t.notas && <div className="sm:col-span-2"><dt>Notas</dt><dd className="whitespace-pre-line">{t.notas}</dd></div>}
        </dl>

        <ul className="border-y border-slate-700 py-3 text-sm space-y-1.5">
          {p.items.map((it, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span>
                {cantidad(it)} × {it.nombre}
                {it.bajoPedido && <span className="ml-2 text-xs text-amber-300">Bajo pedido</span>}
                {it.requiereReceta && <span className="ml-2 text-xs text-red-300">Receta</span>}
              </span>
              <span className="tabular-nums text-slate-300">${formatearMoneda(it.precio * it.cantidad)}</span>
            </li>
          ))}
          <li className="flex justify-between pt-2 text-slate-400"><span>Subtotal</span><span>${formatearMoneda(t.subtotal)}</span></li>
          <li className="flex justify-between text-slate-400"><span>Envío</span><span>${formatearMoneda(t.envio)}</span></li>
          <li className="flex justify-between text-lg font-bold"><span>Total</span><span>${formatearMoneda(p.total)}</span></li>
        </ul>

        <div className="space-y-2 text-sm">
          <p>
            <span className="text-slate-400">Pago: </span>
            {t.metodoPago === 'transferencia' ? 'Transferencia' : 'Efectivo'}
            {pagado(p) && <span className="text-emerald-300"> · Pagado{p.cajeroNombre ? `, ${p.cajeroNombre}` : ''}{p.ventaId ? ` · Venta #${p.ventaId}` : ''}</span>}
          </p>
          {t.metodoPago === 'transferencia' && (
            <div className="flex flex-wrap items-center gap-2">
              {t.comprobante ? (
                <>
                  <button type="button" className={secundario} onClick={() => onArchivo('comprobante')}>Ver comprobante</button>
                  {t.comprobante.estado === 'rechazado' && <span className="text-red-300">Rechazado{t.comprobante.motivo ? `: ${t.comprobante.motivo}` : ''}</span>}
                  {porRevisar && puedeCobrar && (
                    <>
                      <button type="button" disabled={ocupado} className={`${boton} bg-emerald-500 hover:bg-emerald-600`} onClick={onValidar}>Validar pago</button>
                      <button type="button" disabled={ocupado} className={`${boton} bg-slate-700 text-red-300 hover:bg-red-500/30`} onClick={onRechazar}>Rechazar</button>
                    </>
                  )}
                  {porRevisar && !puedeCobrar && <span className="text-amber-300">Lo valida quien cobra en caja.</span>}
                </>
              ) : (
                <span className="text-slate-400">El cliente no ha subido su comprobante.</span>
              )}
            </div>
          )}
          {t.requiereReceta && (
            <div className="flex flex-wrap items-center gap-2">
              {t.receta ? <button type="button" className={secundario} onClick={() => onArchivo('receta')}>Ver receta</button> : <span className="text-amber-300">Falta la receta médica.</span>}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {paso && puedeAtender && <button type="button" disabled={ocupado} className={`${boton} bg-cyan-600 hover:bg-cyan-700`} onClick={() => onAvanzar(paso.estado)}>{paso.texto}</button>}
          {pendienteDePago(p) && puedeCobrar && <button type="button" disabled={ocupado} className={`${boton} ${t.metodoPago === 'efectivo' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-700 hover:bg-slate-600'}`} onClick={onCobrar}>{t.metodoPago === 'efectivo' ? 'Cobrar efectivo' : 'Cobrar en caja'}</button>}
          <a className={secundario} href={`https://wa.me/${t.telefono}?text=${encodeURIComponent(mensajeWhatsApp(p))}`} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
          <button type="button" className={secundario} onClick={onImprimir}>Imprimir ticket</button>
          {!cancelado && puedeCancelar && <button type="button" disabled={ocupado} className={`${boton} bg-slate-700 text-red-300 hover:bg-red-500/30`} onClick={onCancelar}>Cancelar pedido</button>}
        </div>
        {!cancelado && pagado(p) && !puedeCancelar && <p className="text-xs text-slate-400">Para cancelar un pedido ya cobrado entra al modo administrador.</p>}

        <details className="text-xs text-slate-400">
          <summary className="cursor-pointer">Historial</summary>
          <ul className="mt-2 space-y-1">{t.historial.map((h, i) => <li key={i}>{fecha(h.fecha)} · {ESTADOS[h.estado].titulo}{h.usuario ? ` · ${h.usuario}` : ''}</li>)}</ul>
        </details>
      </div>
    </div>
  );
}
