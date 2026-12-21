import { ArrowLeft, Calculator } from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { ErrorScene, ErrorTerminal } from "@/features/errors/error-scene";
import { RequestedPath } from "@/features/errors/requested-path";
import { outlineOnNavy } from "@/features/marketing/page-hero";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <ErrorScene
          priority
          eyebrow="Error 404"
          title="No encontramos esta página"
          description={<p>Es posible que la dirección haya cambiado, tenga un error de escritura o ya no exista.</p>}
          actions={
            <>
              <Button asChild variant="brand" size="xl">
                <Link href="/">
                  <ArrowLeft data-icon="inline-start" /> Volver al inicio
                </Link>
              </Button>
              <Button asChild variant="outline" size="xl" className={outlineOnNavy}>
                <Link href="/cotizador">
                  <Calculator data-icon="inline-start" /> Cotizar mi solución
                </Link>
              </Button>
            </>
          }
          quickLinks
          terminal={
            <ErrorTerminal
              title="reapersys / rutas.log"
              status={{ label: "404 no encontrada", tone: "warn" }}
              lines={[
                { prompt: "$", text: <>GET <RequestedPath /></> },
                { text: "404 · Página no encontrada", tone: "warn" },
                { text: "// Revisa la dirección o vuelve al inicio.", tone: "muted" },
              ]}
            />
          }
        />
      </main>
      <SiteFooter />
    </>
  );
}
