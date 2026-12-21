import type { Metadata } from "next";
// Estilos del punto de venta: solo se cargan en /pos.
import "@/features/pos/pos.css";

export const metadata: Metadata = {
  title: {
    default: "Punto de Venta",
    template: "%s | Punto de Venta",
  },
  description: "Sistema de punto de venta: ventas, inventario, reportes y nóminas.",
  // Sistema interno: no se indexa.
  robots: { index: false, follow: false },
};

/** Contenedor del punto de venta (estilos en src/features/pos/pos.css). */
export default function PosRootLayout({ children }: LayoutProps<"/pos">) {
  return <div className="pos-app flex min-h-screen flex-1 flex-col">{children}</div>;
}
