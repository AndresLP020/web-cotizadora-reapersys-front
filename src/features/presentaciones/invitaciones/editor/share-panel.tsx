"use client";

import { Check, Copy, Download, ExternalLink, KeyRound, MessageCircle } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadQr, QrCode } from "./qr-code";

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Sin permiso de portapapeles: el enlace sigue visible para copiarlo a mano.
    }
  };
  return { copied, copy };
}

/** Después de guardar: enlace público, WhatsApp, copiar, QR y el enlace privado del panel del anfitrión. */
export function SharePanel({ title, publicUrl, hostUrl, pending = false }: { title: string; publicUrl: string; hostUrl: string | null; /** Aún no se activa: el enlace no abre todavía. */ pending?: boolean }) {
  const { copied, copy } = useCopy();
  const qrWrap = useRef<HTMLDivElement>(null);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`¡Estás invitado! ${title}\n${publicUrl}`)}`;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Label htmlFor="share-link">Enlace de tu invitación</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input id="share-link" readOnly value={publicUrl} onFocus={(e) => e.currentTarget.select()} />
          <Button type="button" variant="outline" onClick={() => copy("public", publicUrl)}>
            {copied === "public" ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
            {copied === "public" ? "¡Copiado!" : "Copiar enlace"}
          </Button>
        </div>
        {pending ? (
          <p className="text-sm text-foreground-secondary">Guárdalo: abrirá en cuanto activemos tu invitación.</p>
        ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="brand" size="lg" className="bg-[#1DA851] hover:bg-[#178A43]">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle data-icon="inline-start" /> Compartir por WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={publicUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink data-icon="inline-start" /> Abrir invitación
            </a>
          </Button>
        </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-mist p-6 sm:flex-row sm:items-start sm:gap-6">
        <div ref={qrWrap}>
          <QrCode value={publicUrl} label="Código QR del enlace de la invitación" />
        </div>
        <div className="space-y-3 text-center sm:text-left">
          <p className="font-medium text-navy">Código QR</p>
          <p className="text-sm text-foreground-secondary">Imprímelo o compártelo: al escanearlo se abre tu invitación.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const svg = qrWrap.current?.querySelector("svg");
              if (svg) downloadQr(svg, "invitacion-qr.png");
            }}
          >
            <Download data-icon="inline-start" /> Descargar QR
          </Button>
        </div>
      </div>

      {hostUrl && (
        <div className="space-y-3 rounded-2xl border border-gold/50 bg-gold-soft/30 p-6">
          <p className="flex items-center gap-2 font-medium text-navy">
            <KeyRound className="size-4" aria-hidden /> Tu panel de confirmaciones (privado)
          </p>
          <p className="text-sm text-foreground-secondary">
            Aquí ves quién confirmó y cuántas personas asistirán. <strong>Guarda este enlace:</strong> es tu única llave y no se puede recuperar. No lo
            compartas con tus invitados.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input aria-label="Enlace del panel de confirmaciones" readOnly value={hostUrl} onFocus={(e) => e.currentTarget.select()} />
            <Button type="button" variant="outline" onClick={() => copy("host", hostUrl)}>
              {copied === "host" ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
              {copied === "host" ? "¡Copiado!" : "Copiar"}
            </Button>
            <Button asChild variant="outline">
              <a href={hostUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink data-icon="inline-start" /> Abrir panel
              </a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
