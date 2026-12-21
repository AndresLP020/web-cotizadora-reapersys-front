"use client";

import { ArrowLeft, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { getTemplate } from "../plantillas/catalog";
import type { InvitationContent } from "../plantillas/types";
import { createInvitation, hostPanelUrl, invitationUrl } from "../invitations-client";
import { ContentForm } from "./content-form";
import { LivePreview } from "./live-preview";
import { SharePanel } from "./share-panel";
import { oneLine } from "../plantillas/format";

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Has creado varias invitaciones seguidas. Espera unos minutos e inténtalo de nuevo.";
    return error.message;
  }
  return "No pudimos guardar tu invitación. Revisa tu conexión e inténtalo de nuevo.";
}

/** Editor público: formulario a la izquierda (arriba en celular) y vista previa en vivo a la derecha. */
export function InvitationEditor({ templateSlug }: { templateSlug: string }) {
  const template = getTemplate(templateSlug)!;
  // La fecha empieza vacía (la del ejemplo ya pasó): la vista previa usa la del diseño hasta que se elija una.
  const [content, setContent] = useState<InvitationContent>(() => ({ ...template.sample, fecha: "" }));
  const previewContent = content.fecha ? content : { ...content, fecha: template.sample.fecha };
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ slug: string; hostKey: string } | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await createInvitation(template.id, content);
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
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold tracking-[0.14em] text-success uppercase">¡Listo!</p>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-navy">Tu invitación está publicada</h2>
              <p className="mt-2 text-foreground-secondary">Compártela con tus invitados. Ellos confirman su asistencia desde el mismo enlace.</p>
            </div>
            <SharePanel title={title} publicUrl={invitationUrl(saved.slug)} hostUrl={hostPanelUrl(saved.slug, saved.hostKey)} />
            <Button asChild variant="ghost">
              <Link href="/invitaciones">
                <ArrowLeft data-icon="inline-start" /> Crear otra invitación
              </Link>
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            className="space-y-8"
          >
            <ContentForm template={template} value={content} onChange={setContent} />
            {error && (
              <p role="alert" className="rounded-xl border border-magenta/30 bg-magenta/5 px-4 py-3 text-sm text-magenta">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">Al guardar obtienes el enlace para compartir y tu panel de confirmaciones.</p>
              <Button type="submit" variant="brand" size="xl" disabled={saving}>
                {saving ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Send data-icon="inline-start" />}
                Guardar y compartir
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
