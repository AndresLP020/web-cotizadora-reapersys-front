import { ArrowLeft } from "lucide-react";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetalleDemo } from "@/features/digital/detalles/detalle-demo";
import { detalleFontsClassName } from "@/features/digital/detalles/fonts";
import { DETALLE_DESIGNS, getDetalleDesign } from "@/features/digital/detalles/registry";
import { DETALLE_NAMES } from "@/features/digital/detalles/names";

/* Demo a pantalla completa de un detalle digital, con los textos de ejemplo de su diseño. */

export function generateStaticParams() {
  return Object.keys(DETALLE_DESIGNS).map((slug) => ({ slug }));
}

/** Suele abrirse desde la tarjeta del catálogo en otra pestaña: no aplica la validación de navegación instantánea. */
export const instant = false;

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export async function generateMetadata({ params }: PageProps<"/detalles-digitales/demo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const design = getDetalleDesign(slug);
  if (!design) return { title: "Detalle no encontrado", robots: { index: false } };
  const name = DETALLE_NAMES[design.slug];
  return {
    title: `Demo: ${name}`,
    description: `Así se ve el detalle digital «${name}». Personalízalo con sus nombres y tus mensajes.`,
    alternates: { canonical: `/detalles-digitales/demo/${slug}` },
  };
}

/** Barra superior: volver al catálogo y el nombre del diseño. */
function TopBar({ name }: { name?: string }) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
      {/* Carga completa para que el navegador lleve directo al ancla #catalogo. */}
      <a href="/detalles-digitales#catalogo" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-white/80 hover:text-white">
        <ArrowLeft className="size-4" aria-hidden /> Todos los detalles
      </a>
      {name && <h1 className="truncate text-sm font-normal text-white/70">{name}</h1>}
    </div>
  );
}

export default function DetalleDemoPage({ params, searchParams }: PageProps<"/detalles-digitales/demo/[slug]">) {
  return (
    <main className={`${detalleFontsClassName} flex h-dvh flex-col bg-black text-white`}>
      <Suspense fallback={<TopBar />}>
        <Demo params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Demo({
  params,
  searchParams,
}: {
  params: PageProps<"/detalles-digitales/demo/[slug]">["params"];
  searchParams: PageProps<"/detalles-digitales/demo/[slug]">["searchParams"];
}) {
  const { slug } = await params;
  // ?textos=referencia: los textos exactos del archivo aprobado (para compararlo píxel por píxel).
  const referencia = (await searchParams).textos === "referencia";
  const design = getDetalleDesign(slug);
  if (!design) notFound();
  return (
    <>
      <TopBar name={DETALLE_NAMES[design.slug]} />
      <div className="min-h-0 flex-1">
        <DetalleDemo slug={design.slug} referencia={referencia} />
      </div>
    </>
  );
}
