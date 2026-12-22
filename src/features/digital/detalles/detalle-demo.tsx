"use client";

import { DetallePlayer } from "./detalle-player";
import { buildContent, getDetalleDesign } from "./registry";

/**
 * Un detalle con sus textos de ejemplo, a pantalla completa. `referencia`: con los textos exactos del archivo
 * aprobado (lo usa scripts/detalles-digitales/comparar.mjs).
 */
export function DetalleDemo({ slug, referencia = false }: { slug: string; referencia?: boolean }) {
  const design = getDetalleDesign(slug);
  if (!design) return null;
  return <DetallePlayer slug={design.slug} content={buildContent(design, {}, [], referencia ? "reference" : "defaults")} sample className="h-full" />;
}
