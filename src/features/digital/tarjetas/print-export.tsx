"use client";

import { Download, Loader2, Printer } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CardFaces, type CardFacesHandle } from "./card-faces";
import { BLEED_MM, printPdf, printPng, renderPrintFace, SAFE_MM, TRIM_MM } from "./render";
import { downloadBlob, fileSlug } from "./save-contact";
import type { CardContent, CardSlug } from "./types";

const FULL_W = TRIM_MM.width + BLEED_MM * 2;
const FULL_H = TRIM_MM.height + BLEED_MM * 2;
/** Recuadro a `mm` de la orilla del archivo, en % del total. */
const inset = (mm: number) => `${(mm / FULL_H) * 100}% ${(mm / FULL_W) * 100}%`;

/** Archivo de impresión de la tarjeta: frente y reverso a 300 dpi, 85.6 × 54 mm más 3 mm de sangrado. */
export function PrintExport({ slug, content }: { slug: CardSlug; content: CardContent }) {
  const faces = useRef<CardFacesHandle>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Caras ya generadas, con el contenido del que salieron: si cambia, se vuelven a generar. */
  const [ready, setReady] = useState<{ content: CardContent; canvases: HTMLCanvasElement[]; previews: string[] } | null>(null);
  const current = ready?.content === content ? ready : null;
  const name = `tarjeta-${fileSlug(content.nombreNegocio)}`;

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar el archivo.");
    } finally {
      setBusy(false);
    }
  };
  const generate = () =>
    run(async () => {
      const canvases = [await renderPrintFace(faces.current!.face("front")), await renderPrintFace(faces.current!.face("back"))];
      setReady({ content, canvases, previews: canvases.map((c) => c.toDataURL("image/png")) });
    });

  return (
    <div className="space-y-3">
      <CardFaces ref={faces} slug={slug} content={content} />
      {!current ? (
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void generate()}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Printer className="size-4" aria-hidden />}
          Preparar archivo de impresión
        </Button>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {current.previews.map((src, i) => (
              <figure key={i}>
                <div className="relative overflow-hidden border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element -- imagen generada en el navegador */}
                  <img src={src} alt={i === 0 ? "Frente con sangrado" : "Reverso con sangrado"} className="block w-full" />
                  <span aria-hidden className="absolute border border-[#ff00aa]" style={{ inset: inset(BLEED_MM) }} />
                  <span aria-hidden className="absolute border border-dashed border-[#00b7ff]" style={{ inset: inset(BLEED_MM + SAFE_MM) }} />
                </div>
                <figcaption className="mt-1 text-xs text-muted-foreground">{i === 0 ? "Frente" : "Reverso"}</figcaption>
              </figure>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            300 dpi · corte {TRIM_MM.width} × {TRIM_MM.height} mm (línea rosa) · sangrado de {BLEED_MM} mm · margen de seguridad de {SAFE_MM} mm (línea azul). Las líneas no salen en el archivo. Color RGB.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" disabled={busy} onClick={() => void run(async () => downloadBlob(await printPdf(current.canvases), `${name}.pdf`))}>
              <Download className="size-4" aria-hidden />
              PDF (frente y reverso)
            </Button>
            {current.canvases.map((canvas, i) => (
              <Button key={i} type="button" size="sm" variant="outline" disabled={busy} onClick={() => void run(async () => downloadBlob(await printPng(canvas), `${name}-${i === 0 ? "frente" : "reverso"}.png`))}>
                <Download className="size-4" aria-hidden />
                PNG {i === 0 ? "frente" : "reverso"}
              </Button>
            ))}
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-magenta">
          {error}
        </p>
      )}
    </div>
  );
}
