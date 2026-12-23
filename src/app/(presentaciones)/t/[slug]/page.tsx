import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getCard, photoUrls } from "@/features/digital/tarjetas/cards";
import { cardFontsClassName } from "@/features/digital/tarjetas/fonts";
import { PublicCardView } from "@/features/digital/tarjetas/public-card";
import { getServicePrices } from "@/features/presentaciones/tarjetas-nfc/prices";
import { NfcProfilePage } from "@/features/presentaciones/tarjetas-nfc/profile-page";
import { getProfile, getProfileSlugs } from "@/features/presentaciones/tarjetas-nfc/profiles";

/*
 * Página de contacto que abre la tarjeta NFC (y el QR del reverso): los perfiles escritos en el código y las tarjetas
 * que se publican desde el panel con los diseños que dibuja el sitio (features/digital/tarjetas).
 * Vive fuera de (site): sin el header ni el footer del sitio.
 */

export async function generateStaticParams() {
  return (await getProfileSlugs()).map((slug) => ({ slug }));
}

/** Se abre desde fuera del sitio (NFC, QR o enlace compartido), no con navegación interna: no aplica la validación de navegación instantánea. */
export const instant = false;

export async function generateViewport({ params }: PageProps<"/t/[slug]">): Promise<Viewport> {
  // Los diseños publicados traen sus propios colores.
  if (!(await getProfile((await params).slug))) return { colorScheme: "light" };
  return { themeColor: "#070B17", colorScheme: "dark" };
}

export async function generateMetadata({ params }: PageProps<"/t/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) return cardMetadata(slug);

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

async function cardMetadata(slug: string): Promise<Metadata> {
  const card = await getCard(slug);
  if (!card) return { title: "Tarjeta no encontrada", robots: { index: false } };
  const { nombreNegocio, nombrePersona, cargo, eslogan, direccion } = card.content;
  const title = nombreNegocio || nombrePersona;
  const description = [eslogan, [nombrePersona !== title && nombrePersona, cargo].filter(Boolean).join(", "), direccion].filter(Boolean).join(" · ") || `Contacto de ${title}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/t/${card.slug}` },
    openGraph: { type: "website", title, description, url: `/t/${card.slug}`, locale: "es_MX", siteName: title },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ params }: PageProps<"/t/[slug]">) {
  const { slug } = await params;
  const [profile, prices] = await Promise.all([getProfile(slug), getServicePrices()]);
  if (!profile) return <Card slug={slug} />;
  return <NfcProfilePage profile={profile} prices={prices} />;
}

async function Card({ slug }: { slug: string }) {
  const card = await getCard(slug);
  if (!card) notFound();
  return (
    <main className={cardFontsClassName}>
      <PublicCardView card={card} photos={photoUrls(card.photos)} />
    </main>
  );
}
