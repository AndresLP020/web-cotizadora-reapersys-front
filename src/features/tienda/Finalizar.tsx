'use client';

import { useEffect, useRef, useState } from 'react';
import { crearPedido, ErrorTienda, subirArchivo, type Origen } from './api';
import { TRAZOS, Trazo } from './Arte';
import type { Carrito } from './carrito';
import { dinero, redondear, textoCantidad } from './formato';
import { SubirArchivo, type ArchivoListo } from './SubirArchivo';
import type { SeguimientoPedido, Tienda } from './tipos';

/** `aviso`: el pedido se creó, pero algún archivo no llegó y se puede volver a enviar desde el seguimiento. */
export type PedidoHecho = { folio: string; token: string; seguimiento: SeguimientoPedido; aviso?: string };
type Props = { origen: Origen; tienda: Tienda; carrito: Carrito; onVolver: () => void; onHecho: (p: PedidoHecho) => void };

/** crypto.randomUUID solo existe en páginas https; getRandomValues, en todas. */
const nuevaClave = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

export function Finalizar({ origen, tienda, carrito, onVolver, onHecho }: Props) {
  const entregas = tienda.entrega ?? { domicilio: false, costo: 0, gratisDesde: 0, recoger: true };
  const pagos = tienda.pago ?? { transferencia: false, efectivo: true };
  const [entrega, setEntrega] = useState<'domicilio' | 'recoger'>(entregas.domicilio ? 'domicilio' : 'recoger');
  const [metodoPago, setMetodoPago] = useState<'transferencia' | 'efectivo'>(pagos.transferencia ? 'transferencia' : 'efectivo');
  const [datos, setDatos] = useState({ nombre: '', telefono: '', direccion: '', notas: '' });
  const [comprobante, setComprobante] = useState<ArchivoListo | null>(null);
  const [receta, setReceta] = useState<ArchivoListo | null>(null);
  const [copiada, setCopiada] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  // La misma clave en cada reintento: si la respuesta se perdió, el servidor devuelve el pedido ya creado.
  const clave = useRef('');
  const titulo = useRef<HTMLHeadingElement>(null);

  const { actualizar } = carrito;
  const actualizado = useRef(false);
  useEffect(() => {
    if (actualizado.current) return;
    actualizado.current = true;
    titulo.current?.focus();
    void actualizar().then((quitados) => {
      if (quitados.length) setError(`Quitamos de tu carrito lo que ya no está disponible: ${quitados.join(', ')}.`);
    });
  }, [actualizar]);

  const { lineas, subtotal } = carrito;
  const costoEnvio = entregas.gratisDesde > 0 && subtotal >= entregas.gratisDesde ? 0 : entregas.costo;
  const envio = entrega === 'domicilio' ? costoEnvio : 0;
  const total = redondear(subtotal + envio, 2);
  const pideReceta = lineas.some((l) => l.producto.requiereReceta);
  const falta =
    lineas.length === 0 ? 'Tu carrito está vacío.'
    : metodoPago === 'transferencia' && !comprobante ? 'Sube tu comprobante para confirmar.'
    : pideReceta && !receta ? 'Sube la foto de tu receta para confirmar.'
    : '';

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(tienda.pago?.clabe ?? '');
      setCopiada(true);
      setTimeout(() => setCopiada(false), 2500);
    } catch {}
  };

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (falta || enviando) return;
    setEnviando(true);
    setError('');
    const seguimiento: SeguimientoPedido = {
      folio: 'T-0', fecha: new Date().toISOString(), estado: 'recibido', paso: 1, entrega, metodoPago, pagado: false, subtotal, envio, total,
      items: lineas.map((l) => ({ nombre: [l.producto.nombre, ...Object.values(l.elegidas)].join(' · '), cantidad: l.cantidad, unidad: l.producto.unidad, importe: l.importe })),
      comprobante: metodoPago === 'transferencia' ? 'pendiente' : null, comprobanteMotivo: null, receta: pideReceta ? 'pendiente' : null,
    };
    if (origen.preview) return onHecho({ folio: 'T-0', token: '', seguimiento });
    clave.current ||= nuevaClave();
    try {
      const pedido = await crearPedido(origen, {
        clave: clave.current, ...datos, entrega, metodoPago, totalVisto: total,
        items: lineas.map((l) => ({ id: l.producto.id, cantidad: l.cantidad, opciones: Object.entries(l.elegidas).map(([grupo, opcion]) => ({ grupo, opcion })) })),
      });
      seguimiento.folio = pedido.folio;
      let aviso: string | undefined;
      const enviar = async (cual: 'receipt' | 'prescription', a: ArchivoListo) => {
        try {
          await subirArchivo(origen, pedido.folio, pedido.token, cual, a.contenido);
        } catch {
          seguimiento[cual === 'receipt' ? 'comprobante' : 'receta'] = 'falta';
          aviso = 'Tu pedido quedó registrado, pero no pudimos recibir uno de tus archivos. Vuelve a enviarlo aquí abajo.';
        }
      };
      if (metodoPago === 'transferencia' && comprobante) await enviar('receipt', comprobante);
      if (pideReceta && receta) await enviar('prescription', receta);
      onHecho({ folio: pedido.folio, token: pedido.token, seguimiento, aviso });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos registrar tu pedido. Inténtalo de nuevo.');
      setEnviando(false);
      if (err instanceof ErrorTienda && err.status === 409) void actualizar();
    }
  };

  const opcion = <T extends string>(grupo: string, valor: T, actual: T, elegir: (v: T) => void, nombre: string, nota: string) => (
    <label>
      <input type="radio" name={grupo} checked={actual === valor} onChange={() => elegir(valor)} />
      <span className="block font-semibold">{nombre}</span>
      <span className="t-tenue mt-0.5 block text-[13px]">{nota}</span>
    </label>
  );
  const campo = (k: keyof typeof datos, etiqueta: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="t-campo">
      {etiqueta}
      <input value={datos[k]} onChange={(e) => setDatos((d) => ({ ...d, [k]: e.target.value }))} {...extra} />
    </label>
  );

  return (
    <main className="t-ancho pb-12 pt-6" style={{ maxWidth: 1100 }}>
      <button type="button" onClick={onVolver} className="t-tenue flex h-11 items-center gap-1.5 text-sm font-medium"><Trazo d={TRAZOS.atras} /> Seguir comprando</button>
      <h1 ref={titulo} tabIndex={-1} className="mt-2 text-[44px] leading-none outline-none">Finalizar pedido</h1>
      <form onSubmit={confirmar} className="mt-[22px] flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-col gap-4" style={{ flex: '999 1 440px', maxWidth: '100%' }}>
          <section className="t-tarjeta-form">
            <h2 className="t-paso">1 · Entrega</h2>
            <div className="t-eleccion" role="radiogroup" aria-label="Forma de entrega">
              {entregas.domicilio && opcion('entrega', 'domicilio', entrega, setEntrega, 'A domicilio', costoEnvio ? `Envío ${dinero(costoEnvio)}` : 'Envío sin costo')}
              {entregas.recoger && opcion('entrega', 'recoger', entrega, setEntrega, 'Recoger en tienda', 'Sin costo')}
            </div>
            <div className="t-campos">
              {campo('nombre', 'Nombre', { required: true, minLength: 2, maxLength: 100, autoComplete: 'name', placeholder: '¿A nombre de quién?' })}
              {campo('telefono', 'WhatsApp', { required: true, type: 'tel', autoComplete: 'tel', inputMode: 'tel', maxLength: 20, placeholder: '55 1234 5678' })}
            </div>
            <div className="mt-3 grid gap-3">
              {entrega === 'domicilio' && campo('direccion', 'Dirección de entrega', { required: true, minLength: 8, maxLength: 300, autoComplete: 'street-address', placeholder: 'Calle, número, colonia y referencias' })}
              {campo('notas', 'Notas (opcional)', { maxLength: 300, placeholder: 'Algo que debamos saber' })}
            </div>
            {entrega === 'recoger' && (
              <p className="mt-3 rounded-xl p-3.5 text-sm" style={{ background: 'var(--t-suave)' }}>
                {tienda.contacto.direccion && <span className="mb-1 block font-semibold">{tienda.contacto.direccion}</span>}
                Te avisamos por WhatsApp cuando tu pedido esté listo para recoger.
              </p>
            )}
          </section>
          <section className="t-tarjeta-form">
            <h2 className="t-paso">2 · Pago</h2>
            <div className="t-eleccion" role="radiogroup" aria-label="Forma de pago">
              {pagos.transferencia && opcion('pago', 'transferencia', metodoPago, setMetodoPago, 'Transferencia', 'Sube tu comprobante')}
              {pagos.efectivo && opcion('pago', 'efectivo', metodoPago, setMetodoPago, 'Efectivo', entrega === 'domicilio' ? 'Pagas al recibir' : 'Pagas al recoger')}
            </div>
            {metodoPago === 'transferencia' && (
              <div className="mt-3.5 rounded-[14px] p-[18px]" style={{ background: 'var(--t-suave)' }}>
                <dl className="t-tenue mb-4 grid gap-3 text-xs tracking-[0.06em] [&_dd]:mt-1 [&_dd]:text-[15px] [&_dd]:font-semibold [&_dd]:tracking-normal [&_dd]:text-(--t-tinta)" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                  <div><dt>BANCO</dt><dd>{pagos.banco}</dd></div>
                  <div>
                    <dt>CLABE</dt>
                    <dd>
                    {pagos.clabe}
                    <button type="button" onClick={copiar} className="mt-1 block h-8 text-[13px] font-semibold tracking-normal underline" style={{ color: 'var(--t-tinta)' }}><span aria-live="polite">{copiada ? 'Copiada' : 'Copiar CLABE'}</span></button>
                    </dd>
                  </div>
                  <div><dt>TITULAR</dt><dd>{pagos.titular}</dd></div>
                </dl>
                <p className="mb-3 text-sm">Transfiere <strong>{dinero(total)}</strong> y sube tu comprobante.</p>
                <SubirArchivo texto="Subir comprobante (foto o PDF)" archivo={comprobante} onArchivo={setComprobante} />
              </div>
            )}
            {pideReceta && (
              <div className="mt-3.5 rounded-[14px] border p-4" style={{ borderColor: 'var(--t-receta)' }}>
                <p className="mb-2.5 text-sm font-semibold">Tu pedido incluye medicamento con receta</p>
                <SubirArchivo texto="Subir foto de la receta" archivo={receta} onArchivo={setReceta} />
              </div>
            )}
          </section>
        </div>
        <aside className="t-tarjeta-form top-24 lg:sticky" style={{ flex: '1 1 300px' }}>
          <h2 className="text-[26px]">Tu pedido</h2>
          <div className="mt-2.5">
            {lineas.map((l) => (
              <div key={l.clave} className="flex justify-between gap-2.5 border-b py-2.5 text-sm" style={{ borderColor: 'var(--t-linea)' }}>
                <span>
                  {textoCantidad(l.producto.unidad, l.cantidad)} × {l.producto.nombre}
                  <span className="t-tenue block text-xs">{Object.values(l.elegidas).join(' · ')}</span>
                </span>
                <span className="whitespace-nowrap font-semibold">{dinero(l.importe)}</span>
              </div>
            ))}
          </div>
          <div className="t-tenue mt-3.5 flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{dinero(subtotal)}</span></div>
            <div className="flex justify-between"><span>Envío</span><span>{envio ? dinero(envio) : 'Sin costo'}</span></div>
            <div className="mt-2 flex justify-between text-xl font-semibold" style={{ color: 'var(--t-tinta)' }}><span>Total</span><span>{dinero(total)}</span></div>
          </div>
          {error && <p role="alert" className="t-error mt-4">{error}</p>}
          <button type="submit" disabled={Boolean(falta) || enviando} className={`t-boton t-grande mt-[18px] ${falta ? 't-inactivo' : 't-lleno'}`}>{enviando ? 'Enviando…' : 'Confirmar pedido'}</button>
          {falta && <p className="t-tenue mt-2 text-center text-[13px]">{falta}</p>}
        </aside>
      </form>
    </main>
  );
}
