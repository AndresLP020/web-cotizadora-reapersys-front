import type { ContactValues } from "@/features/digital/order-contact";
import { apiFetch } from "@/lib/api-client";
import type { InvitationData } from "./invitation-info";
import type { GalaContent } from "./plantillas/gala/types";
import type { InvitationContent, TemplateId } from "./plantillas/types";

/** Llamadas del navegador a la API de invitaciones (editor, confirmación y panel del anfitrión). */

/** Invitación pedida: su enlace (abre cuando el equipo la activa), la clave del anfitrión y el folio. */
export interface RequestedInvitation {
  slug: string;
  hostKey: string;
  reference: string;
}

const contactOf = (c: ContactValues) => ({ name: c.name.trim(), email: c.email.trim(), phone: c.phone.trim(), consent: c.consent, ...(c.website ? { website: c.website } : {}) });

export function createInvitation(template: TemplateId, content: InvitationContent, contact: ContactValues) {
  return apiFetch<RequestedInvitation>("/invitations", { method: "POST", json: { template, content, contact: contactOf(contact) } });
}

/** Alta de una invitación de gala; `slug` es el enlace personalizado (opcional). */
export function createGalaInvitation(plantilla: string, content: GalaContent, slug: string | null, contact: ContactValues) {
  return apiFetch<RequestedInvitation>("/invitations/gala", { method: "POST", json: { gala: { plantilla, ...content }, slug, contact: contactOf(contact) } });
}

export interface RsvpInput {
  name: string;
  attending: boolean;
  guests: number;
  message: string;
  /** Campo trampa para bots (siempre vacío). */
  website: string;
}

export function sendRsvp(slug: string, input: RsvpInput) {
  return apiFetch<{ received: true }>(`/invitations/${slug}/rsvp`, { method: "POST", json: input });
}

export interface HostRsvp {
  id: string;
  name: string;
  attending: boolean;
  guests: number;
  message: string;
  createdAt: string;
}

export interface HostView {
  invitation: InvitationData & { slug: string };
  status: "draft" | "published";
  totals: { responses: number; attending: number; declined: number; attendees: number };
  rsvps: HostRsvp[];
}

export function getHostView(slug: string, key: string) {
  return apiFetch<HostView>(`/invitations/${slug}/host`, { headers: { "X-Host-Key": key }, cache: "no-store" });
}

/** Enlaces públicos de una invitación (dominio del sitio actual). */
export const invitationUrl = (slug: string) => `${window.location.origin}/i/${slug}`;
export const hostPanelUrl = (slug: string, key: string) => `${window.location.origin}/panel/${slug}?key=${encodeURIComponent(key)}`;
