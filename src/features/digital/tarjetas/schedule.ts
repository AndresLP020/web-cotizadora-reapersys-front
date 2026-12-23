import type { TimeRange, WeekSchedule } from "./types";

/*
 * Horario de atención. «Abierto ahora» se calcula siempre con la hora de Ciudad de México, sin importar la zona del
 * celular que abre la tarjeta.
 */

export const TIME_ZONE = "America/Mexico_City";
export const DAY_NAMES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const DAY = 24 * 60;
const WEEK = 7 * DAY;

const minutes = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
/** «09:00» → «9:00», como lo escriben los diseños. */
export const shortTime = (time: string): string => time.replace(/^0(\d)/, "$1");
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const formatter = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Minutos desde el lunes 0:00 en Ciudad de México. */
function weekMinute(now: Date): number {
  const parts = Object.fromEntries(formatter.formatToParts(now).map((p) => [p.type, p.value]));
  return WEEKDAYS.indexOf(parts.weekday!) * DAY + Number(parts.hour) * 60 + Number(parts.minute);
}

interface Span {
  start: number;
  end: number;
  range: TimeRange;
}

/** Rangos de la semana en minutos, en orden. Los que cruzan la medianoche terminan el día siguiente. */
function spansOf(schedule: WeekSchedule): Span[] {
  return schedule
    .flatMap((ranges, day) =>
      ranges
        .filter((r) => TIME_PATTERN.test(r.abre) && TIME_PATTERN.test(r.cierra))
        .map((range) => {
          const start = day * DAY + minutes(range.abre);
          const length = (minutes(range.cierra) - minutes(range.abre) + DAY) % DAY || DAY;
          return { start, end: start + length, range };
        }),
    )
    .sort((a, b) => a.start - b.start);
}

export interface OpenState {
  open: boolean;
  /** Hora («21:00») en que cierra (abierto) o abre (cerrado); null si no aplica (24 horas o sin horario). */
  time: string | null;
  /** Días que faltan para que abra: 0 = hoy. */
  inDays: number;
  /** Día en que abre (0 = lunes). */
  day: number;
}

/** Estado en un instante dado; null si no hay horario capturado. */
export function openState(schedule: WeekSchedule, now: Date): OpenState | null {
  const spans = spansOf(schedule);
  if (spans.length === 0) return null;
  const at = weekMinute(now);
  const today = Math.floor(at / DAY);
  // El domingo en la noche puede seguir abierto el lunes de madrugada: se prueba también una semana adelante.
  const covering = (minute: number) => spans.find((s) => (minute >= s.start && minute < s.end) || (minute + WEEK >= s.start && minute + WEEK < s.end));
  let current = covering(at);
  if (current) {
    // Turnos pegados (18:00–0:00 y 0:00–2:00) cuentan como uno solo.
    let left = (current.end - at + WEEK) % WEEK || WEEK;
    for (let i = 0; i < spans.length; i++) {
      const next = covering((at + left) % WEEK);
      if (!next || left >= WEEK) break;
      current = next;
      left += (next.end - ((at + left) % WEEK) + WEEK) % WEEK || WEEK;
    }
    return { open: true, time: left >= WEEK ? null : shortTime(current.range.cierra), inDays: 0, day: today };
  }
  const next = spans.find((s) => s.start > at) ?? { ...spans[0]!, start: spans[0]!.start + WEEK };
  const day = Math.floor(next.start / DAY);
  return { open: false, time: shortTime(next.range.abre), inDays: day - today, day: day % 7 };
}

/** «Abierto ahora · cierra a las 21:00» / «Cerrado · abre mañana a las 9:00». */
export function statusText(schedule: WeekSchedule, now: Date, note = ""): { open: boolean; text: string } {
  const state = openState(schedule, now);
  if (!state) return { open: false, text: "" };
  const at = (time: string) => `a la${/^1:/.test(time) ? "" : "s"} ${time}`;
  if (state.open) {
    const text = state.time === null ? "Abierto las 24 horas" : `Abierto ahora · cierra ${at(state.time)}`;
    return { open: true, text: note.trim() ? `${text} · ${note.trim()}` : text };
  }
  const when = state.inDays === 0 ? "" : state.inDays === 1 ? "mañana " : `el ${DAY_NAMES[state.day]} `;
  return { open: false, text: `Cerrado · abre ${when}${at(state.time!)}` };
}

/** Aviso corto de los Premium: «hasta 22:00» / «cerrado · abre mañana 7:00». */
export function shortStatus(schedule: WeekSchedule, now: Date, note = ""): { open: boolean; text: string } {
  const state = openState(schedule, now);
  if (!state) return { open: false, text: "" };
  const day = state.inDays === 0 ? "" : state.inDays === 1 ? "mañana " : `el ${DAY_NAMES[state.day]} `;
  const text = state.open ? (state.time === null ? "24 horas" : `hasta ${state.time}`) : `cerrado · abre ${day}${state.time}`;
  return { open: state.open, text: note.trim() ? `${text} · ${note.trim()}` : text };
}

export const rangesText = (ranges: TimeRange[]): string => ranges.map((r) => `${shortTime(r.abre)} a ${shortTime(r.cierra)}`).join(" y ");

/** Consultorio: «Consulta hoy de 9:00 a 14:00 y de 16:00 a 19:00» mientras está abierto; si no, cuándo abre. */
export function consultationText(schedule: WeekSchedule, now: Date): { open: boolean; text: string } {
  const status = statusText(schedule, now);
  if (!status.open) return status;
  const today = schedule[Math.floor(weekMinute(now) / DAY)] ?? [];
  return today.length === 0 ? status : { open: true, text: `Consulta hoy de ${today.map((r) => `${shortTime(r.abre)} a ${shortTime(r.cierra)}`).join(" y de ")}` };
}

/** Resumen por grupos de días seguidos con el mismo horario: «Lunes a viernes · 9:00 a 18:00». */
export function scheduleLines(schedule: WeekSchedule): string[] {
  const lines: string[] = [];
  for (let day = 0; day < 7; ) {
    const text = rangesText(schedule[day] ?? []);
    let last = day;
    while (last + 1 < 7 && rangesText(schedule[last + 1] ?? []) === text) last++;
    if (text) {
      const days = last === day ? DAY_NAMES[day]! : last === day + 1 ? `${DAY_NAMES[day]} y ${DAY_NAMES[last]}` : `${DAY_NAMES[day]} a ${DAY_NAMES[last]}`;
      lines.push(`${capitalize(days)} · ${text}`);
    }
    day = last + 1;
  }
  return lines;
}

/** Semana con el mismo horario en los días indicados (0 = lunes). */
export function week(days: number[], ...ranges: [string, string][]): WeekSchedule {
  return Array.from({ length: 7 }, (_, day) => (days.includes(day) ? ranges.map(([abre, cierra]) => ({ abre, cierra })) : []));
}
