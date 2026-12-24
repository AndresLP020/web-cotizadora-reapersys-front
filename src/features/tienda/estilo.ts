import type { CSSProperties } from 'react';
import type { Tienda } from './tipos';

/** Tokens de los dos estilos, tomados del diseño de referencia. */
const TEMAS = {
  oscuro: {
    fondo: '#0C0D0F', superficie: '#141519', tinta: '#F3EFE6', tenue: '#A3A6AD', linea: '#2A2C32', suave: '#1A1C21', campo: '#141519',
    'portada-fondo': 'radial-gradient(ellipse at 80% 0%, #24262C 0%, #0C0D0F 60%)', 'portada-tinta': '#F3EFE6', 'portada-tenue': '#B4B7BD',
    mosaico: 'radial-gradient(circle at 50% 35%, #23252B 0%, #16171B 70%)', velo: 'rgba(0,0,0,.6)',
    'ok-fondo': '#10241C', 'ok-tinta': '#7EE2B8', 'aviso-fondo': '#2A1A10', 'aviso-tinta': '#F5B37A', receta: '#FCA5A5',
  },
  claro: {
    fondo: '#F7F5F0', superficie: '#FFFFFF', tinta: '#15171B', tenue: '#5D6168', linea: '#E3DFD6', suave: '#F1EEE7', campo: '#FFFFFF',
    'portada-fondo': 'radial-gradient(ellipse at 80% 0%, #2A2D33 0%, #15171B 62%)', 'portada-tinta': '#F7F5F0', 'portada-tenue': '#BFC2C8',
    mosaico: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #EEEAE1 75%)', velo: 'rgba(21,23,27,.5)',
    'ok-fondo': '#ECFDF5', 'ok-tinta': '#065F46', 'aviso-fondo': '#FFF7ED', 'aviso-tinta': '#9A3412', receta: '#B91C1C',
  },
} as const;

const canales = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

function luminancia(hex: string): number {
  const [r, g, b] = canales(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

function mezclar(hex: string, hacia: string, parte: number): string {
  const destino = canales(hacia);
  return '#' + canales(hex).map((v, i) => Math.round(v + (destino[i]! - v) * parte).toString(16).padStart(2, '0')).join('');
}

/** Acerca el color de marca a la tinta del tema solo lo necesario para que se lea sobre todos los fondos dados. */
function legible(acento: string, fondos: string[], tinta: string, minimo: number): string {
  for (let parte = 0; parte < 1; parte += 0.05) {
    const color = mezclar(acento, tinta, parte);
    if (fondos.every((f) => contraste(color, f) >= minimo)) return color;
  }
  return tinta;
}

export function variablesTienda(t: Pick<Tienda, 'theme' | 'accent'>): CSSProperties {
  const tema = TEMAS[t.theme];
  const acento = /^#[0-9a-f]{6}$/i.test(t.accent) ? t.accent : '#B08D57';
  const lum = luminancia(acento);
  const fondos = [tema.fondo, tema.superficie, t.theme === 'claro' ? '#EEEAE1' : '#23252B'];
  return Object.fromEntries([
    ...Object.entries(tema).map(([k, v]) => [`--t-${k}`, v]),
    ['--t-acento', acento],
    ['--t-acento-tinta', lum > 0.18 ? '#121316' : '#FFFFFF'],
    ['--t-acento-portada', lum > 0.2 ? acento : mezclar(acento, '#FFFFFF', 0.55)],
    // Textos pequeños: 4.5:1. Íconos, bordes y rellenos sobre el fondo: 3:1.
    ['--t-acento-texto', legible(acento, fondos, tema.tinta, 4.5)],
    ['--t-acento-trazo', legible(acento, fondos, tema.tinta, 3)],
    ['colorScheme', t.theme === 'oscuro' ? 'dark' : 'light'],
  ]) as CSSProperties;
}
