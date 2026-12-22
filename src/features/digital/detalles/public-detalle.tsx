"use client";

import { DetallePlayer } from "./detalle-player";
import type { PublicDetalle } from "./detalles";
import { buildContent, getDetalleDesign } from "./registry";

/** Detalle publicado (/d/[slug]): portada → al tocar se abre la sorpresa → «Ver de nuevo». */
export function PublicDetalleView({ detalle }: { detalle: PublicDetalle }) {
  const design = getDetalleDesign(detalle.template);
  if (!design) return null;
  const content = buildContent(design, detalle.fields, detalle.photos, "empty");
  return (
    <main className="h-dvh w-full bg-black">
      <h1 className="sr-only">Un detalle para ti</h1>
      <DetallePlayer slug={design.slug} content={content} songUrl={detalle.audio} />
    </main>
  );
}
