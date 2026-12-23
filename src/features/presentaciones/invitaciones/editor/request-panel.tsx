"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ContactFields, type ContactValues, emptyContact, type FieldErrors, validateContact } from "@/features/digital/order-contact";
import { formatMoney } from "@/lib/format";
import { hostPanelUrl, invitationUrl } from "../invitations-client";
import { fechaLarga, formatDate } from "../plantillas/format";
import { rentMonths } from "../rent";
import { SharePanel } from "./share-panel";

/** Contacto de quien pide la invitación; lo comparten el editor de fiestas y el de gala. */
export function useInvitationContact(idPrefix: string) {
  const [values, setValues] = useState<ContactValues>(emptyContact);
  const [errors, setErrors] = useState<FieldErrors>({});
  /** Revisa los datos y lleva al primero con error. */
  const check = () => {
    const found = validateContact(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`${idPrefix}-${first}`)?.focus();
    return !first;
  };
  const change = (patch: Partial<ContactValues>) => {
    setValues((v) => ({ ...v, ...patch }));
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
  };
  return { idPrefix, values, errors, check, change };
}

/** Renta (con el total hasta el evento) y datos de contacto. */
export function RequestFields({
  contact,
  monthlyCents,
  eventDate,
  privacyNoticeAvailable,
}: {
  contact: ReturnType<typeof useInvitationContact>;
  monthlyCents: number | null;
  eventDate: string;
  privacyNoticeAvailable: boolean;
}) {
  const months = eventDate ? rentMonths(eventDate) : null;
  return (
    <fieldset className="relative space-y-5">
      <legend className="mb-3 font-heading text-lg font-semibold text-navy">Renta y tus datos</legend>
      <div className="rounded-2xl border border-border bg-mist p-5" aria-live="polite">
        <p className="text-foreground-secondary">
          <span className="font-heading text-2xl font-semibold text-navy">{monthlyCents === null ? "Por cotizar" : `${formatMoney(monthlyCents)} MXN`}</span>
          {monthlyCents !== null && " al mes, hasta el día de tu evento"}
        </p>
        {monthlyCents !== null && months !== null && (
          <p className="mt-1 text-sm text-foreground-secondary">
            {months} {months === 1 ? "mes" : "meses"} hasta el {formatDate(eventDate, fechaLarga)}: {formatMoney(monthlyCents * months)} MXN en total.
          </p>
        )}
        {eventDate && months === null && <p className="mt-1 text-sm text-magenta">La fecha del evento ya pasó: elige otra.</p>}
      </div>
      <ContactFields idPrefix={contact.idPrefix} values={contact.values} errors={contact.errors} tone="light" privacyNoticeAvailable={privacyNoticeAvailable} onChange={contact.change} />
    </fieldset>
  );
}

/** Después de pedirla: el folio, el enlace (por activar) y el panel del anfitrión. */
export function RequestReceived({ title, saved }: { title: string; saved: { slug: string; hostKey: string; reference: string } }) {
  return (
    <div className="space-y-6">
      <div role="status">
        <p className="text-sm font-semibold tracking-[0.14em] text-success uppercase">¡Listo!</p>
        <h2 className="mt-2 font-heading text-3xl font-semibold text-navy">Recibimos tu invitación</h2>
        <p className="mt-2 text-foreground-secondary">
          Te contactaremos por WhatsApp para confirmar el pago y activarla. Tu folio es <strong className="text-navy">{saved.reference}</strong>. No se hizo ningún cobro en línea.
        </p>
      </div>
      <SharePanel title={title} publicUrl={invitationUrl(saved.slug)} hostUrl={hostPanelUrl(saved.slug, saved.hostKey)} pending />
      <Button asChild variant="ghost">
        <Link href="/invitaciones#disenos">
          <ArrowLeft data-icon="inline-start" /> Crear otra invitación
        </Link>
      </Button>
    </div>
  );
}
