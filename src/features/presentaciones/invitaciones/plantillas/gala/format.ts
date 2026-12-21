/*
 * Formatos de las invitaciones de gala, tal como los escriben los diseños
 * («Sábado · 20 · Noviembre · 2027», «Sept. 2027», «17:00 h»…).
 */
import { type ParsedDate, parseDate, parseTime } from "../format";
import type { GalaContent, GalaEvent } from "./types";

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** Los meses largos se abrevian en las fechas en columnas («Sept. 2027»); los cortos van completos («Mayo 2027»). */
const ABREV: Record<string, string> = { febrero: "Feb.", agosto: "Ago.", septiembre: "Sept.", octubre: "Oct.", noviembre: "Nov.", diciembre: "Dic." };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const pad = (n: number) => String(n).padStart(2, "0");

function withDate(fecha: string, fn: (d: ParsedDate) => string): string {
  const d = parseDate(fecha);
  return d ? fn(d) : "";
}

/** «Sábado» */
export const diaSemana = (fecha: string) => withDate(fecha, (d) => DIAS[d.weekday] ?? "");
/** «03» */
export const diaDos = (fecha: string) => withDate(fecha, (d) => pad(d.day));
/** «15» */
export const diaNum = (fecha: string) => withDate(fecha, (d) => String(d.day));
/** «Mayo 2027», «Sept. 2027» */
export const mesAnio = (fecha: string) =>
  withDate(fecha, (d) => {
    const m = MESES[d.month] ?? "";
    return `${ABREV[m] ?? cap(m)} ${d.year}`;
  });
/** «Sábado · 20 · Noviembre · 2027» */
export const fechaPuntos = (fecha: string) => withDate(fecha, (d) => `${DIAS[d.weekday]} · ${d.day} · ${cap(MESES[d.month] ?? "")} · ${d.year}`);
/** «Sábado 12 de junio · 2027» */
export const fechaSobre = (fecha: string) => withDate(fecha, (d) => `${DIAS[d.weekday]} ${d.day} de ${MESES[d.month]} · ${d.year}`);
/** «Sábado 15 de mayo, 2027» */
export const fechaEditorial = (fecha: string) => withDate(fecha, (d) => `${DIAS[d.weekday]} ${d.day} de ${MESES[d.month]}, ${d.year}`);

/** «17:00 h» (vacío si no hay hora). */
export function horaH(hora: string): string {
  const t = parseTime(hora);
  return t ? `${pad(t.h)}:${pad(t.m)} h` : "";
}

const join = (parts: string[]) => parts.filter(Boolean).join(" · ");
/** «Ceremonia · 18:00 h · Jardín Las Magnolias» */
export const eventoLinea = (e: GalaEvent) => join([e.etiqueta, horaH(e.hora), e.lugar]);
/** «19:00 h · Parroquia del Carmen» */
export const horaLugar = (e: GalaEvent) => join([horaH(e.hora), e.lugar]);

const EMPTY_EVENT: GalaEvent = { etiqueta: "", hora: "", lugar: "", direccion: "" };

/** Primer evento (siempre existe) y segundo (opcional, solo si tiene algún dato). */
export function eventosDe(c: GalaContent): [GalaEvent, GalaEvent | undefined] {
  const [a, b] = c.eventos;
  const second = b && (b.etiqueta || b.hora || b.lugar) ? b : undefined;
  return [a ?? EMPTY_EVENT, second];
}

/** «Cóctel · Toque dorado» → ["Cóctel", "Toque dorado"] */
export function vestimentaPartes(v: string): [string, string] {
  const i = v.indexOf(" · ");
  return i < 0 ? [v, ""] : [v.slice(0, i), v.slice(i + 3)];
}

/** Separa a una pareja: «Valeria & Andrés» → { a: "Valeria", sep: "&", b: "Andrés" }. */
export function pareja(nombres: string): { a: string; sep: string; b: string } | null {
  const m = /^(.+?)\s+(&|y|e)\s+(.+)$/.exec(nombres.trim());
  return m ? { a: m[1]!, sep: m[2]!, b: m[3]! } : null;
}

/** Monograma: el escrito, o las iniciales de los nombres («M·D», «V&A», «R»). `sep`: el separador del diseño. */
export function inicialesDe(c: Pick<GalaContent, "iniciales" | "nombres">, sep = "·"): string {
  if (c.iniciales.trim()) return c.iniciales.trim();
  const p = pareja(c.nombres);
  const first = (s: string) => s.trim().charAt(0).toUpperCase();
  return p ? `${first(p.a)}${sep}${first(p.b)}` : first(c.nombres);
}

/** «70» → «LXX» (vacío si no es un número entre 1 y 3999). */
export function romano(value: string): string {
  let n = Number(value.trim());
  if (!Number.isInteger(n) || n < 1 || n > 3999) return "";
  const map: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

/** Fecha y hora local del evento para la cuenta regresiva. */
export const countdownTarget = (c: Pick<GalaContent, "fecha" | "hora">) => `${c.fecha}T${c.hora || "00:00"}:00`;
