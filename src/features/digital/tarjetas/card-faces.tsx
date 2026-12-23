"use client";

import { type Ref, Suspense, useImperativeHandle, useRef } from "react";
import { cardFontsClassName } from "./fonts";
import { renderShareImage } from "./render";
import type { CardContent, CardSlug } from "./types";
import { CardFace, loadDesign, type Side } from "./views";

export interface CardFacesHandle {
  /** Elemento .tn-card de una cara, para pintarlo con render.ts. */
  face: (side: Side) => HTMLElement;
  /** Imagen para compartir con el frente de la tarjeta; null si el navegador no pudo generarla. */
  share: () => Promise<Blob | null>;
}

/**
 * Las dos caras fuera de la pantalla, a su tamaño de diseño: de aquí salen el archivo de impresión y la imagen para
 * compartir, sin depender de lo que se esté viendo.
 */
export function CardFaces({ slug, content, ref }: { slug: CardSlug; content: CardContent; ref: Ref<CardFacesHandle> }) {
  const host = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => {
    const face = (side: Side) => {
      const card = host.current?.querySelector<HTMLElement>(`[data-cara="${side}"] .tn-card`);
      if (!card) throw new Error("La tarjeta todavía se está cargando; inténtalo de nuevo.");
      return card;
    };
    return {
      face,
      share: async () => {
        try {
          return await renderShareImage(face("front"), (await loadDesign(slug)).canvas);
        } catch {
          return null;
        }
      },
    };
  }, [slug]);
  return (
    <div ref={host} aria-hidden inert className={`${cardFontsClassName} pointer-events-none fixed top-0 -left-[9999px] w-[460px]`}>
      <Suspense>
        {(["front", "back"] as const).map((side) => (
          <div key={side} data-cara={side}>
            <CardFace slug={slug} content={content} side={side} rounded={false} />
          </div>
        ))}
      </Suspense>
    </div>
  );
}
