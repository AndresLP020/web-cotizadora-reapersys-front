"use client";

import { Loader2, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { getTemplate } from "../plantillas/catalog";
import type { InvitationContent } from "../plantillas/types";
import { createInvitation, type RequestedInvitation } from "../invitations-client";
import { ContentForm } from "./content-form";
import { LivePreview } from "./live-preview";
import { RequestFields, RequestReceived, useInvitationContact } from "./request-panel";
import { oneLine } from "../plantillas/format";

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Has creado varias invitaciones seguidas. Espera unos minutos e inténtalo de nuevo.";
    return error.message;
  }
  return "No pudimos enviar tu invitación. Revisa tu conexión e inténtalo de nuevo.";
}

/** Editor público: formulario a la izquierda (arriba en celular) y vista previa en vivo a la derecha. */
export function InvitationEditor({ templateSlug, monthlyCents, privacyNoticeAvailable }: { templateSlug: string; monthlyCents: number | null; privacyNoticeAvailable: boolean }) {
  const template = getTemplate(templateSlug)!;
  // La fecha empieza vacía (la del ejemplo ya pasó): la vista previa usa la del diseño hasta que se elija una.
  const [content, setContent] = useState<InvitationContent>(() => ({ ...template.sample, fecha: "" }));
  const previewContent = content.fecha ? content : { ...content, fecha: template.sample.fecha };
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<RequestedInvitation | null>(null);
  const contact = useInvitationContact("invitacion");

  const submit = async () => {
    if (!contact.check()) return;
    setSaving(true);
    setError(null);
    try {
      const result = await createInvitation(template.id, content, contact.values);
      setSaved(result);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const title = oneLine([content.festejado, content.eventoTitulo].filter(Boolean).join(" · "));

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <div className="min-w-0">
        {saved ? (
          <RequestReceived title={title} saved={saved} />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            className="space-y-8"
          >
            <ContentForm template={template} value={content} onChange={setContent} />
            <RequestFields contact={contact} monthlyCents={monthlyCents} eventDate={content.fecha} privacyNoticeAvailable={privacyNoticeAvailable} />
            {error && (
              <p role="alert" className="rounded-xl border border-magenta/30 bg-magenta/5 px-4 py-3 text-sm text-magenta">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">No cobramos en línea: te contactamos por WhatsApp para confirmar el pago y activar tu enlace.</p>
              <Button type="submit" variant="brand" size="xl" disabled={saving}>
                {saving ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Send data-icon="inline-start" />}
                Pedir mi invitación
              </Button>
            </div>
          </form>
        )}
      </div>

      <aside aria-label="Vista previa" className="lg:sticky lg:top-24">
        <LivePreview name={template.style}>
          <template.Component content={previewContent} />
        </LivePreview>
      </aside>
    </div>
  );
}
