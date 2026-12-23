"use client";

import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Eraser, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DigitalOrderReceipt, NfcAudience, NfcPriceTier, NfcQuantity } from "@/types/digital";
import { AUDIENCE_LABELS } from "../labels";
import { ContactFields, type ContactValues, describeOrderError, emptyContact, validateContact } from "../order-contact";
import { CardEditor } from "./card-editor";
import { CardPreview } from "./card-preview";
import { appendPhotos } from "./cards-client";
import { getCardDesign } from "./registry";
import type { CardSlug } from "./types";
import { focusFirstError, useCardForm } from "./use-card-form";
import { clearSamples, validateCard } from "./validate";

const QUANTITIES: NfcQuantity[] = [1, 10, 25, 50];

/** Personalizar y pedir una tarjeta que dibuja el sitio: editor, vista previa en vivo y datos de quien la pide. */
export function CardOrder({ slug, tiers, privacyNoticeAvailable }: { slug: CardSlug; tiers: NfcPriceTier[]; privacyNoticeAvailable: boolean }) {
  const design = getCardDesign(slug)!;
  const prefix = useId();
  const params = useSearchParams();
  const wantedQuantity = Number(params.get("cantidad")) as NfcQuantity;
  const [quantity, setQuantity] = useState<NfcQuantity>(QUANTITIES.includes(wantedQuantity) ? wantedQuantity : 1);
  const audienceParam = params.get("para");
  const audience: NfcAudience = audienceParam && audienceParam in AUDIENCE_LABELS ? (audienceParam as NfcAudience) : design.category === "pymes" ? "business" : "person";
  const form = useCardForm(design.defaults);
  const [contact, setContact] = useState<ContactValues>(emptyContact);

  const tier = tiers.find((t) => t.quantity === quantity);
  const unit = quantity === 50 || tier?.quoteOnly ? null : (tier?.unitPriceCents ?? null);
  const total = unit === null ? "Por cotizar" : `${formatMoney(unit * quantity)} MXN`;

  const order = useMutation({
    mutationFn: () => {
      const photos = form.newPhotos();
      const body = new FormData();
      body.append(
        "payload",
        JSON.stringify({
          type: "nfc",
          designSlug: slug,
          quantity,
          audience,
          card: form.content,
          photoSlots: photos.map((p) => p.slot),
          name: contact.name.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          consent: contact.consent,
          ...(contact.website ? { website: contact.website } : {}),
        }),
      );
      appendPhotos(body, photos);
      return apiFetch<DigitalOrderReceipt>("/digital-orders", { method: "POST", form: body });
    },
    onSuccess: () => window.scrollTo({ top: 0, behavior: "smooth" }),
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = { ...validateCard(design, form.content, true), ...validateContact(contact) };
    form.setErrors(found);
    if (!focusFirstError(prefix, found)) order.mutate();
  };

  if (order.isSuccess) {
    return (
      <div role="status" className="mt-10 flex max-w-2xl flex-col items-start gap-4 rounded-[28px] border border-paper-line bg-white p-8">
        <CheckCircle2 className="size-10 text-nfc-deep" aria-hidden />
        <h2 className="text-2xl font-semibold">Recibimos tu pedido</h2>
        <p className="text-deep-muted">
          Te contactaremos por WhatsApp para confirmarlo antes de imprimir. Con la entrega recibes tu enlace privado para cambiar precios, horario y datos cuando quieras. Tu folio es{" "}
          <strong className="text-deep">{order.data.reference}</strong>. No se hizo ningún cobro en línea.
        </p>
        <Link href="/tarjetas-nfc" className="inline-flex h-11 items-center rounded-xl border border-paper-line px-5 text-sm font-semibold hover:border-deep/40">
          Ver más diseños
        </Link>
      </div>
    );
  }

  const problems = Object.values(form.errors).filter(Boolean).length;
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
      <form onSubmit={submit} noValidate className="relative min-w-0 rounded-[28px] border border-paper-line bg-white p-5 text-deep sm:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
          <p className="text-sm text-deep-muted">Ya trae datos de ejemplo para que veas cómo queda. Cámbialos por los tuyos.</p>
          <button
            type="button"
            onClick={() => form.setContent((c) => clearSamples(design, c))}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-paper-line bg-white px-4 text-sm font-semibold hover:border-deep/40"
          >
            <Eraser className="size-4" aria-hidden />
            Borrar datos de ejemplo
          </button>
        </div>
        <CardEditor design={design} content={form.content} photos={form.photos} errors={form.errors} idPrefix={prefix} onChange={form.change} onPhoto={(slot, file) => void form.choosePhoto(slot, file)} />

        <fieldset className="mt-8 border-t border-paper-line pt-6">
          <legend className="float-left mb-4 w-full text-lg font-semibold">Cantidad de tarjetas</legend>
          <div className="clear-both flex flex-wrap gap-2">
            {QUANTITIES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={quantity === value}
                onClick={() => setQuantity(value)}
                className={cn("h-11 rounded-full border px-4 text-sm font-medium", quantity === value ? "border-deep bg-deep text-white" : "border-paper-line bg-white hover:border-deep/40")}
              >
                {value === 50 ? "50+" : value}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-8 border-t border-paper-line pt-6">
          <h2 className="mb-4 text-lg font-semibold">Tus datos para el pedido</h2>
          <ContactFields
            idPrefix={prefix}
            values={contact}
            errors={form.errors}
            tone="light"
            privacyNoticeAvailable={privacyNoticeAvailable}
            onChange={(patch) => {
              setContact((c) => ({ ...c, ...patch }));
              form.setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
            }}
          />
        </div>

        {problems > 0 && (
          <p role="alert" className="mt-6 rounded-xl bg-magenta/8 px-4 py-3 text-sm text-magenta">
            {problems === 1 ? "Falta corregir un dato." : `Falta corregir ${problems} datos.`} Están marcados en el formulario.
          </p>
        )}
        {order.isError && (
          <p role="alert" className="mt-6 rounded-xl bg-magenta/8 px-4 py-3 text-sm text-magenta">
            {describeOrderError(order.error)}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-paper-line pt-6">
          <p className="text-sm text-deep-muted">
            Total <span className="ml-1 font-heading text-2xl font-semibold text-deep">{total}</span>
          </p>
          <button type="submit" disabled={order.isPending} className="inline-flex h-12 items-center gap-2 rounded-xl bg-deep px-6 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
            {order.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Pedir mis tarjetas
          </button>
        </div>
        <p className="mt-3 text-xs text-deep-muted">No cobramos en línea: te confirmamos el pedido por WhatsApp. Tu página de contacto va incluida.</p>
      </form>
      <CardPreview slug={slug} content={form.content} photos={form.photos} />
    </div>
  );
}
