import type { Metadata } from "next";
import { InvitationsPage } from "@/features/admin/pages/invitations-page";

export const metadata: Metadata = { title: "Invitaciones digitales" };

/** Sin sesión el panel solo muestra un esqueleto: Next no puede validar esta página como navegación instantánea. */
export const instant = false;

export default function Page() {
  return <InvitationsPage />;
}
