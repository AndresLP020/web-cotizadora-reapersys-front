'use client';

import './marfil.css';
import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { CodigoQr, descargarQr } from './qr';

export function Icono({ d, tamano = 18, grosor = 1.8, color = 'currentColor' }: { d: string; tamano?: number; grosor?: number; color?: string }) {
  return (
    <svg aria-hidden width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={d} />
    </svg>
  );
}
export const ICONOS = {
  salir: 'M7 17L17 7M9 7h8v8',
  mas: 'M12 5v14M5 12h14',
  aviso: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 8v5M12 16h.01',
  cerrar: 'M6 6l12 12M18 6L6 18',
};

export function Interruptor({ titulo, ayuda, valor, onCambio, bloqueado }: { titulo: string; ayuda?: string; valor: boolean; onCambio: (v: boolean) => void; bloqueado?: boolean }) {
  const id = useId();
  return (
    <div className="m-fila">
      <span>
        <span className="block text-sm font-semibold">{titulo}</span>
        {ayuda && <span id={id} className="m-tenue mt-0.5 block text-xs">{ayuda}</span>}
      </span>
      <button type="button" role="switch" className="m-switch" aria-checked={valor} aria-label={titulo} aria-describedby={ayuda ? id : undefined} disabled={bloqueado} onClick={() => onCambio(!valor)}><span /></button>
    </div>
  );
}

type CampoProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { etiqueta: ReactNode; valor: string; onCambio: (v: string) => void; ayuda?: ReactNode };
export function Campo({ etiqueta, valor, onCambio, ayuda, className, ...input }: CampoProps) {
  const id = useId();
  return (
    <label className={`block ${className ?? ''}`}>
      <span className="m-lbl">{etiqueta}</span>
      <input {...input} value={valor} aria-describedby={ayuda ? id : undefined} onChange={(e) => onCambio(e.target.value)} />
      {ayuda && <span id={id} className="m-ayuda">{ayuda}</span>}
    </label>
  );
}

/** Copia al portapapeles y avisa durante unos segundos qué se copió. */
export function useCopiar() {
  const [copiado, setCopiado] = useState('');
  const reloj = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const copiar = async (clave: string, texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(clave);
      clearTimeout(reloj.current);
      reloj.current = setTimeout(() => setCopiado(''), 2000);
    } catch {
      window.prompt('Copia este texto:', texto);
    }
  };
  return { copiado, copiar };
}

export const sinProtocolo = (url: string) => url.replace(/^https?:\/\//, '');
export const compartirWhatsApp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

export function EnlaceCopiable({ url, texto = 'Copiar' }: { url: string; texto?: string }) {
  const { copiado, copiar } = useCopiar();
  return (
    <div className="m-enlace">
      <span className="m-mono" title={url}>{sinProtocolo(url)}</span>
      <button type="button" onClick={() => void copiar('url', url)}><span aria-live="polite">{copiado ? 'Copiado' : texto}</span></button>
    </div>
  );
}

/** Tarjeta oscura con la dirección de la tienda: copiar, abrir, compartir y QR. */
export function TarjetaTienda({ url, slug, publicada, className = '' }: { url: string; slug: string; publicada: boolean; className?: string }) {
  return (
    <section aria-label="Dirección de tu tienda" className={`m-noche m-oscuro flex gap-[22px] p-[26px] ${className}`}>
      <span aria-hidden className="m-barrido" />
      <div className="relative min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#E6CC98]">
          <span aria-hidden className={`h-[7px] w-[7px] rounded-full ${publicada ? 'bg-[#22C55E] shadow-[0_0_0_4px_rgba(34,197,94,.18)]' : 'bg-[#A3A6AD]'}`} />
          {publicada ? 'EN LÍNEA' : 'SIN PUBLICAR'}
        </p>
        <p className="m-serif mt-2.5 mb-3.5 text-[30px] leading-[1.1]">{publicada ? 'Tu tienda está publicada' : 'Tu tienda está apagada'}</p>
        <EnlaceCopiable url={url} texto="Copiar enlace" />
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={url} target="_blank" rel="noopener" className="m-boton m-chico">Abrir tienda</a>
          <a href={compartirWhatsApp(`Conoce nuestro catálogo: ${url}`)} target="_blank" rel="noopener noreferrer" className="m-boton m-chico">Compartir por WhatsApp</a>
          <button type="button" className="m-boton m-chico min-[861px]:hidden" onClick={() => descargarQr(url, slug)}>Descargar QR</button>
        </div>
      </div>
      <div className="relative hidden shrink-0 flex-col items-center justify-center gap-2 min-[861px]:flex">
        <CodigoQr url={url} tamano={112} />
        <button type="button" className="m-boton m-mini" onClick={() => descargarQr(url, slug)}>Descargar QR</button>
      </div>
    </section>
  );
}

/** Logo del negocio o su inicial en un sello dorado. */
export function Sello({ nombre, logo, tamano = 42 }: { nombre: string; logo?: string | null; tamano?: number }) {
  return (
    <span aria-hidden className="m-sello" style={{ width: tamano, height: tamano, fontSize: Math.round(tamano * 0.5) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- lo sirve la API ya reducido */}
      {logo ? <img src={logo} alt="" /> : nombre.charAt(0).toUpperCase()}
    </span>
  );
}
