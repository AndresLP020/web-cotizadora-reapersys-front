"use client";

import { FileText, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PHOTO_TYPES } from "../labels";

/** Botón para subir una foto con su vista previa; `compact` para las fotos de los elementos de una lista. */
export function PhotoInput({ id, label, src, error, compact = false, onPick }: { id: string; label: string; src: string | undefined; error?: string; compact?: boolean; onPick: (file: File | null) => void }) {
  return (
    <div className={compact ? "relative size-11 shrink-0" : "relative"}>
      <label
        htmlFor={id}
        title={compact ? label : undefined}
        className={cn(
          "grid cursor-pointer place-items-center overflow-hidden border border-dashed border-deep/30 bg-white text-deep-muted focus-within:border-nfc-deep hover:border-nfc-deep hover:text-nfc-deep",
          compact ? "size-11 rounded-lg" : "size-28 rounded-xl",
        )}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- foto elegida en el navegador o servida por la API
          <img src={src} alt={`${label} elegida`} className="size-full object-cover" />
        ) : (
          <ImagePlus className={compact ? "size-5" : "size-6"} aria-hidden />
        )}
        <span className="sr-only">{src ? `Cambiar ${label}` : `Subir ${label}`}</span>
        <FileField id={id} accept={PHOTO_TYPES.join(",")} error={error} onPick={onPick} />
      </label>
      {src && (
        <button type="button" onClick={() => onPick(null)} aria-label={`Quitar ${label}`} className={cn("absolute -top-2 -right-2 grid place-items-center rounded-full bg-deep text-white", compact ? "size-6" : "size-8")}>
          <X className={compact ? "size-3" : "size-4"} aria-hidden />
        </button>
      )}
    </div>
  );
}

/** Presentación en PDF que se descarga desde la página. */
export function PdfInput({ id, src, error, onPick }: { id: string; src: string | undefined; error?: string; onPick: (file: File | null) => void }) {
  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-deep">Presentación en PDF</span>
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={id}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-deep/30 bg-white px-4 text-sm font-medium text-deep focus-within:border-nfc-deep hover:border-nfc-deep"
        >
          <FileText className="size-4" aria-hidden />
          {src ? "Cambiar PDF" : "Subir PDF"}
          <FileField id={id} accept="application/pdf" error={error} onPick={onPick} />
        </label>
        {src && (
          <>
            <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-medium text-nfc-deep hover:underline">
              Ver archivo
            </a>
            <button type="button" onClick={() => onPick(null)} className="inline-flex min-h-11 items-center text-sm font-medium text-deep-muted hover:text-deep">
              Quitar
            </button>
          </>
        )}
      </div>
      <p className="text-sm text-deep-muted">Hasta 10 MB. Sin archivo, el botón de descarga no aparece en tu página.</p>
    </div>
  );
}

function FileField({ id, accept, error, onPick }: { id: string; accept: string; error?: string; onPick: (file: File) => void }) {
  return (
    <input
      id={id}
      type="file"
      accept={accept}
      className="sr-only"
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onPick(file);
        e.target.value = "";
      }}
    />
  );
}
