"use client";

import { ErrorView } from "@/features/errors/error-view";

/** Error al cargar una página del sitio (se muestra con el encabezado y el pie del sitio). */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView error={error} reset={reset} />;
}
