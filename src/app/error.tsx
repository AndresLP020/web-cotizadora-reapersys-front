"use client";

import { ErrorView } from "@/features/errors/error-view";

/** Error fuera del sitio público (panel, punto de venta, tarjetas e invitaciones): pantalla completa. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col">
      <ErrorView error={error} reset={reset} fullScreen />
    </main>
  );
}
