import type { CSSProperties, ReactNode, SVGProps } from "react";

/*
 * Los diseños se aprobaron como archivos HTML con estilos en línea sobre un lienzo de px fijos. Aquí se conservan
 * esos mismos estilos, textuales, y solo cambia la unidad: cada px del diseño es var(--u), que tarjetas.css calcula del
 * ancho disponible (390 px de diseño = ancho del celular). Así la página ocupa el ancho real del celular, la tarjeta se
 * puede pintar a cualquier tamaño —también a 300 dpi— y las proporciones no cambian.
 */

/** Tipografías de los diseños → variable de next/font (fonts.ts). */
const FONTS: Record<string, string> = {
  "Cormorant Garamond": "--tnf-cormorant",
  Manrope: "--tnf-manrope",
  "Bebas Neue": "--tnf-bebas",
  Inter: "--tnf-inter",
  Fraunces: "--tnf-fraunces",
  "DM Sans": "--tnf-dm-sans",
  "Bodoni Moda": "--tnf-bodoni",
  Jost: "--tnf-jost",
  "Space Grotesk": "--tnf-space-grotesk",
  "Plus Jakarta Sans": "--tnf-jakarta",
  "Lilita One": "--tnf-lilita",
  Nunito: "--tnf-nunito",
  Fredoka: "--tnf-fredoka",
  "Baloo 2": "--tnf-baloo",
  "Archivo Black": "--tnf-archivo",
  Pacifico: "--tnf-pacifico",
  Oswald: "--tnf-oswald",
  Sniglet: "--tnf-sniglet",
  "Russo One": "--tnf-russo",
  Caveat: "--tnf-caveat",
  Teko: "--tnf-teko",
  /* Premium */
  Sora: "--tnf-sora",
  Syncopate: "--tnf-syncopate",
  Unbounded: "--tnf-unbounded",
  "IBM Plex Sans": "--tnf-plex",
  Italiana: "--tnf-italiana",
  "Tenor Sans": "--tnf-tenor",
  Bellefair: "--tnf-bellefair",
  Cinzel: "--tnf-cinzel",
  Outfit: "--tnf-outfit",
  "DM Serif Display": "--tnf-dm-serif",
  "Young Serif": "--tnf-young",
  Anton: "--tnf-anton",
  "Playfair Display": "--tnf-playfair",
  Gloock: "--tnf-gloock",
  "Bricolage Grotesque": "--tnf-bricolage",
  "Instrument Serif": "--tnf-instrument",
  "Big Shoulders Display": "--tnf-big-shoulders",
  "Libre Caslon Text": "--tnf-caslon",
  "Saira Extra Condensed": "--tnf-saira",
};

/** «'Lilita One', sans-serif» → «var(--tnf-lilita), sans-serif». */
export function fontStack(family: string): string {
  return family
    .split(",")
    .map((name) => {
      const clean = name.trim().replace(/^'|'$/g, "");
      return FONTS[clean] ? `var(${FONTS[clean]})` : clean;
    })
    .join(", ");
}

const scaled = new Map<string, CSSProperties>();
const plain = new Map<string, CSSProperties>();

function parse(text: string, scale: boolean): CSSProperties {
  const cache = scale ? scaled : plain;
  const known = cache.get(text);
  if (known) return known;
  const style: Record<string, string> = {};
  for (const declaration of text.split(";")) {
    const colon = declaration.indexOf(":");
    if (colon < 0) continue;
    const property = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim();
    // Las variables propias (--x de una partícula) conservan su nombre.
    const key = property.startsWith("--") ? property : property.replace(/^-(webkit|moz)-/, (_, vendor: string) => `${vendor[0]!.toUpperCase()}${vendor.slice(1)}-`).replace(/-([a-z])/gi, (_, c: string) => c.toUpperCase());
    style[key] = property === "font-family" ? fontStack(value) : scale ? value.replace(/(-?\d*\.?\d+)px\b/g, "calc(var(--u) * $1)") : value;
  }
  cache.set(text, style as CSSProperties);
  return style as CSSProperties;
}

/**
 * Estilo en línea a partir del CSS del diseño aprobado. Solo recibe textos del código (valores del diseño): los datos
 * del cliente nunca se interpolan aquí.
 */
export const css = (text: string): CSSProperties => parse(text, true);

/** Igual, para elementos dentro de un SVG: ahí los px son unidades del dibujo y no se escalan. */
export const rawCss = (text: string): CSSProperties => parse(text, false);

/** SVG decorativo con su tamaño en px del diseño. */
export function Svg({ w, h, style, children, ...rest }: { w: number; h: number; children: ReactNode } & SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" {...rest} style={{ width: `calc(var(--u) * ${w})`, height: `calc(var(--u) * ${h})`, ...style }}>
      {children}
    </svg>
  );
}

const longestWord = (text: string) => text.split(/\s+/).reduce((max, word) => Math.max(max, word.length), 0);

/**
 * Tamaño de un título: el del diseño mientras el texto quepa como en la muestra, y proporcionalmente menor si trae una
 * palabra o un total más largos (`word` y `total`: caracteres que caben al tamaño del diseño).
 */
export function fitSize(text: string, size: number, word: number, total: number): string {
  const factor = Math.min(1, word / Math.max(1, longestWord(text)), Math.sqrt(total / Math.max(1, text.length)));
  return `calc(var(--u) * ${Math.round(size * factor * 100) / 100})`;
}

/** Mayúsculas como las escribe el diseño. */
export const upper = (text: string): string => text.toLocaleUpperCase("es-MX");
