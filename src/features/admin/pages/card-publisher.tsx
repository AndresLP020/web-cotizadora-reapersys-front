"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, Copy, ExternalLink, KeyRound, Loader2, Send } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/features/admin/admin-api";
import type { AdminDigitalOrder } from "@/features/admin/types";
import { ErrorState, formatDateTime, useAdminMutation } from "@/features/admin/ui";
import { CardFaces, type CardFacesHandle } from "@/features/digital/tarjetas/card-faces";
import { cardEditUrl } from "@/features/digital/tarjetas/cards-client";
import { PrintExport } from "@/features/digital/tarjetas/print-export";
import { completeContent, getCardDesign } from "@/features/digital/tarjetas/registry";
import type { CardContent } from "@/features/digital/tarjetas/types";

/** Datos principales de la tarjeta en la ficha del pedido. */
export function CardSummary({ card }: { card: Partial<CardContent> }) {
  const rows: [string, string | undefined][] = [
    ["Negocio", card.nombreNegocio],
    ["Persona", [card.nombrePersona, card.cargo].filter(Boolean).join(", ")],
    ["Teléfono", card.telefono],
    ["Correo", card.correo],
    ["Dirección", card.direccion],
    ["Cédula", card.cedulaProfesional],
  ];
  return rows
    .filter(([, value]) => value)
    .map(([label, value]) => (
      <div key={label} className="flex gap-2">
        <dt className="shrink-0 text-muted-foreground">{label}:</dt>
        <dd className="min-w-0 break-words">{value}</dd>
      </div>
    ));
}

/**
 * Tarjetas NFC que dibuja el sitio: se publican como /t/[slug] con los datos del pedido. La dirección se graba en el chip
 * y no cambia; el cliente edita su página con un enlace privado. Aquí también se baja el archivo de impresión.
 */
export function CardPublisher({ order, canWrite, onPublished }: { order: AdminDigitalOrder; canWrite: boolean; onPublished: (url: string) => void }) {
  const uid = useId();
  const queryClient = useQueryClient();
  const faces = useRef<CardFacesHandle>(null);
  const card = order.order.publishedCard ?? null;
  const design = getCardDesign(order.order.slug)!;
  // Con la tarjeta publicada se imprime lo último que guardó el cliente. Mismo objeto mientras no cambien los datos.
  const source = card?.content ?? order.order.card;
  const [content, setContent] = useState<{ source: typeof source; value: CardContent }>(() => ({ source, value: completeContent(source) }));
  if (content.source !== source) setContent({ source, value: completeContent(source) });
  const [slug, setSlug] = useState("");
  const [editLink, setEditLink] = useState<string | null>(null);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["admin", "digital-orders"] });

  const publish = useAdminMutation({
    mutationFn: async (wanted: string) => {
      const form = new FormData();
      form.append("payload", JSON.stringify({ slug: wanted || null }));
      const share = await faces.current?.share();
      if (share) form.append("share", share, "compartir.png");
      return adminApi.upload<{ slug: string; url: string; editKey: string | null }>(`/admin/digital-orders/${order.id}/card`, form);
    },
    onSuccess: (result) => {
      if (result.editKey) setEditLink(cardEditUrl(result.slug, result.editKey));
      onPublished(result.url);
      refresh();
    },
  });
  const pause = useAdminMutation({ mutationFn: () => adminApi.send<void>("DELETE", `/admin/digital-orders/${order.id}/card`), onSuccess: refresh });
  const resetKey = useAdminMutation({
    mutationFn: () => adminApi.send<{ slug: string; editKey: string }>("POST", `/admin/digital-orders/${order.id}/card/key`),
    onSuccess: (result) => setEditLink(cardEditUrl(result.slug, result.editKey)),
  });
  const slugValid = slug.trim() === "" || /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/.test(slug.trim());
  const busy = !canWrite || publish.isPending || pause.isPending || resetKey.isPending;
  const error = publish.error ?? pause.error ?? resetKey.error;

  return (
    <div className="space-y-4 rounded-xl border border-border bg-mist/50 p-3">
      <CardFaces ref={faces} slug={design.slug} content={content.value} />
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (slugValid) publish.mutate(slug.trim());
        }}
      >
        <p className="text-sm font-medium">Página de la tarjeta</p>
        {card ? (
          <>
            <p className="text-xs text-muted-foreground">
              {card.status === "published" ? "Publicada" : "En pausa: su enlace no abre"} · última edición {formatDateTime(card.updatedAt)}
            </p>
            <p className="text-xs">
              <strong>{card.visits.nfc}</strong> toques de la tarjeta · <strong>{card.visits.link}</strong> aperturas por enlace
            </p>
            <CopyField label="Dirección para grabar en el chip (no cambia)" value={card.chipUrl} />
          </>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">Publícala cuando esté pagada. Su dirección se graba en el chip y ya no se puede cambiar.</p>
            <Label htmlFor={`${uid}-slug`} className="sr-only">
              Dirección de la tarjeta
            </Label>
            <div className="flex items-center gap-1 text-sm">
              <span className="shrink-0 text-muted-foreground">/t/</span>
              <Input id={`${uid}-slug`} placeholder="se genera con el nombre" value={slug} disabled={busy} aria-invalid={!slugValid} onChange={(e) => setSlug(e.target.value.toLowerCase())} />
            </div>
            {!slugValid && <p className="text-xs text-magenta">Solo minúsculas, números y guiones (de 3 a 60).</p>}
          </>
        )}
        {editLink && (
          <div className="space-y-1 rounded-lg border border-electric/40 bg-white p-2.5">
            <CopyField label="Enlace privado de edición para el cliente" value={editLink} />
            <p className="text-xs text-muted-foreground">Cópialo ahora: no se vuelve a mostrar. Si se pierde, crea otro.</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {card?.status !== "published" && (
            <Button type="submit" size="sm" disabled={busy || !slugValid}>
              {publish.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
              {card ? "Reactivar" : "Publicar tarjeta"}
            </Button>
          )}
          {card && (
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => resetKey.mutate()}>
              <KeyRound className="size-4" aria-hidden />
              Nuevo enlace de edición
            </Button>
          )}
          {card?.status === "published" && (
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => pause.mutate()}>
              Pausar
            </Button>
          )}
        </div>
        {card?.status === "published" && (
          <a href={card.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs break-all text-electric hover:underline">
            Abrir {card.url.replace(/^https?:\/\//, "")}
            <ExternalLink className="size-3 shrink-0" aria-hidden />
          </a>
        )}
        {error && <ErrorState error={error} />}
      </form>
      <div className="space-y-2 border-t border-border pt-3">
        <p className="text-sm font-medium">Impresión</p>
        <PrintExport slug={design.slug} content={content.value} />
      </div>
    </div>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">
        {label}
      </Label>
      <div className="flex gap-1.5">
        <Input id={id} readOnly value={value} className="h-9 text-xs" onFocus={(e) => e.target.select()} />
        <Button type="button" variant="outline" size="icon-sm" aria-label={copied ? "Copiado" : `Copiar: ${label}`} onClick={() => void copy()}>
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        </Button>
      </div>
    </div>
  );
}
