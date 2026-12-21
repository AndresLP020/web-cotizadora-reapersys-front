/*
 * Formatos de fecha y hora en español de México, como los muestran los diseños.
 * La fecha se interpreta como día calendario (sin zona horaria) para no desfasarse un día.
 */

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sept", "Oct", "Nov", "Dic"];

export interface ParsedDate {
  year: number;
  month: number; // 0-11
  day: number;
  weekday: number; // 0 = domingo
}

export function parseDate(value: string): ParsedDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(date.getTime())) return null;
  return { year: date.getUTCFullYear(), month: date.getUTCMonth(), day: date.getUTCDate(), weekday: date.getUTCDay() };
}

const pad = (n: number) => String(n).padStart(2, "0");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** «Sáb 24 enero» */
export const fechaCortaMes = (d: ParsedDate) => `${DIAS_CORTOS[d.weekday]} ${d.day} ${MESES[d.month]}`;
/** «24.01» */
export const fechaPuntos = (d: ParsedDate) => `${pad(d.day)}.${pad(d.month + 1)}`;
/** «12.02.26» */
export const fechaPuntosAnio = (d: ParsedDate) => `${pad(d.day)}.${pad(d.month + 1)}.${String(d.year).slice(-2)}`;
/** «Jue 12.02» */
export const fechaDiaPuntos = (d: ParsedDate) => `${DIAS_CORTOS[d.weekday]} ${fechaPuntos(d)}`;
/** «Sábado · 24 · Enero» */
export const fechaGala = (d: ParsedDate) => `${DIAS[d.weekday]} · ${d.day} · ${cap(MESES[d.month] ?? "")}`;
/** «Domingo 25 de enero» */
export const fechaLarga = (d: ParsedDate) => `${DIAS[d.weekday]} ${d.day} de ${MESES[d.month]}`;
/** «31 · OCT» */
export const fechaTerror = (d: ParsedDate) => `${d.day} · ${(MESES_CORTOS[d.month] ?? "").toUpperCase().slice(0, 3)}`;
/** «15 Sept» */
export const fechaDiaMesCorto = (d: ParsedDate) => `${d.day} ${MESES_CORTOS[d.month]}`;

export function parseTime(value: string): { h: number; m: number } | null {
  const t = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!t) return null;
  const h = Number(t[1]);
  const m = Number(t[2]);
  return h < 24 && m < 60 ? { h, m } : null;
}

/** «20:00» */
export const hora24 = (t: { h: number; m: number }) => `${pad(t.h)}:${pad(t.m)}`;
/** «8:00 PM» */
export const hora12 = (t: { h: number; m: number }) => `${t.h % 12 || 12}:${pad(t.m)} ${t.h < 12 ? "AM" : "PM"}`;
/** «4:00» (sin AM/PM, para rangos) */
export const hora12Sola = (t: { h: number; m: number }) => `${t.h % 12 || 12}:${pad(t.m)}`;

const NUMEROS = ["doce", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once"];

/** «Ocho de la noche», «Doce del día», «Siete y media de la tarde» */
export function horaEnPalabras(t: { h: number; m: number }): string {
  const n = NUMEROS[t.h % 12] ?? "";
  const minutos = t.m === 0 ? "" : t.m === 30 ? " y media" : t.m === 15 ? " y cuarto" : ` y ${t.m}`;
  const periodo = t.h === 12 && t.m === 0 ? "del día" : t.h < 12 ? "de la mañana" : t.h < 19 ? "de la tarde" : "de la noche";
  return cap(`${n}${minutos} ${periodo}`);
}

/** «12:00 del día», «5:30 de la tarde» */
export function horaConPeriodo(t: { h: number; m: number }): string {
  const periodo = t.h === 12 ? "del día" : t.h < 12 ? "de la mañana" : t.h < 19 ? "de la tarde" : "de la noche";
  return `${t.h % 12 || 12}:${pad(t.m)} ${periodo}`;
}

/** Texto con saltos `\n` → líneas. */
export const lines = (text: string) => text.split("\n");

/**
 * Tamaño de letra que encoge el texto cuando es más largo que el del diseño, para que nunca se salga.
 * `base` es el tamaño del diseño y `maxChars` cuántos caracteres caben por línea a ese tamaño.
 */
export function fitSize(base: number, text: string, maxChars: number, min = base * 0.4): number {
  const longest = Math.max(1, ...lines(text).map((l) => l.length));
  return Math.max(min, Math.min(base, (base * maxChars) / longest));
}

/** Aplica un formato a la fecha; si no es válida devuelve el texto tal cual. */
export function formatDate(value: string, fn: (d: ParsedDate) => string): string {
  const d = parseDate(value);
  return d ? fn(d) : value;
}

/** Aplica un formato a la hora; si no es válida devuelve el texto tal cual. */
export function formatTime(value: string, fn: (t: { h: number; m: number }) => string): string {
  const t = parseTime(value);
  return t ? fn(t) : value;
}

/** Primer número de un texto («cumple 30» → "30"). */
export function firstNumber(text: string): string | null {
  return /\d+/.exec(text)?.[0] ?? null;
}

/** Texto en una línea (los `\n` se vuelven espacios). */
export const oneLine = (text: string) => text.replace(/\s*\n\s*/g, " ").trim();
