import { buildIcs } from "@/features/presentaciones/invitaciones/calendar";
import { getInvitation } from "@/features/presentaciones/invitaciones/invitations";
import { publicEnv } from "@/lib/env";

/** Archivo .ics para «Agregar al calendario». En las de gala, `?evento=1` o `?evento=2` descarga solo ese bloque. */
export async function GET(request: Request, { params }: RouteContext<"/i/[slug]/calendario">) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) return new Response("Invitación no encontrada", { status: 404 });
  const evento = Number(new URL(request.url).searchParams.get("evento"));
  const only = evento === 1 || evento === 2 ? evento - 1 : undefined;
  const url = new URL(`/i/${invitation.slug}`, publicEnv.NEXT_PUBLIC_SITE_URL).toString();
  return new Response(buildIcs(invitation.slug, invitation, url, only), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="invitacion-${invitation.slug}${only !== undefined ? `-${only + 1}` : ""}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
