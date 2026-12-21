import type { Metadata } from "next";
import { PosBusinessDetailPage } from "@/features/admin/pages/pos-business-detail-page";

export const metadata: Metadata = { title: "Negocio del punto de venta" };

/** Sin sesión el panel solo muestra un esqueleto: Next no puede validar esta página como navegación instantánea. */
export const instant = false;

export default function Page() {
  return <PosBusinessDetailPage />;
}
