'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ConfigTienda } from '@/features/pos/lib/api';
import { MENSAJE_BORRADOR, MENSAJE_LISTA, type MensajeBorrador } from '@/features/tienda/vista-previa';

/** Controles de apariencia y vista previa que comparten el panel de la Tienda virtual y el POS. */
export type Apariencia = Pick<ConfigTienda, 'layout' | 'theme' | 'accent' | 'showPrices'>;
type Props = { valor: Apariencia; onCambio: (cambios: Partial<Apariencia>) => void };

const COLORES = [['Oro', '#B08D57'], ['Esmeralda', '#0E7C66'], ['Zafiro', '#1D4ED8'], ['Vino', '#9F1239'], ['Grafito', '#2B2F36'], ['Amatista', '#6D28D9']] as const;
const DISTRIBUCIONES = [['cuadricula', 'Cuadrícula'], ['editorial', 'Editorial'], ['lista', 'Lista']] as const;
const AYUDA_DISTRIBUCION = {
  cuadricula: 'Ideal para catálogos grandes: muchos productos a la vista.',
  editorial: 'Destaca tu producto estrella con un formato de revista. Ideal para marcas de moda, joyería y diseño.',
  lista: 'Información clara y rápida. Ideal para farmacias, ferreterías y refacciones.',
};

function Esquema({ tipo }: { tipo: Apariencia['layout'] }) {
  const pieza = 'rounded-[3px] bg-[#E3DFD6]';
  if (tipo === 'lista') return <span aria-hidden className="flex h-11 flex-col gap-1">{[0, 1, 2].map((i) => <span key={i} className="flex flex-1 gap-1"><span className={`w-3.5 ${pieza}`} /><span className="flex-1 rounded-[3px] bg-[#EFEDE7]" /></span>)}</span>;
  return (
    <span aria-hidden className="grid h-11 grid-cols-3 grid-rows-2 gap-[3px]">
      {tipo === 'editorial' ? <><span className="col-span-2 row-span-2 rounded-[3px] bg-[#D3C4A6]" /><span className={pieza} /><span className={pieza} /></> : [0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={pieza} />)}
    </span>
  );
}

export function TarjetaDistribucion({ valor, onCambio }: Props) {
  return (
    <section className="m-tarjeta">
      <h2>Distribución del catálogo</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {DISTRIBUCIONES.map(([id, nombre]) => (
          <button key={id} type="button" className="m-opcion" aria-pressed={valor.layout === id} onClick={() => onCambio({ layout: id })}><Esquema tipo={id} /><span>{nombre}</span></button>
        ))}
      </div>
      <p className="m-ayuda mt-2.5">{AYUDA_DISTRIBUCION[valor.layout]}</p>
    </section>
  );
}

export function TarjetaEstilo({ valor, onCambio }: Props) {
  const actual = valor.accent.toUpperCase();
  return (
    <section className="m-tarjeta">
      <h2>Estilo</h2>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {([['claro', 'Claro', '#F7F5F0', '#15171B'], ['oscuro', 'Oscuro exclusivo', '#0C0D0F', '#F3EFE6']] as const).map(([id, nombre, fondo, tinta]) => (
          <button key={id} type="button" className="m-opcion" aria-pressed={valor.theme === id} onClick={() => onCambio({ theme: id })}>
            <span aria-hidden className="flex h-11 flex-col justify-between rounded-lg border border-[#E3DFD6] p-2" style={{ background: fondo }}>
              <span className="h-2 w-2/5 rounded-sm" style={{ background: tinta }} />
              <span className="h-2.5 w-6 rounded-full" style={{ background: valor.accent }} />
            </span>
            <span>{nombre}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 mb-2 text-[13px] font-semibold">Color de marca</p>
      <div className="flex flex-wrap items-center gap-2.5">
        {COLORES.map(([nombre, hex]) => <button key={hex} type="button" className="m-color" aria-label={`Color ${nombre}`} title={nombre} aria-pressed={actual === hex} style={{ backgroundColor: hex }} onClick={() => onCambio({ accent: hex })} />)}
        <label className="flex items-center gap-2 text-[13px] font-medium">
          <input type="color" value={valor.accent} onChange={(e) => onCambio({ accent: e.target.value })} className="h-[38px] w-11 rounded-lg border border-[#D9D4C9] bg-white p-1" /> Otro
        </label>
      </div>
    </section>
  );
}

/** La tienda real dentro de un iframe: recibe el borrador con cada cambio, sin guardar ni recargar. */
export function VistaPreviaTienda({ config, negocioId, pedirToken, ayuda = 'buscar y abrir productos' }: { config: Partial<ConfigTienda>; negocioId: number; pedirToken: () => Promise<{ token: string }>; ayuda?: string }) {
  const [celular, setCelular] = useState(false);
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [ancho, setAncho] = useState(0);
  const marco = useRef<HTMLIFrameElement>(null);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pedir = () => pedirToken().then((r) => { setToken(r.token); setError(''); }, (err) => setError(err instanceof Error ? err.message : 'No se pudo abrir la vista previa.'));
    void pedir();
    // El token dura 4 horas.
    const t = setInterval(pedir, 3 * 3600_000);
    return () => clearInterval(t);
  }, [pedirToken]);

  useEffect(() => {
    if (!caja.current) return;
    const o = new ResizeObserver(([e]) => setAncho(e!.contentRect.width));
    o.observe(caja.current);
    return () => o.disconnect();
  }, []);

  const enviar = useCallback(() => {
    if (!token) return;
    const mensaje: MensajeBorrador = { tipo: MENSAJE_BORRADOR, token, negocioId, config };
    marco.current?.contentWindow?.postMessage(mensaje, window.location.origin);
  }, [config, negocioId, token]);
  useEffect(() => {
    enviar();
    const alEstarLista = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === marco.current?.contentWindow && e.data?.tipo === MENSAJE_LISTA) enviar();
    };
    window.addEventListener('message', alEstarLista);
    return () => window.removeEventListener('message', alEstarLista);
  }, [enviar]);

  const interior = celular ? 390 : 1280;
  const borde = celular ? 18 : 2;
  const escala = Math.min(1, Math.max(0, (ancho || interior) - borde) / interior);
  const visible = celular ? 700 : 640;
  return (
    <section aria-label="Vista previa" className="m-previa min-w-0">
      <div className="m-segmento">
        <button type="button" aria-pressed={!celular} onClick={() => setCelular(false)}>Escritorio</button>
        <button type="button" aria-pressed={celular} onClick={() => setCelular(true)}>Celular</button>
      </div>
      {error && <p role="alert" className="m-aviso m-error mt-3">{error}</p>}
      <div ref={caja} className="mt-3">
        <div className={`mx-auto box-content overflow-hidden bg-white shadow-[0_20px_50px_rgba(21,23,27,.18)] ${celular ? 'rounded-[34px] border-[9px] border-[#15171B]' : 'rounded-[14px] border border-[#D5D0C5]'}`} style={{ width: interior * escala, height: visible }}>
          <iframe ref={marco} src="/tienda/vista-previa" title="Vista previa de la tienda" style={{ width: interior, height: visible / (escala || 1), border: 0, transform: `scale(${escala})`, transformOrigin: '0 0' }} />
        </div>
      </div>
      <p className="m-tenue mt-3 text-center text-xs">Vista previa interactiva: puedes {ayuda}.</p>
    </section>
  );
}
