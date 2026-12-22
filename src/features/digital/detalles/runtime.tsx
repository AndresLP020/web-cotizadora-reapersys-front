"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";

/*
 * Piezas compartidas por los detalles digitales generados (disenos/*.tsx): el contenido editable,
 * los estados de cada diseño (los mismos del script de su archivo de referencia) y los ayudantes de texto.
 */

/** Datos editables de un detalle. Cada diseño usa solo los suyos (ver registry.ts). */
export interface DetalleContent {
  /** Destinatario (paraNombre). */
  para: string;
  /** Firma (deNombre). */
  de: string;
  titulo: string;
  /** Mensaje final (mensajeFinal). */
  mensaje: string;
  /** Frases (Jardín de luz: 3 líneas; Universo: 10 a 20; Corazón de estrellas: las 6 etiquetas). */
  frases: string[];
  /** Universo de frases: las frases grandes (opcional). */
  frasesGrandes: string[];
  /** Galaxia de amor: frases de los anillos, separadas por ♥. */
  anillo1: string;
  anillo2: string;
  /** Galaxia de amor: texto de la carta. */
  carta: string;
  /** Flores moradas: contacto de la portada tipo chat, nombre del archivo y texto de la tarjeta. */
  nombreChat: string;
  nombreArchivo: string;
  textoTarjeta: string;
  /** Galaxia de amor: las 3 fotos que orbitan y la de la carta (URL o null). */
  fotos: (string | null)[];
  fotoCarta: string | null;
}

export interface DetalleProps {
  content: DetalleContent;
  /** Vista de ejemplo (demo y editor): los espacios de foto vacíos muestran su rótulo, como en el diseño. */
  sample?: boolean;
  /** Se abrió la sorpresa (aquí arranca la canción). */
  onOpen?: () => void;
  /** Volvió a la portada («Ver de nuevo»). */
  onReset?: () => void;
}

interface Callbacks {
  onOpen?: () => void;
  onReset?: () => void;
}

/** Mayúsculas como las escribe el diseño («PARA CAMILA»). */
export function up(text: string): string {
  return text.toLocaleUpperCase("es-MX");
}

/** «Mensaje — Firma» (sin la raya si no hay firma). */
export function firma(mensaje: string, de: string): string {
  return de.trim() ? `${mensaje} — ${de}` : mensaje;
}

/**
 * Frase para un lugar fijo del diseño. `m` = frase de ejemplo que va ahí; `r` = si ese lugar repite una frase,
 * su orden entre las repeticiones (-1 si es la primera vez que aparece); `base` = cuántas frases de ejemplo hay.
 * Con las frases de ejemplo el resultado es idéntico al archivo. Con otra lista, los lugares se reparten en el mismo
 * orden; si la lista es más larga que la de ejemplo, las frases de más ocupan los lugares que repetían.
 */
export function pick(list: string[], m: number, r: number, base: number): string {
  const items = list.map((s) => s.trim()).filter(Boolean);
  if (items.length === 0) return "";
  if (r >= 0 && base + r < items.length) return items[base + r]!;
  return items[m % items.length]!;
}

/** Texto de un anillo de la galaxia: las frases (separadas por ♥) dos veces, para que den la vuelta completa. */
export function anillo(text: string): string {
  const frases = text
    .split("♥")
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" ♥ ");
  if (!frases) return "";
  const vuelta = `${up(frases)} ♥ `;
  return vuelta + vuelta;
}

/** Letras de la portada de Jardín de luz: cada una se enciende 0.2 s después de la anterior. */
export function letras(text: string) {
  return Array.from(text).map((ch, i) => (
    <span key={i} style={i === 0 ? undefined : { animationDelay: `${Number((i * 0.2).toFixed(1))}s` }}>
      {ch === " " ? " " : ch}
    </span>
  ));
}

/** Degradado rosa de los espacios de foto cuando el detalle no lleva fotos. */
const EMPTY_PHOTO = "linear-gradient(135deg, #FF9BCB 0%, #FF4FA3 55%, #8A1F5C 100%)";

/**
 * Espacio para una foto (data-picture-slot del diseño): misma caja que el archivo. Con foto, la foto la cubre;
 * sin foto, el rótulo del diseño en la vista de ejemplo o un degradado rosa en el detalle real.
 */
export function PhotoSlot({ src, sample, label, style }: { src: string | null | undefined; sample?: boolean; label: string; style: CSSProperties }) {
  if (src) {
    return (
      <div style={{ ...style, padding: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- foto del cliente servida por la API */}
        <img src={src} alt="" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
      </div>
    );
  }
  if (sample) return <div style={style}>{label}</div>;
  return <div style={{ ...style, background: EMPTY_PHOTO }} />;
}

// ------------------------------------------------------------------------------------------- estados

/** Portada → sorpresa → «Ver de nuevo» (estados cover / opened). */
export function useAbrir({ onOpen, onReset }: Callbacks) {
  const [o, setO] = useState(false);
  return {
    cover: !o,
    opened: o,
    open: () => {
      setO(true);
      onOpen?.();
    },
    reset: () => {
      setO(false);
      onReset?.();
    },
  };
}

/** Galaxia de amor: portada (0) → escena (1) → carta sobre la escena (2). «Volver» deja la escena como estaba. */
export function useGalaxia({ onOpen, onReset }: Callbacks) {
  const [p, setP] = useState(0);
  return {
    cover: p === 0,
    scene: p >= 1,
    card: p === 2,
    open: () => {
      setP(1);
      onOpen?.();
    },
    letter: () => setP(2),
    back: () => setP(1),
    reset: () => {
      setP(0);
      onReset?.();
    },
  };
}

/**
 * Flores moradas: portada (0) → carga de 0 a 100 % (1) → escena (2). El contador avanza cada 60 ms de 2 a 5 puntos,
 * como el archivo. El intervalo se limpia al reiniciar y al desmontar. Con movimiento reducido se salta a la escena.
 */
export function useCarga({ onOpen, onReset }: Callbacks) {
  const [p, setP] = useState(0);
  const [pct, setPct] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pctRef = useRef(0);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const open = () => {
    onOpen?.();
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    stop();
    if (reduce) {
      pctRef.current = 100;
      setPct(100);
      setP(2);
      return;
    }
    pctRef.current = 0;
    setPct(0);
    setP(1);
    timer.current = setInterval(() => {
      const c = pctRef.current;
      if (c >= 100) {
        stop();
        setP(2);
      } else {
        pctRef.current = Math.min(100, c + 2 + Math.round(Math.random() * 3));
        setPct(pctRef.current);
      }
    }, 60);
  };

  return {
    cover: p === 0,
    loading: p === 1,
    scene: p === 2,
    pct,
    barw: Math.round(pct * 2.4),
    open,
    reset: () => {
      stop();
      pctRef.current = 0;
      setPct(0);
      setP(0);
      onReset?.();
    },
  };
}
