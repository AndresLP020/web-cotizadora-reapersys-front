"use client";

import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { InvitationCanvas } from "./canvas";
import { INVITATION_TEMPLATES } from "./catalog";
import { GALA_CATEGORIES, GALA_COMPOSITION_LABELS, GALA_TEMPLATES, type GalaCategory } from "./gala/catalog";

/** Tarjeta de la galería: la invitación animada, su nombre y sus botones. */
function GalleryCard({
  number,
  title,
  subtitle,
  detail,
  accent,
  label,
  demoHref,
  createHref,
  children,
}: {
  number: number;
  title: string;
  subtitle: string;
  detail: string;
  accent: string;
  label: string;
  demoHref: string;
  createHref: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col">
      <div className="overflow-hidden rounded-2xl border border-border bg-shade shadow-elevated">
        <InvitationCanvas label={label}>{children}</InvitationCanvas>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-3">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{String(number).padStart(2, "0")}</p>
          <h3 className="font-heading text-xl font-semibold text-navy">{title}</h3>
          <p className="mt-1 text-sm text-foreground-secondary">{subtitle}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-foreground-secondary">
            <span aria-hidden className="size-3 rounded-full border border-border" style={{ background: accent }} />
            {detail}
          </p>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2">
          <Button asChild variant="outline">
            <Link href={demoHref}>
              <Eye data-icon="inline-start" />
              Ver demo
              <span className="sr-only">: {title}</span>
            </Link>
          </Button>
          <Button asChild variant="brand">
            <Link href={createHref}>
              Usar esta
              <span className="sr-only">: {title}</span>
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </li>
  );
}

const GRID = "grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

type EventFilter = "fiestas" | GalaCategory;

/** Una tarjeta de la galería, de cualquiera de las dos familias de diseños. */
interface GalleryItem {
  slug: string;
  filter: EventFilter;
  title: string;
  subtitle: string;
  detail: string;
  accent: string;
  label: string;
  render: () => React.ReactNode;
}

const FILTERS: { id: EventFilter; label: string }[] = [...GALA_CATEGORIES, { id: "fiestas", label: "Fiestas" }];

const ITEMS: GalleryItem[] = [
  ...GALA_CATEGORIES.flatMap((c) =>
    GALA_TEMPLATES.filter((t) => t.category === c.id).map((t) => ({
      slug: t.slug,
      filter: c.id,
      title: t.name,
      subtitle: `${c.label} · ${GALA_COMPOSITION_LABELS[t.composition]}`,
      detail: t.countdown ? "Con cuenta regresiva" : "Animada",
      accent: t.accent,
      label: `Ejemplo de la invitación ${t.name} (${c.label})`,
      render: () => <t.Component content={t.sample} />,
    })),
  ),
  ...INVITATION_TEMPLATES.map((t) => ({
    slug: t.slug,
    filter: "fiestas" as const,
    title: t.style,
    subtitle: `Fiestas · ${t.occasion}`,
    detail: t.fonts,
    accent: t.colors[0] ?? "#000000",
    label: `Ejemplo de la invitación ${t.style}`,
    render: () => <t.Component content={t.sample} />,
  })),
];

const countOf = (filter: EventFilter) => ITEMS.filter((i) => i.filter === filter).length;

const CHIP = "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal";
const chipState = (active: boolean) => (active ? "border-navy bg-navy text-white" : "border-border bg-card text-navy hover:bg-mist");

/**
 * Galería de invitaciones con filtros por tipo de evento. Sin filtro elegido se muestran los 33 diseños
 * (25 de gala y 8 de fiesta); al tocar otra vez el filtro activo se vuelve a «Todos». Las invitaciones
 * solo se animan mientras están en pantalla (ver canvas.tsx).
 */
export function TemplateGallery() {
  const [filter, setFilter] = useState<EventFilter | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const items = filter ? ITEMS.filter((i) => i.filter === filter) : ITEMS;
  const activeLabel = FILTERS.find((f) => f.id === filter)?.label;

  /** Cambia el filtro y, si ya se había bajado por la galería, vuelve al inicio de los diseños. */
  const choose = (next: EventFilter | null) => {
    setFilter(next);
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={top} className="scroll-mt-[4.5rem]">
      {/* Barra de filtros: arriba de la galería y fija bajo el encabezado mientras se recorren los diseños. */}
      <div className="sticky top-[5.25rem] z-20 mb-10 rounded-2xl border border-border bg-card px-3 py-3 shadow-elevated sm:px-4">
        <div role="group" aria-label="Filtrar diseños por tipo de evento" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          <button type="button" aria-pressed={filter === null} onClick={() => choose(null)} className={cn(CHIP, chipState(filter === null))}>
            Todos <span className="text-xs opacity-70">{ITEMS.length}</span>
          </button>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => choose(filter === f.id ? null : f.id)}
              className={cn(CHIP, chipState(filter === f.id))}
            >
              {f.label} <span className="text-xs opacity-70">{countOf(f.id)}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-2 text-sm text-foreground-secondary">
          {filter ? `${items.length} diseños de ${activeLabel}` : `Todos los diseños (${items.length})`}
        </p>
      </div>

      <ul className={GRID}>
        {items.map((item, i) => (
          <GalleryCard
            key={item.slug}
            number={i + 1}
            title={item.title}
            subtitle={item.subtitle}
            detail={item.detail}
            accent={item.accent}
            label={item.label}
            demoHref={`/invitaciones/demo/${item.slug}`}
            createHref={`/invitaciones/crear/${item.slug}`}
          >
            {item.render()}
          </GalleryCard>
        ))}
      </ul>
    </div>
  );
}
