import { type InvitationData, invitationTitle } from "./invitation-info";
import type { GalaContent, GalaEvent } from "./plantillas/gala/types";
import type { InvitationContent } from "./plantillas/types";

/** La Ciudad de México no tiene horario de verano desde 2022: UTC−6 todo el año. */
const MX_OFFSET_HOURS = 6;

function parts(fecha: string, hora: string) {
  const [y, m, d] = fecha.split("-").map(Number);
  const [h, min] = hora.split(":").map(Number);
  return { y: y!, m: m!, d: d!, h: h!, min: min! };
}

/** Fecha y hora local del evento → instante UTC. */
export function eventStart(c: Pick<InvitationContent, "fecha" | "hora">): Date {
  const p = parts(c.fecha, c.hora);
  return new Date(Date.UTC(p.y, p.m - 1, p.d, p.h + MX_OFFSET_HOURS, p.min));
}

/** Término: la hora indicada (si es menor que la de inicio, al día siguiente) o 3 horas después del inicio. */
export function eventEnd(c: Pick<InvitationContent, "fecha" | "hora" | "horaFin">): Date {
  const start = eventStart(c);
  if (!/^\d{2}:\d{2}$/.test(c.horaFin)) return new Date(start.getTime() + 3 * 3_600_000);
  let end = eventStart({ fecha: c.fecha, hora: c.horaFin });
  if (end <= start) end = new Date(end.getTime() + 86_400_000);
  return end;
}

const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

interface IcsEvent {
  uid: string;
  start: Date;
  end: Date;
  summary: string;
  location: string;
  description: string;
}

function vcalendar(events: IcsEvent[], url: string): string {
  const stamp = icsDate(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ReaperSys//Invitaciones digitales//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...events.flatMap((e) => [
      "BEGIN:VEVENT",
      `UID:${e.uid}@invitaciones.reapersys`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(e.start)}`,
      `DTEND:${icsDate(e.end)}`,
      `SUMMARY:${icsText(e.summary)}`,
      ...(e.location ? [`LOCATION:${icsText(e.location)}`] : []),
      `DESCRIPTION:${icsText([e.description, url].filter(Boolean).join("\n"))}`,
      `URL:${url}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}

/**
 * Bloques de evento de una invitación de gala con su horario: cada uno empieza a su hora (o a la hora
 * principal) y termina cuando empieza el siguiente, o 4 horas después si es el último.
 */
export function galaSchedule(c: GalaContent): { event: GalaEvent; index: number; start: Date; end: Date }[] {
  const list = c.eventos
    .map((event, index) => ({ event, index }))
    .filter(({ event, index }) => event.etiqueta || event.lugar || event.hora || index === 0)
    .map(({ event, index }) => ({ event, index, start: eventStart({ fecha: c.fecha, hora: event.hora || c.hora }) }));
  return list.map((e, i) => {
    const next = list[i + 1]?.start;
    return { ...e, end: next && next > e.start ? next : new Date(e.start.getTime() + 4 * 3_600_000) };
  });
}

/**
 * Archivo .ics (RFC 5545) de la invitación. Las de gala llevan un evento por bloque (ceremonia, recepción…);
 * `only` elige uno solo (índice del bloque).
 */
export function buildIcs(slug: string, invitation: InvitationData, url: string, only?: number): string {
  const title = invitationTitle(invitation);
  if (invitation.family === "fiesta") {
    const c = invitation.content;
    return vcalendar(
      [{ uid: slug, start: eventStart(c), end: eventEnd(c), summary: title, location: [c.lugar, c.direccion].filter(Boolean).join(", "), description: c.notaExtra }],
      url,
    );
  }
  const c = invitation.content;
  const events = galaSchedule(c)
    .filter((e) => only === undefined || e.index === only)
    .map(({ event, index, start, end }) => ({
      uid: `${slug}-${index + 1}`,
      start,
      end,
      summary: event.etiqueta ? `${title} · ${event.etiqueta}` : title,
      location: [event.lugar, event.direccion].filter(Boolean).join(", "),
      description: c.vestimenta ? `Vestimenta: ${c.vestimenta}` : "",
    }));
  return vcalendar(events, url);
}

/** Búsqueda del lugar en Google Maps. */
export function mapsUrl(c: Pick<InvitationContent, "lugar" | "direccion">): string | null {
  const q = [c.lugar, c.direccion].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}
