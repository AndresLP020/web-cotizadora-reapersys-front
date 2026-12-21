/** Utilidades de color para el acento editable de las plantillas. */

function toRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/** Mezcla `hex` con `other` (0 = hex, 1 = other). */
export function mix(hex: string, other: string, amount: number): string {
  const a = toRgb(hex);
  const b = toRgb(other);
  if (!a || !b) return hex;
  return toHex(a.map((c, i) => c + (b[i]! - c) * amount));
}

export const lighten = (hex: string, amount: number) => mix(hex, "#FFFFFF", amount);
export const darken = (hex: string, amount: number) => mix(hex, "#000000", amount);

/** `rgba()` de un hex con opacidad. */
export function alpha(hex: string, opacity: number): string {
  const rgb = toRgb(hex);
  return rgb ? `rgba(${rgb.join(",")},${opacity})` : hex;
}

/** Color válido o el del diseño. */
export function safeColor(value: string, fallback: string): string {
  return toRgb(value) ? `#${value.replace("#", "").toUpperCase()}` : fallback;
}

/** Igual al color del diseño (para usar exactamente su paleta original). */
export const sameColor = (a: string, b: string) => a.replace("#", "").toUpperCase() === b.replace("#", "").toUpperCase();
