import { ArrowLeft } from "lucide-react";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { INVITATION_TEMPLATES, getTemplate } from "@/features/presentaciones/invitaciones/plantillas/catalog";
import { GALA_CATEGORIES, GALA_TEMPLATES, getGalaTemplate } from "@/features/presentaciones/invitaciones/plantillas/gala/catalog";
import { TemplateDemo } from "@/features/presentaciones/invitaciones/plantillas/template-demo";
import { invitationFontsClassName } from "@/features/presentaciones/invitaciones/plantillas/fonts";

/* Demo a pantalla completa de una plantilla animada, con sus textos de ejemplo. */

export function generateStaticParams() {
  return [...INVITATION_TEMPLATES, ...GALA_TEMPLATES].map((t) => ({ slug: t.slug }));
}

/** Nombre visible de un diseño (fiesta o gala). */
function designName(slug: string): string | null {
  const party = getTemplate(slug);
  if (party) return party.style;
  const gala = getGalaTemplate(slug);
  if (!gala) return null;
  return `${gala.name} · ${GALA_CATEGORIES.find((c) => c.id === gala.category)?.label ?? ""}`;
}

/** Página de pantalla completa que suele abrirse desde un enlace compartido: no aplica la validación de navegación instantánea. */
export const instant = false;

export const viewport: Viewport = { themeColor: "#0B0B10", colorScheme: "dark" };

export async function generateMetadata({ params }: PageProps<"/invitaciones/demo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = designName(slug);
  if (!name) return { title: "Diseño no encontrado", robots: { index: false } };
  return {
    title: `Demo: invitación ${name}`,
    description: `Así se ve la invitación digital animada «${name}». Personalízala con los datos de tu evento.`,
    alternates: { canonical: `/invitaciones/demo/${slug}` },
  };
}

/** Barra superior: volver a la galería y el nombre del diseño. */
function TopBar({ name }: { name?: string }) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
      {/* Carga completa para que el navegador lleve directo al ancla #disenos. */}
      <a href="/invitaciones#disenos" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-white/80 hover:text-white">
        <ArrowLeft className="size-4" aria-hidden /> Todos los diseños
      </a>
      {name && <h1 className="truncate text-sm font-normal text-white/70">{name}</h1>}
    </div>
  );
}

export default function TemplateDemoPage({ params }: PageProps<"/invitaciones/demo/[slug]">) {
  return (
    <main className={`${invitationFontsClassName} flex h-dvh flex-col bg-[#0B0B10] text-white`}>
      {/* El diseño depende del enlace: se resuelve dentro de Suspense (navegación instantánea). */}
      <Suspense fallback={<TopBar />}>
        <Demo params={params} />
      </Suspense>
    </main>
  );
}

async function Demo({ params }: { params: PageProps<"/invitaciones/demo/[slug]">["params"] }) {
  const { slug } = await params;
  const name = designName(slug);
  if (!name) notFound();
  return (
    <>
      <TopBar name={name} />
      <div className="min-h-0 flex-1 px-3 pb-4">
        <TemplateDemo slug={slug} />
      </div>
    </>
  );
}
