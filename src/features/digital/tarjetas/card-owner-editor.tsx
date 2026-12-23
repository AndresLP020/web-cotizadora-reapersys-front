"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useId, useRef } from "react";
import { ApiError } from "@/lib/api-client";
import { browserApiUrl } from "@/lib/env";
import { CardEditor } from "./card-editor";
import { CardFaces, type CardFacesHandle } from "./card-faces";
import { CardPreview } from "./card-preview";
import { type EditableCard, getCardForEdit, saveCard } from "./cards-client";
import { completeContent, getCardDesign } from "./registry";
import type { CardPhotos } from "./types";
import { focusFirstError, useCardForm } from "./use-card-form";
import { validateCard } from "./validate";

/** Edición de la tarjeta con el enlace privado del cliente (/t/[slug]/editar?key=…). */
export function CardOwnerEditor({ slug }: { slug: string }) {
  const key = useSearchParams().get("key") ?? "";
  const card = useQuery({
    queryKey: ["tarjeta-editar", slug, key],
    queryFn: () => getCardForEdit(slug, key),
    enabled: key !== "",
    retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status < 500),
    // Volver a la pestaña no debe pisar lo que se está escribiendo.
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: 0,
  });

  if (key === "" || (card.error instanceof ApiError && card.error.status < 500)) {
    return (
      <Notice title="Este enlace no es válido">Revisa que esté completo, tal como te lo enviamos. Si pediste uno nuevo, el anterior ya no funciona.</Notice>
    );
  }
  if (card.error) return <Notice title="No pudimos cargar tu tarjeta">Verifica tu conexión y vuelve a abrir el enlace.</Notice>;
  if (!card.data) return <div className="h-96 animate-pulse rounded-[28px] bg-white" aria-busy="true" aria-label="Cargando tu tarjeta" />;
  return <Form card={card.data} accessKey={key} />;
}

function Notice({ title, children }: { title: string; children: string }) {
  return (
    <div className="max-w-xl rounded-[28px] border border-paper-line bg-white p-8 text-deep">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-3 text-deep-muted">{children}</p>
    </div>
  );
}

function Form({ card, accessKey }: { card: EditableCard; accessKey: string }) {
  const design = getCardDesign(card.design)!;
  const prefix = useId();
  const faces = useRef<CardFacesHandle>(null);
  const saved = Object.fromEntries(Object.entries(card.photos).map(([slot, path]) => [slot, `${browserApiUrl}${path}`])) as CardPhotos;
  const form = useCardForm(completeContent(card.content), saved);
  const save = useMutation({
    mutationFn: async () => saveCard(card.slug, accessKey, { content: form.content, keep: form.keptSlots(), photos: form.newPhotos(), share: (await faces.current?.share()) ?? null }),
    onSuccess: () => form.markSaved(),
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateCard(design, form.content, false);
    form.setErrors(found);
    if (!focusFirstError(prefix, found)) save.mutate();
  };
  const edit: typeof form.change = (patch) => {
    if (save.isSuccess) save.reset();
    form.change(patch);
  };
  const visits = card.visits.nfc + card.visits.link;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 text-deep">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.03em]">Edita tu tarjeta</h1>
          <p className="mt-2 max-w-xl text-deep-muted">Los cambios se ven al momento en tu página, sin regrabar el chip. Lo impreso en la tarjeta no cambia hasta que pidas otra impresión.</p>
        </div>
        <a href={`/t/${card.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border border-paper-line bg-white px-4 text-sm font-semibold hover:border-deep/40">
          Ver mi página
          <ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
      {card.status === "paused" && <p className="mt-6 rounded-xl bg-magenta/8 px-4 py-3 text-sm text-magenta">Tu página está en pausa. Puedes guardar cambios y se verán cuando se reactive; escríbenos para hacerlo.</p>}
      <dl className="mt-6 flex flex-wrap gap-3 text-deep">
        {[
          ["Visitas", visits],
          ["Toques de la tarjeta", card.visits.nfc],
          ["Aperturas por enlace", card.visits.link],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-paper-line bg-white px-5 py-3">
            <dt className="text-xs text-deep-muted">{label}</dt>
            <dd className="font-heading text-2xl font-semibold">{Number(value).toLocaleString("es-MX")}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <form onSubmit={submit} noValidate className="min-w-0 rounded-[28px] border border-paper-line bg-white p-5 text-deep sm:p-8">
          <CardEditor design={design} content={form.content} photos={form.photos} errors={form.errors} idPrefix={prefix} onChange={edit} onPhoto={(slot, file) => void form.choosePhoto(slot, file).then(() => save.reset())} />
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-paper-line pt-6">
            <button type="submit" disabled={save.isPending} className="inline-flex h-12 items-center gap-2 rounded-xl bg-deep px-6 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
              {save.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
              Guardar cambios
            </button>
            {save.isSuccess && (
              <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-nfc-deep">
                <CheckCircle2 className="size-5" aria-hidden />
                Guardado: ya se ve en tu página.
              </p>
            )}
            {save.isError && (
              <p role="alert" className="text-sm text-magenta">
                {save.error instanceof ApiError && save.error.status < 500 ? save.error.message : "No pudimos guardar. Verifica tu conexión e inténtalo de nuevo."}
              </p>
            )}
          </div>
        </form>
        <CardPreview slug={design.slug} content={form.content} photos={form.photos} />
      </div>
      <CardFaces ref={faces} slug={design.slug} content={form.content} />
    </>
  );
}
