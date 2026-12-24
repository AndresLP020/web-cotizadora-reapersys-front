'use client';

import { useEffect, useRef, useState } from 'react';
import { leerSeguimiento, subirArchivo, type Origen } from './api';
import { TRAZOS } from './Arte';
import { dinero, enlaceWhatsApp, textoCantidad } from './formato';
import { SubirArchivo, type ArchivoListo } from './SubirArchivo';
import type { SeguimientoPedido, Tienda } from './tipos';

function nota(s: SeguimientoPedido): string {
  if (s.paso === 0) return 'Este pedido se canceló. Si tienes dudas, escríbenos.';
  if (s.paso === 4) return 'Tu pedido fue entregado. ¡Gracias por tu compra!';
  if (s.estado === 'listo_para_recoger') return s.pagado ? 'Tu pedido está listo. Pasa a recogerlo.' : 'Tu pedido está listo. Pasa a recogerlo; pagas en tienda.';
  if (s.estado === 'en_camino') return s.pagado ? 'Tu pedido va en camino.' : 'Tu pedido va en camino. Ten listo el pago en efectivo.';
  if (s.comprobante === 'falta') return 'Falta tu comprobante de pago para poder confirmar el pedido.';
  if (s.comprobante === 'rechazado') return `No pudimos validar tu comprobante${s.comprobanteMotivo ? `: ${s.comprobanteMotivo}` : ''}. Sube uno nuevo.`;
  if (s.comprobante === 'pendiente') return 'Recibimos tu comprobante. En cuanto validemos el pago comenzamos a preparar tu pedido y te avisamos por WhatsApp.';
  if (s.pagado) return 'Tu pago está confirmado. Estamos preparando tu pedido.';
  return s.entrega === 'domicilio' ? 'Ten listo el pago en efectivo al recibir. Te avisamos por WhatsApp cuando vaya en camino.' : 'Te avisamos por WhatsApp cuando esté listo para recoger. Pagas en tienda.';
}

type Props = { origen: Origen; tienda: Tienda; folio: string; token: string; inicial: SeguimientoPedido; nuevo?: boolean; aviso?: string; onOtro?: () => void };

export function Seguimiento({ origen, tienda, folio, token, inicial, nuevo, aviso, onOtro }: Props) {
  const [s, setS] = useState(inicial);
  const [subiendo, setSubiendo] = useState<string | null>(null);
  const [error, setError] = useState(aviso ?? '');
  const titulo = useRef<HTMLHeadingElement>(null);
  const { slug, preview } = origen;

  useEffect(() => {
    if (nuevo) titulo.current?.focus();
  }, [nuevo]);

  const terminado = s.paso === 0 || s.paso === 4;
  useEffect(() => {
    if (preview || terminado) return;
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') leerSeguimiento({ slug }, folio, token).then(setS, () => undefined);
    }, 30_000);
    return () => clearInterval(t);
  }, [slug, preview, folio, token, terminado]);

  const enviar = async (cual: 'receipt' | 'prescription', a: ArchivoListo) => {
    setSubiendo(cual);
    setError('');
    try {
      setS(await subirArchivo(origen, folio, token, cual, a.contenido));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos recibir el archivo.');
    } finally {
      setSubiendo(null);
    }
  };

  const pasos = ['Recibido', 'Preparando', s.entrega === 'recoger' ? 'Listo para recoger' : 'En camino', 'Entregado'];
  const whatsapp = enlaceWhatsApp(tienda, `Hola, quiero dar seguimiento a mi pedido ${folio}.`);
  const faltaComprobante = !s.pagado && s.paso > 0 && (s.comprobante === 'falta' || s.comprobante === 'rechazado');
  const faltaReceta = s.paso > 0 && s.paso < 2 && (s.receta === 'falta' || s.receta === 'rechazado');

  return (
    <main className="t-ancho pb-14 pt-12 text-center" style={{ maxWidth: 640 }}>
      <div className="mx-auto flex size-[88px] items-center justify-center rounded-full border" style={{ borderColor: 'var(--t-acento-trazo)', color: 'var(--t-acento-trazo)', animation: 't-pop .5s ease-out both' }}>
        <svg aria-hidden width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={s.paso === 0 ? TRAZOS.cerrar : TRAZOS.palomita} /></svg>
      </div>
      <h1 ref={titulo} tabIndex={-1} className="mt-[22px] text-5xl leading-none outline-none">{nuevo ? 'Gracias por tu pedido' : s.paso === 0 ? 'Pedido cancelado' : 'Tu pedido'}</h1>
      <p className="t-tenue mt-3">Folio <strong style={{ color: 'var(--t-tinta)' }}>{folio}</strong> · Total {dinero(s.total)}</p>
      <div className="t-tarjeta-form mt-[26px] text-left">
        {s.paso > 0 && (
          <ol className="t-pasos">
            {pasos.map((p, i) => <li key={p} data-hecho={i < s.paso ? '' : undefined} aria-current={i + 1 === s.paso ? 'step' : undefined}>{p}</li>)}
          </ol>
        )}
        <p aria-live="polite" className="mt-[18px] text-sm leading-[1.6]">{nota(s)}</p>
        {error && <p role="alert" className="t-error mt-3">{error}</p>}
        {faltaComprobante && (
          <div className="mt-3.5">
            {tienda.pago?.clabe && <p className="t-tenue mb-2 text-sm">{tienda.pago.banco} · CLABE {tienda.pago.clabe} · {tienda.pago.titular}</p>}
            <SubirArchivo texto="Subir comprobante (foto o PDF)" ocupado={subiendo === 'receipt'} onArchivo={(a) => void enviar('receipt', a)} />
          </div>
        )}
        {faltaReceta && <div className="mt-3.5"><SubirArchivo texto="Subir foto de la receta" ocupado={subiendo === 'prescription'} onArchivo={(a) => void enviar('prescription', a)} /></div>}
        <ul className="mt-4 border-t pt-3 text-sm" style={{ borderColor: 'var(--t-linea)' }}>
          {s.items.map((it, i) => <li key={i} className="flex justify-between gap-3 py-1"><span>{textoCantidad(it.unidad, it.cantidad)} × {it.nombre}</span><span className="whitespace-nowrap">{dinero(it.importe)}</span></li>)}
          <li className="t-tenue flex justify-between gap-3 py-1"><span>Envío</span><span>{s.envio ? dinero(s.envio) : 'Sin costo'}</span></li>
        </ul>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="t-boton t-lleno" style={{ flex: '1 1 220px', height: 52, fontSize: 15 }}>Seguir mi pedido por WhatsApp</a>}
        {onOtro
          ? <button type="button" onClick={onOtro} className="t-boton t-linea" style={{ flex: '1 1 180px', height: 52, fontSize: 15 }}>Hacer otro pedido</button>
          : <a href={`/tienda/${slug}`} className="t-boton t-linea" style={{ flex: '1 1 180px', height: 52, fontSize: 15 }}>Ir a la tienda</a>}
      </div>
      {nuevo && !preview && <p className="t-tenue mt-4 text-[13px]">Guarda el enlace de esta página para consultar tu pedido cuando quieras.</p>}
    </main>
  );
}
