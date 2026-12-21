"use client";

import { ArrowLeft, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { invitationTitle } from "../invitation-info";
import { createGalaInvitation, hostPanelUrl, invitationUrl } from "../invitations-client";
import { getGalaTemplate } from "../plantillas/gala/catalog";
import type { GalaContent } from "../plantillas/gala/types";
import { GalaContentForm } from "./gala-content-form";
import { LivePreview } from "./live-preview";
import { SharePanel } from "./share-panel";

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;

/** «Valeria y Andrés 2027!» → «valeria-y-andres-2027» (lo que admite el enlace). */
export function toSlug(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .slice(0, 60);
}

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Has creado varias invitaciones seguidas. Espera unos minutos e inténtalo de nuevo.";
    return error.message;
  }
  return "No pudimos guardar tu invitación. Revisa tu conexión e inténtalo de nuevo.";
}

/** Quita el segundo evento si quedó vacío. */
function clean(c: GalaContent): GalaContent {
  return { ...c, eventos: c.eventos.filter((e, i) => i === 0 || e.etiqueta.trim() || e.hora || e.lugar.trim() || e.direccion.trim()) };
}

/** Editor de una invitación de gala: formulario y vista previa en vivo; al guardar, la pantalla para compartir. */
export function GalaEditor({ templateSlug }: { templateSlug: string }) {
  const template = getGalaTemplate(templateSlug)!;
  const { Component } = template;
  // La fecha empieza vacía (la del ejemplo es de muestra): la vista previa usa la del diseño hasta que se elija una.
  // El monograma empieza vacío para que siga a los nombres que se escriban.
  const [content, setContent] = useState<GalaContent>(() => ({ ...template.sample, fecha: "", iniciales: "" }));
  const [slug, setSlug] = useState("");
  const previewContent = content.fecha ? content : { ...content, fecha: template.sample.fecha };
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ slug: string; hostKey: string } | null>(null);

  const finalSlug = slug.replace(/-+$/, "");
  const slugInvalid = finalSlug !== "" && (finalSlug.length < 3 || !SLUG.test(finalSlug));

  const submit = async () => {
    if (slugInvalid) return;
    setSaving(true);
    setError(null);
    try {
      const result = await createGalaInvitation(template.slug, clean(content), finalSlug || null);
      setSaved(result);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const title = invitationTitle({ family: "gala", template: template.slug, content });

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
              <Link href="/invitaciones#disenos">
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
            <GalaContentForm template={template} value={content} onChange={setContent} />

            <fieldset className="space-y-4">
              <legend className="mb-3 font-heading text-lg font-semibold text-navy">Enlace</legend>
              <div className="space-y-2">
                <Label htmlFor="gala-slug">Enlace personalizado (opcional)</Label>
                <div className="flex items-center overflow-hidden rounded-lg border border-input bg-card focus-within:ring-2 focus-within:ring-ring">
                  <span className="shrink-0 border-r border-border bg-mist px-3 py-2 text-sm text-muted-foreground">/i/</span>
                  <Input
                    id="gala-slug"
                    className="border-0 shadow-none focus-visible:ring-0"
                    maxLength={60}
                    placeholder="valeria-y-andres"
                    aria-invalid={slugInvalid || undefined}
                    aria-describedby="gala-slug-hint"
                    value={slug}
                    onChange={(e) => setSlug(toSlug(e.target.value))}
                  />
                </div>
                <p id="gala-slug-hint" className={slugInvalid ? "text-xs text-magenta" : "text-xs text-muted-foreground"}>
                  {slugInvalid
                    ? "Usa de 3 a 60 letras minúsculas, números o guiones."
                    : "Vacío: lo creamos con los nombres y unas letras al azar para que nadie lo adivine."}
                </p>
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="rounded-xl border border-magenta/30 bg-magenta/5 px-4 py-3 text-sm text-magenta">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">Al guardar obtienes el enlace para compartir y tu panel de confirmaciones.</p>
              <Button type="submit" variant="brand" size="xl" disabled={saving || slugInvalid}>
                {saving ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Send data-icon="inline-start" />}
                Guardar y compartir
              </Button>
            </div>
          </form>
        )}
      </div>

      <aside aria-label="Vista previa" className="lg:sticky lg:top-24">
        <LivePreview name={template.name}>
          <Component content={previewContent} />
        </LivePreview>
      </aside>
    </div>
  );
}
