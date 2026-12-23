"use client";

import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiAssetUrl } from "@/services/digital";
import type { PublicNfcDesign } from "@/types/digital";
import { NfcCardFace } from "../nfc-visuals";
import { PremiumBadge } from "./premium-badge";
import { CATEGORY_LABELS, demoPath, getCardDesign, premiumOf, thumbnailPath } from "./registry";
import type { CardCategory } from "./types";

export type CardFilter = "todos" | "premium" | CardCategory;
const FILTERS: [CardFilter, string][] = [["todos", "Todos"], ["premium", "Premium"], ...(Object.entries(CATEGORY_LABELS) as [CardCategory, string][])];
/** Filtro de la URL (?tipo=); uno desconocido muestra todos. */
export const parseFilter = (value: string | null): CardFilter => FILTERS.find(([key]) => key === value)?.[0] ?? "todos";

/** Catálogo de tarjetas NFC: miniatura de la tarjeta y demo de la página, con filtro por tipo. */
export function NfcGallery({
  designs,
  selected,
  filter,
  onFilter,
  onSelect,
}: {
  designs: PublicNfcDesign[];
  selected: string;
  filter: CardFilter;
  onFilter: (filter: CardFilter) => void;
  onSelect: (slug: string) => void;
}) {
  const shown = designs.filter((d) => filter === "todos" || (filter === "premium" ? d.nivel === "premium" : getCardDesign(d.slug)?.category === filter));
  const hasSite = designs.some((d) => getCardDesign(d.slug));
  return (
    <div className="mt-8">
      {hasSite && (
        <div role="group" aria-label="Filtrar diseños" className="flex flex-wrap gap-2">
          {FILTERS.filter(([value]) => value !== "premium" || designs.some((d) => d.nivel === "premium")).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => onFilter(value)}
              className={cn(
                "h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                filter === value ? "border-deep bg-deep text-white" : "border-paper-line bg-white text-deep hover:border-deep/40",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((d) => {
          const site = getCardDesign(d.slug);
          const active = d.slug === selected;
          const premium = site && designs.find((other) => other.slug === premiumOf(site.slug)?.slug);
          const demo = site ? demoPath(site.slug) : d.demoUrl;
          return (
            <li key={d.slug} className="min-w-0">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(d.slug)}
                className={cn("relative block w-full overflow-hidden rounded-[14px] text-left outline-offset-4 transition-transform hover:-translate-y-0.5 motion-reduce:transform-none", active && "ring-2 ring-deep ring-offset-4 ring-offset-paper")}
              >
                {site ? (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura ya optimizada (scripts/tarjetas-nfc/miniaturas.mjs)
                  <img src={thumbnailPath(site.slug)} alt="" width={690} height={435} loading="lazy" className="block h-auto w-full rounded-[14px] border border-black/5" />
                ) : (
                  <Fitted design={d} />
                )}
                {d.nivel === "premium" && <PremiumBadge className="absolute top-2.5 right-2.5" />}
                <span className="sr-only">Elegir el diseño {d.name}</span>
              </button>
              <div className="mt-2.5 flex min-h-11 items-center justify-between gap-2">
                <p aria-hidden className="min-w-0 truncate text-sm font-semibold text-deep">
                  {d.name}
                </p>
                {demo && (
                  <a href={demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-nfc-deep hover:underline">
                    Demo
                    <ExternalLink className="size-3.5" aria-hidden />
                    <span className="sr-only">de {d.name} (se abre en otra pestaña)</span>
                  </a>
                )}
              </div>
              {premium && (
                <button type="button" onClick={() => onSelect(premium.slug)} className="-mt-1 inline-flex min-h-11 items-center text-left text-xs font-medium text-deep-muted underline-offset-4 hover:text-deep hover:underline">
                  También disponible en Premium
                  <span className="sr-only">: {premium.name}</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Los diseños de siempre se dibujan a un ancho fijo: se ajustan a la celda con una consulta de contenedor. */
function Fitted({ design }: { design: PublicNfcDesign }) {
  return (
    <span aria-hidden className="block aspect-[460/290] w-full overflow-hidden rounded-[14px] [container-type:inline-size]">
      <span className="block origin-top-left" style={{ width: 280, transform: "scale(calc(100cqw / 280px))" }}>
        <NfcCardFace width={280} colors={design.colors} side="front" frontImage={apiAssetUrl(design.frontImagePath)} />
      </span>
    </span>
  );
}
