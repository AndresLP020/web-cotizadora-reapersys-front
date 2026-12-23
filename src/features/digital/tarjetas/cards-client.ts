import { apiFetch } from "@/lib/api-client";
import type { ApiCard } from "./cards";
import type { CardContent, PhotoSlot } from "./types";

/* Llamadas del navegador a la API de tarjetas: visitas y edición con el enlace privado. */

export interface EditableCard extends ApiCard {
  status: "published" | "paused";
  visits: { nfc: number; link: number };
}

const withKey = (key: string) => ({ "X-Host-Key": key });

export const getCardForEdit = (slug: string, key: string) => apiFetch<EditableCard>(`/nfc-cards/${slug}/edit`, { headers: withKey(key), cache: "no-store" });

export interface NewPhoto {
  slot: PhotoSlot;
  file: Blob;
}

/** Agrega las fotos al formulario; el orden coincide con `photoSlots` del JSON. */
export function appendPhotos(form: FormData, photos: NewPhoto[]) {
  for (const { slot, file } of photos) form.append("photos", file, slot === "presentacion" ? "presentacion.pdf" : `${slot}.jpg`);
}

export function saveCard(slug: string, key: string, data: { content: CardContent; keep: PhotoSlot[]; photos: NewPhoto[]; share: Blob | null }) {
  const form = new FormData();
  form.append("payload", JSON.stringify({ content: data.content, keep: data.keep, photoSlots: data.photos.map((p) => p.slot) }));
  appendPhotos(form, data.photos);
  if (data.share) form.append("share", data.share, "compartir.png");
  return apiFetch<ApiCard>(`/nfc-cards/${slug}/edit`, { method: "PUT", headers: withKey(key), form });
}

/** Cuenta la visita sin estorbar: si falla, la página funciona igual. */
export function sendVisit(slug: string, source: "nfc" | "link") {
  void apiFetch<void>(`/nfc-cards/${slug}/visits`, { method: "POST", json: { source }, keepalive: true, credentials: "omit" }).catch(() => undefined);
}

export const cardUrl = (slug: string) => `${window.location.origin}/t/${slug}`;
export const cardEditUrl = (slug: string, key: string) => `${cardUrl(slug)}/editar?key=${encodeURIComponent(key)}`;
