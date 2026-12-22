import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDetalle } from "@/features/digital/detalles/detalles";
import { detalleFontsClassName } from "@/features/digital/detalles/fonts";
import { PublicDetalleView } from "@/features/digital/detalles/public-detalle";

/* Detalle digital que se comparte por enlace: portada → al tocar se abre la sorpresa. */

/** Se abre desde fuera del sitio (enlace compartido), no con navegación interna. */
export const instant = false;

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export async function generateMetadata({ params }: PageProps<"/d/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const detalle = await getDetalle(slug);
  // Los detalles son privados (se comparten por enlace): nunca se indexan.
  const robots = { index: false, follow: false };
  if (!detalle) return { title: "Detalle no encontrado", robots };
  const para = detalle.fields.recipientName?.trim();
  const title = para ? `Un detalle para ${para}` : "Un detalle para ti";
  const description = "Alguien preparó algo especial para ti. Ábrelo.";
  return {
    title: { absolute: title },
    description,
    robots,
    alternates: { canonical: `/d/${detalle.slug}` },
    openGraph: { title, description, type: "website", url: `/d/${detalle.slug}`, locale: "es_MX", siteName: "Detalle digital" },
    twitter: { card: "summary", title, description },
  };
}

export default function Page({ params }: PageProps<"/d/[slug]">) {
  return (
    // El enlace es un dato de la solicitud: se resuelve dentro de Suspense (Cache Components).
    <div className={detalleFontsClassName}>
      <Suspense fallback={<div className="h-dvh w-full bg-black" />}>
        <Detalle params={params} />
      </Suspense>
    </div>
  );
}

async function Detalle({ params }: { params: PageProps<"/d/[slug]">["params"] }) {
  const { slug } = await params;
  const detalle = await getDetalle(slug);
  if (!detalle) notFound();
  return <PublicDetalleView detalle={detalle} />;
}
