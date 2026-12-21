import type { Metadata } from "next";
import { PosBusinessesPage } from "@/features/admin/pages/pos-businesses-page";

export const metadata: Metadata = { title: "Negocios del punto de venta" };

/** Sin sesión el panel solo muestra un esqueleto: Next no puede validar esta página como navegación instantánea. */
export const instant = false;

export default function Page() {
  return <PosBusinessesPage />;
}
