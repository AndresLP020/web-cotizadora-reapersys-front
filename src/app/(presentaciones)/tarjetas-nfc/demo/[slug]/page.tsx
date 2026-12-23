import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CardDemo, ReferenceCanvas } from "@/features/digital/tarjetas/card-demo";
import { cardFontsClassName } from "@/features/digital/tarjetas/fonts";
import { CARD_DESIGNS, getCardDesign } from "@/features/digital/tarjetas/registry";

/* Demo de un diseño de tarjeta NFC con sus datos de ejemplo: tarjeta física y página de contacto. */

export function generateStaticParams() {
  return CARD_DESIGNS.map(({ slug }) => ({ slug }));
}

/** Suele abrirse desde el catálogo en otra pestaña: no aplica la validación de navegación instantánea. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/tarjetas-nfc/demo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const design = getCardDesign(slug);
  if (!design) return { title: "Diseño no encontrado", robots: { index: false } };
  return {
    title: `Demo: tarjeta NFC ${design.name}`,
    description: `Así se ve la tarjeta NFC «${design.name}»: frente, reverso y la página que se abre al acercarla al celular.`,
    alternates: { canonical: `/tarjetas-nfc/demo/${slug}` },
  };
}

export default function CardDemoPage({ params, searchParams }: PageProps<"/tarjetas-nfc/demo/[slug]">) {
  return (
    <main className={`${cardFontsClassName} min-h-dvh bg-paper`}>
      <Suspense>
        <Demo params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Demo({ params, searchParams }: Pick<PageProps<"/tarjetas-nfc/demo/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const design = getCardDesign(slug);
  if (!design) notFound();
  // ?textos=referencia: el lienzo completo con los textos exactos del archivo aprobado (para compararlo píxel por píxel).
  if ((await searchParams).textos === "referencia") return <ReferenceCanvas slug={design.slug} />;
  return (
    <>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Carga completa para que el navegador lleve directo al ancla del catálogo. */}
        <a href="/tarjetas-nfc#disena" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> Todos los diseños
        </a>
        <h1 className="truncate text-sm text-muted-foreground max-sm:hidden">{design.name}</h1>
        <a href={`/tarjetas-nfc?diseno=${design.slug}#disena`} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold hover:underline">
          Usar este diseño <ArrowRight className="size-4" aria-hidden />
        </a>
      </div>
      <CardDemo slug={design.slug} />
    </>
  );
}
