import { getTemplate } from "./plantillas/catalog";
import { fechaLarga, formatDate, oneLine } from "./plantillas/format";
import { GALA_CATEGORIES, getGalaTemplate } from "./plantillas/gala/catalog";
import { horaH } from "./plantillas/gala/format";
import type { GalaContent } from "./plantillas/gala/types";
import type { InvitationContent, TemplateId } from "./plantillas/types";

/** Datos de una invitación de cualquiera de las dos familias de diseños. */
export type InvitationData =
  | { family: "fiesta"; template: TemplateId; content: InvitationContent }
  | { family: "gala"; template: string; content: GalaContent };

const galaLabel = (c: GalaContent) => GALA_CATEGORIES.find((k) => k.id === c.tipoEvento)?.label ?? "";

/** El evento en singular, para títulos. */
export const GALA_EVENT_NAME: Record<GalaContent["tipoEvento"], string> = {
  boda: "Boda",
  xv: "XV años",
  bautizo: "Bautizo",
  presentacion: "Presentación",
  cumpleanos: "Cumpleaños",
};

/** «Ana · cumple 30», «Valeria & Andrés · Bodas» */
export function invitationTitle(i: InvitationData): string {
  if (i.family === "gala") return oneLine([i.content.nombres, GALA_EVENT_NAME[i.content.tipoEvento]].filter(Boolean).join(" · "));
  return oneLine([i.content.festejado, i.content.eventoTitulo].filter(Boolean).join(" · "));
}

/** Nombre del diseño («Neón retro 80s», «Arco floral azul · Bodas»). */
export function designName(i: InvitationData): string {
  if (i.family === "gala") {
    const t = getGalaTemplate(i.template);
    return t ? `${t.name} · ${galaLabel(i.content)}` : i.template;
  }
  return getTemplate(i.template)?.style ?? `Plantilla ${i.template}`;
}

/** Lugar principal: el primero con datos. */
export function mainPlace(i: InvitationData): string {
  if (i.family === "gala") return i.content.eventos.find((e) => e.lugar)?.lugar ?? "";
  return i.content.lugar;
}

/** «Sábado 15 de mayo · 17:00 h · Parroquia San Juan» */
export function invitationWhen(i: InvitationData): string {
  return [formatDate(i.content.fecha, fechaLarga), i.family === "gala" ? horaH(i.content.hora) : `${i.content.hora} h`, mainPlace(i)].filter(Boolean).join(" · ");
}
