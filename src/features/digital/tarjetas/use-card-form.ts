"use client";

import { useEffect, useRef, useState } from "react";
import type { FieldErrors } from "../order-contact";
import type { NewPhoto } from "./cards-client";
import { checkPresentation, preparePhoto } from "./photos";
import type { CardContent, CardPhotos, PhotoSlot } from "./types";

/** Estado del editor: contenido, fotos (guardadas o recién elegidas) y problemas por campo. */
export function useCardForm(initial: CardContent, saved: CardPhotos = {}) {
  const [content, setContent] = useState(initial);
  const [photos, setPhotos] = useState<CardPhotos>(saved);
  const [files, setFiles] = useState<Partial<Record<PhotoSlot, Blob>>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const change = (patch: Partial<CardContent>) => {
    setContent((c) => ({ ...c, ...patch }));
    // Al corregir un campo se quita su aviso; las listas (accesos, sección) revisan todo al volver a enviar.
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch)) {
        for (const known of Object.keys(next)) if (known === key || known.startsWith(`${key}-`) || (key === "seccionItems" && known === "seccion")) delete next[known];
      }
      return next;
    });
  };
  const choosePhoto = async (slot: PhotoSlot, file: File | null) => {
    const key = `foto-${slot}`;
    if (!file) {
      setPhotos((p) => ({ ...p, [slot]: undefined }));
      setFiles((f) => ({ ...f, [slot]: undefined }));
      return;
    }
    try {
      const blob = slot === "presentacion" ? await checkPresentation(file) : await preparePhoto(file);
      const url = URL.createObjectURL(blob);
      urls.current.push(url);
      setPhotos((p) => ({ ...p, [slot]: url }));
      setFiles((f) => ({ ...f, [slot]: blob }));
      setErrors((e) => ({ ...e, [key]: undefined }));
    } catch (error) {
      setErrors((e) => ({ ...e, [key]: error instanceof Error ? error.message : "No se pudo leer el archivo." }));
    }
  };
  const newPhotos = (): NewPhoto[] => (Object.entries(files) as [PhotoSlot, Blob | undefined][]).flatMap(([slot, file]) => (file ? [{ slot, file }] : []));
  /** Espacios con una foto guardada que no se cambió ni se quitó. */
  const keptSlots = (): PhotoSlot[] => (Object.keys(photos) as PhotoSlot[]).filter((slot) => photos[slot] && !files[slot]);
  const markSaved = () => setFiles({});

  return { content, photos, errors, setErrors, setContent, change, choosePhoto, newPhotos, keptSlots, markSaved };
}

/** Lleva el foco al primer campo con problema. Devuelve si había alguno. */
export function focusFirstError(prefix: string, errors: FieldErrors): boolean {
  const keys = Object.keys(errors).filter((k) => errors[k]);
  if (keys.length === 0) return false;
  // El orden de la página, no el de la validación.
  const fields = keys.map((k) => document.getElementById(`${prefix}-${k}`)).filter((el): el is HTMLElement => el !== null);
  fields.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  fields[0]?.focus();
  return true;
}
