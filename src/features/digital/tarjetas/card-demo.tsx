"use client";

import { Suspense } from "react";
import { PhoneMockup } from "../phone-mockup";
import { getCardDesign } from "./registry";
import { downloadPreviewVCard } from "./save-contact";
import type { CardSlug } from "./types";
import { CardCanvas, CardFace, CardPage } from "./views";

/** Demo de un diseño con sus datos de ejemplo: tarjeta (frente y reverso) y página con «Simular toque NFC». */
export function CardDemo({ slug }: { slug: CardSlug }) {
  const design = getCardDesign(slug)!;
  const page = <CardPage slug={slug} content={design.defaults} cover sample onSave={() => void downloadPreviewVCard(design.defaults)} />;
  return (
    <Suspense>
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="mx-auto w-full max-w-md space-y-6 max-lg:order-2">
          <figure>
            <figcaption className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Frente</figcaption>
            <CardFace slug={slug} content={design.defaults} side="front" shadow />
          </figure>
          <figure>
            <figcaption className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Reverso</figcaption>
            <CardFace slug={slug} content={design.defaults} side="back" shadow />
          </figure>
          <p className="text-sm text-muted-foreground">{design.material}</p>
        </div>
        <div className="mx-auto w-full max-w-[340px]">
          <PhoneMockup width={340} interactive label={`Página de contacto de ejemplo: ${design.name}`}>
            <div className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none]">{page}</div>
          </PhoneMockup>
        </div>
      </div>
    </Suspense>
  );
}

/** Lienzo de 970×844 con los textos literales del archivo aprobado (scripts/tarjetas-nfc/comparar.mjs). */
export function ReferenceCanvas({ slug }: { slug: CardSlug }) {
  const design = getCardDesign(slug)!;
  return (
    <Suspense>
      <CardCanvas slug={slug} content={design.defaults} cover sample material={design.material} statusOverride={design.referenceStatus} onSave={() => void downloadPreviewVCard(design.defaults)} />
    </Suspense>
  );
}
