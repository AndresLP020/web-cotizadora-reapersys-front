import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getServicePrices } from "@/features/presentaciones/tarjetas-nfc/prices";
import { NfcProfilePage } from "@/features/presentaciones/tarjetas-nfc/profile-page";
import { getProfile, getProfileSlugs } from "@/features/presentaciones/tarjetas-nfc/profiles";

/*
 * Página de contacto que abre la tarjeta NFC (y el QR del reverso).
 * Vive fuera de (site): sin el header ni el footer del sitio.
 */

export async function generateStaticParams() {
  return (await getProfileSlugs()).map((slug) => ({ slug }));
}

/** Se abre desde fuera del sitio (NFC, QR o enlace compartido), no con navegación interna: no aplica la validación de navegación instantánea. */
export const instant = false;

export const viewport: Viewport = {
  themeColor: "#070B17",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: PageProps<"/t/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) return { title: "Tarjeta no encontrada", robots: { index: false } };

  const title = `${profile.name} · ${profile.company}`;
  const description = profile.bio ?? profile.tagline ?? `Contacto de ${profile.name}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/t/${profile.slug}` },
    openGraph: { type: "profile", title, description, url: `/t/${profile.slug}`, locale: "es_MX", siteName: profile.company },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ params }: PageProps<"/t/[slug]">) {
  const { slug } = await params;
  const [profile, prices] = await Promise.all([getProfile(slug), getServicePrices()]);
  if (!profile) notFound();
  return <NfcProfilePage profile={profile} prices={prices} />;
}
