"use client";

import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvitationCanvas } from "./canvas";
import { INVITATION_TEMPLATES } from "./catalog";
import { GALA_CATEGORIES, GALA_COMPOSITION_LABELS, GALA_TEMPLATES } from "./gala/catalog";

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

/**
 * Galería de invitaciones por tipo de evento: fiestas (8 diseños) y gala (bodas, XV años, bautizos,
 * presentaciones y cumpleaños de gala; 5 diseños cada uno). Solo se montan las de la pestaña activa.
 */
export function TemplateGallery() {
  return (
    <Tabs defaultValue="fiestas" className="gap-10">
      <TabsList aria-label="Tipo de evento" className="h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
        {[{ id: "fiestas", label: "Fiestas" }, ...GALA_CATEGORIES].map((c) => (
          <TabsTrigger
            key={c.id}
            value={c.id}
            className="h-10 flex-none rounded-full border border-border bg-card px-5 text-sm data-[state=active]:border-navy data-[state=active]:bg-navy data-[state=active]:text-white"
          >
            {c.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="fiestas">
        <ul className={GRID}>
          {INVITATION_TEMPLATES.map((t) => {
            const { Component } = t;
            return (
              <GalleryCard
                key={t.slug}
                number={t.id}
                title={t.style}
                subtitle={t.occasion}
                detail={t.fonts}
                accent={t.colors[0]}
                label={`Ejemplo de la invitación ${t.style}`}
                demoHref={`/invitaciones/demo/${t.slug}`}
                createHref={`/invitaciones/crear/${t.slug}`}
              >
                <Component content={t.sample} />
              </GalleryCard>
            );
          })}
        </ul>
      </TabsContent>

      {GALA_CATEGORIES.map((c) => (
        <TabsContent key={c.id} value={c.id}>
          <ul className={GRID}>
            {GALA_TEMPLATES.filter((t) => t.category === c.id).map((t, i) => {
              const { Component } = t;
              return (
                <GalleryCard
                  key={t.slug}
                  number={i + 1}
                  title={t.name}
                  subtitle={GALA_COMPOSITION_LABELS[t.composition]}
                  detail={t.countdown ? "Con cuenta regresiva" : c.label}
                  accent={t.accent}
                  label={`Ejemplo de la invitación ${t.name} (${c.label})`}
                  demoHref={`/invitaciones/demo/${t.slug}`}
                  createHref={`/invitaciones/crear/${t.slug}`}
                >
                  <Component content={t.sample} />
                </GalleryCard>
              );
            })}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}
