import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getInvitation } from "@/features/presentaciones/invitaciones/invitations";
import { invitationFontsClassName } from "@/features/presentaciones/invitaciones/plantillas/fonts";
import { invitationTitle, invitationWhen } from "@/features/presentaciones/invitaciones/invitation-info";
import { oneLine } from "@/features/presentaciones/invitaciones/plantillas/format";
import { PublicInvitationView } from "@/features/presentaciones/invitaciones/public-invitation";

/* Invitación digital animada que se comparte por enlace (WhatsApp, redes, QR). */

/** Se abre desde fuera del sitio (enlace compartido), no con navegación interna: no aplica la validación de navegación instantánea. */
export const instant = false;

export const viewport: Viewport = {
  themeColor: "#0B0B10",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  // Las invitaciones son privadas (se comparten por enlace): nunca se indexan.
  const robots = { index: false, follow: false };
  if (!invitation) return { title: "Invitación no encontrada", robots };
  const title = invitationTitle(invitation);
  const description = oneLine([invitationWhen(invitation), invitation.content.subtitulo].filter(Boolean).join(" · "));
  return {
    title: { absolute: `${title} · Invitación` },
    description,
    robots,
    alternates: { canonical: `/i/${invitation.slug}` },
    openGraph: { title, description, type: "website", url: `/i/${invitation.slug}`, locale: "es_MX", siteName: "Invitación digital" },
    twitter: { card: "summary", title, description },
  };
}

export default function Page({ params }: PageProps<"/i/[slug]">) {
  return (
    // El enlace es un dato de la solicitud: se resuelve dentro de Suspense (Cache Components).
    <div className={invitationFontsClassName}>
      <Suspense fallback={<div className="h-dvh w-full bg-[#0B0B10]" />}>
        <Invitacion params={params} />
      </Suspense>
    </div>
  );
}

async function Invitacion({ params }: { params: PageProps<"/i/[slug]">["params"] }) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) notFound();
  return <PublicInvitationView invitation={invitation} />;
}
