import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { GalaEditor } from "@/features/presentaciones/invitaciones/editor/gala-editor";
import { InvitationEditor } from "@/features/presentaciones/invitaciones/editor/invitation-editor";
import { INVITATION_TEMPLATES, getTemplate } from "@/features/presentaciones/invitaciones/plantillas/catalog";
import { invitationFontsClassName } from "@/features/presentaciones/invitaciones/plantillas/fonts";
import { GALA_CATEGORIES, GALA_TEMPLATES, getGalaTemplate } from "@/features/presentaciones/invitaciones/plantillas/gala/catalog";
import { getInvitationMonthlyCents } from "@/services/invitation-pricing";
import { getPublicSettings } from "@/services/public-settings";

export function generateStaticParams() {
  return [...INVITATION_TEMPLATES, ...GALA_TEMPLATES].map((t) => ({ plantilla: t.slug }));
}

/** Diseño elegido: de fiesta o de gala (con su tipo de evento). */
function designOf(slug: string): { name: string; kind: "fiesta" | "gala"; slug: string } | null {
  const party = getTemplate(slug);
  if (party) return { name: party.style, kind: "fiesta", slug: party.slug };
  const gala = getGalaTemplate(slug);
  if (!gala) return null;
  const category = GALA_CATEGORIES.find((c) => c.id === gala.category)?.label ?? "";
  return { name: `${gala.name} (${category})`, kind: "gala", slug: gala.slug };
}

export async function generateMetadata({ params }: PageProps<"/invitaciones/crear/[plantilla]">): Promise<Metadata> {
  const { plantilla } = await params;
  const d = designOf(plantilla);
  return d
    ? { title: `Crea tu invitación ${d.name}`, description: `Personaliza la invitación animada «${d.name}» y compártela por WhatsApp.`, alternates: { canonical: `/invitaciones/crear/${d.slug}` } }
    : { title: "Diseño no encontrado", robots: { index: false } };
}

export default function CreateInvitationPage({ params }: PageProps<"/invitaciones/crear/[plantilla]">) {
  return (
    <section className="bg-tint pt-28 pb-20 sm:pt-32">
      <Container className={invitationFontsClassName}>
        <Link href="/invitaciones#disenos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden /> Todos los diseños
        </Link>
        <h1 className="font-heading text-4xl font-semibold text-navy sm:text-5xl">Crea tu invitación</h1>
        {/* El diseño depende del enlace: se resuelve dentro de Suspense (navegación instantánea). */}
        <Suspense fallback={<div className="mt-3 h-7 max-w-md animate-pulse rounded bg-mist" />}>
          <Editor params={params} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Editor({ params }: { params: PageProps<"/invitaciones/crear/[plantilla]">["params"] }) {
  const { plantilla } = await params;
  const d = designOf(plantilla);
  if (!d) notFound();
  const [monthlyCents, settings] = await Promise.all([getInvitationMonthlyCents(), getPublicSettings()]);
  const request = { monthlyCents, privacyNoticeAvailable: settings.privacyNotice.published };
  return (
    <>
      <p className="mt-3 max-w-2xl text-lg text-foreground-secondary">
        Diseño <strong className="text-navy">{d.name}</strong>. Escribe los datos de tu evento: la vista previa cambia al momento.
      </p>
      <div className="mt-10">{d.kind === "gala" ? <GalaEditor templateSlug={d.slug} {...request} /> : <InvitationEditor templateSlug={d.slug} {...request} />}</div>
    </>
  );
}
