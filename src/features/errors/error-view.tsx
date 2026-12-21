"use client";

import { Home, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { outlineOnNavy } from "@/features/marketing/page-hero";
import { ErrorScene, ErrorTerminal } from "./error-scene";
import { useOnlineStatus } from "./use-online-status";

/**
 * Vista de error de una sección: «la página no responde» o, si el navegador perdió la conexión,
 * «sin conexión». Al volver la conexión reintenta sola.
 */
export function ErrorView({ error, reset, fullScreen = false }: { error: Error & { digest?: string }; reset: () => void; fullScreen?: boolean }) {
  const online = useOnlineStatus();
  const router = useRouter();
  const wasOffline = useRef(!online);

  const retry = () => {
    // refresh vuelve a pedir los datos del servidor; reset vuelve a montar la sección.
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  useEffect(() => {
    if (!online) wasOffline.current = true;
    else if (wasOffline.current) {
      wasOffline.current = false;
      startTransition(() => {
        router.refresh();
        reset();
      });
    }
  }, [online, reset, router]);

  const reference = error.digest ? `ref ${error.digest}` : null;

  if (!online) {
    return (
      <ErrorScene
        fullScreen={fullScreen}
        eyebrow="Sin conexión"
        title="Parece que no tienes internet"
        description={<p>Revisa tu Wi-Fi o tus datos móviles. En cuanto vuelva la conexión, esta página se recargará sola.</p>}
        actions={
          <Button variant="brand" size="xl" onClick={retry}>
            <RotateCcw data-icon="inline-start" /> Reintentar
          </Button>
        }
        terminal={
          <ErrorTerminal
            title="reapersys / conexion.log"
            status={{ label: "sin conexión", tone: "warn" }}
            lines={[
              { prompt: "$", text: "ping reapersys" },
              { text: "Sin respuesta: el dispositivo no tiene conexión a internet.", tone: "warn" },
              { text: "// Esperando a que vuelva la red para reintentar…", tone: "muted" },
            ]}
          />
        }
      />
    );
  }

  return (
    <ErrorScene
      fullScreen={fullScreen}
      eyebrow="La página no responde"
      title="Algo salió mal al cargar esta sección"
      description={
        <p>
          Puede ser un problema momentáneo de conexión o de nuestro servidor. Intenta de nuevo en unos segundos; si continúa, escríbenos y lo
          revisamos.
        </p>
      }
      actions={
        <>
          <Button variant="brand" size="xl" onClick={retry}>
            <RotateCcw data-icon="inline-start" /> Reintentar
          </Button>
          <Button asChild variant="outline" size="xl" className={outlineOnNavy}>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- tras una falla, una carga completa es más fiable que la navegación del cliente. */}
            <a href="/">
              <Home data-icon="inline-start" /> Ir al inicio
            </a>
          </Button>
        </>
      }
      quickLinks={!fullScreen}
      terminal={
        <ErrorTerminal
          title="reapersys / servidor.log"
          status={{ label: "sin respuesta", tone: "error" }}
          lines={[
            { prompt: "$", text: "cargar sección" },
            { text: "Error: la página no respondió a tiempo.", tone: "error" },
            ...(reference ? [{ text: reference, tone: "muted" as const }] : []),
            { text: "// Reintentar suele resolverlo.", tone: "muted" },
          ]}
        />
      }
    />
  );
}
