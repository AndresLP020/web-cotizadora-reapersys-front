import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { CardOrder } from "@/features/digital/tarjetas/card-order";
import { PremiumBadge } from "@/features/digital/tarjetas/premium-badge";
import { CARD_DESIGNS, getCardDesign } from "@/features/digital/tarjetas/registry";
import { getNfcPricing } from "@/services/digital";
import { getPublicSettings } from "@/services/public-settings";

/* Editor de una tarjeta NFC que dibuja el sitio: datos, vista previa en vivo y pedido. */

export function generateStaticParams() {
  return CARD_DESIGNS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/tarjetas-nfc/personalizar/[slug]">): Promise<Metadata> {
  const design = getCardDesign((await params).slug);
  if (!design) return { title: "Diseño no encontrado", robots: { index: false } };
  return {
    title: `Personaliza tu tarjeta NFC: ${design.name}`,
    description: `Escribe tus datos y mira al momento cómo quedan tu tarjeta NFC «${design.name}» y su página de contacto.`,
    alternates: { canonical: `/tarjetas-nfc/personalizar/${design.slug}` },
  };
}

export default function PersonalizeCardPage({ params }: PageProps<"/tarjetas-nfc/personalizar/[slug]">) {
  return (
    <section className="bg-paper pt-28 pb-24 text-deep sm:pt-32">
      <Container>
        {/* El diseño depende del enlace: se resuelve dentro de Suspense (navegación instantánea). */}
        <Suspense fallback={<div className="h-[800px] animate-pulse rounded-[28px] bg-white" />}>
          <Personalize params={params} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Personalize({ params }: { params: PageProps<"/tarjetas-nfc/personalizar/[slug]">["params"] }) {
  const design = getCardDesign((await params).slug);
  if (!design) notFound();
  const [pricing, settings] = await Promise.all([getNfcPricing(), getPublicSettings()]);
  return (
    <>
      {/* Carga completa para que el navegador lleve directo al ancla del catálogo. */}
      <a href={`/tarjetas-nfc?diseno=${design.slug}#disena`} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-deep-muted hover:text-deep">
        <ArrowLeft className="size-4" aria-hidden />
        Cambiar de diseño
      </a>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Personaliza tu tarjeta</h1>
      <p className="mt-3 max-w-2xl text-deep-muted">
        Diseño <strong className="font-semibold text-deep">{design.name}</strong> {design.nivel === "premium" && <PremiumBadge className="mx-1 align-middle" />} · {design.material}
      </p>
      <Suspense fallback={<div className="mt-10 h-[600px] animate-pulse rounded-[28px] bg-white" />}>
        <CardOrder slug={design.slug} tiers={pricing.status === "ok" ? pricing.data : []} privacyNoticeAvailable={settings.privacyNotice.published} />
      </Suspense>
    </>
  );
}
