"use client";

import { Geist, Space_Grotesk } from "next/font/google";
import { ErrorView } from "@/features/errors/error-view";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });

/** Respaldo si falla el diseño raíz del sitio: reemplaza toda la página, por eso incluye <html> y <body>. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es-MX" className={`${geistSans.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Algo salió mal | ReaperSys</title>
        <ErrorView error={error} reset={reset} fullScreen />
      </body>
    </html>
  );
}
