"use client";

import { useMutation } from "@tanstack/react-query";
import { CalendarHeart, CheckCircle2, Copy, Loader2, Music, Plus, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";
import type { DigitalOrderReceipt, FieldKey, FileFieldKey, PublicDigitalTemplate, TemplateField } from "@/types/digital";
import { DetallePlayer } from "./detalles/detalle-player";
import { detalleFontsClassName } from "./detalles/fonts";
import { buildContent, checkLines, type DetalleDesign, type DetalleField, defaultText, getDetalleDesign } from "./detalles/registry";
import { priceLabel } from "./gift-catalog";
import { InvitationScreen, LinkPreviewCard } from "./gift-visuals";
import { AUDIO_ACCEPT, FIELD_LABELS, FIELD_MAX, MAX_AUDIO_BYTES, MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_TYPES } from "./labels";
import {
  ContactFields,
  type ContactValues,
  describedBy,
  describeOrderError,
  emptyContact,
  Field,
  type FieldErrors,
  inputClass,
  validateContact,
} from "./order-contact";
import { PhoneMockup } from "./phone-mockup";
import { SAMPLE_GIFT } from "./sample-content";

type TextKey = Exclude<FieldKey, FileFieldKey>;
type Values = Partial<Record<TextKey, string>>;

const PLACEHOLDERS: Partial<Record<TextKey, string>> = {
  recipientName: "Sofía",
  senderName: "Andrés",
  title: "Feliz cumpleaños, mi amor",
  message: "Lo que quieras decirle…",
  song: "https://open.spotify.com/track/…",
  place: "Sábado 8 pm, Casa de Ana",
  rsvp: "55 1234 5678",
};

function formatDate(value: string | undefined): string | null {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
}

/** Textos de un detalle que el editor trae escritos (los nombres se dejan vacíos). */
const PREFILLED = ["title", "message", "phrases", "bigPhrases", "ringText1", "ringText2", "letter", "fileName", "cardText"] as const;

function prefill(values: Values, previous: DetalleDesign | null, next: DetalleDesign | null): Values {
  const result = { ...values };
  for (const key of PREFILLED) {
    const current = result[key]?.trim() ?? "";
    const untouched = current === "" || (previous !== null && current === defaultText(previous, key));
    if (!untouched) continue;
    const asked = next?.fields.some((f) => f.key === key);
    result[key] = next && asked ? defaultText(next, key) : "";
  }
  return result;
}

/** Datos que se escriben en varios renglones. */
const MULTILINE = new Set<TextKey>(["message", "letter", "cardText", "phrases", "bigPhrases", "ringText1", "ringText2"]);

/**
 * Campos del formulario: los que pide la plantilla (con su «obligatorio» y su máximo). En los detalles que dibuja
 * el sitio van en el orden del diseño y con sus nombres («Frases que flotan», «Tu carta»…).
 */
function formFields(template: PublicDigitalTemplate, design: DetalleDesign | null): (TemplateField & { detail?: DetalleField })[] {
  if (!design) return template.fields;
  const asked = new Map(template.fields.map((f) => [f.key, f]));
  const ordered = design.fields.filter((d) => asked.has(d.key)).map((d) => ({ ...asked.get(d.key)!, detail: d }));
  const extra = template.fields.filter((f) => !design.fields.some((d) => d.key === f.key));
  return [...ordered, ...extra];
}

function validateFields(template: PublicDigitalTemplate, design: DetalleDesign | null, values: Values, photos: File[], audio: File | null): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of formFields(template, design)) {
    if (field.key === "audio") {
      if (field.required && !audio) errors.audio = "Sube la canción.";
      continue;
    }
    if (field.key === "photos") {
      const max = Math.min(field.max ?? MAX_PHOTOS, MAX_PHOTOS);
      if (field.required && photos.length === 0) errors.photos = "Sube al menos una foto.";
      if (photos.length > max) errors.photos = `Puedes subir hasta ${max} fotos.`;
      continue;
    }
    const value = values[field.key]?.trim() ?? "";
    const max = Math.min(field.max ?? FIELD_MAX[field.key], FIELD_MAX[field.key]);
    if (!value) {
      if (field.required) errors[field.key] = "Este dato es obligatorio.";
    } else if (value.length > max) errors[field.key] = `Máximo ${max} caracteres.`;
    else if (field.key === "song" && !/^https:\/\/\S+$/i.test(value)) errors[field.key] = "Pega un enlace que empiece con https://";
    else if (field.key === "rsvp" && !/^\+?[\d\s-]{10,20}$/.test(value)) errors[field.key] = "Escribe un WhatsApp de 10 dígitos.";
    else if (field.detail) {
      const problem = checkLines(field.detail, value);
      if (problem) errors[field.key] = problem;
    }
  }
  return errors;
}

/**
 * «Personaliza»: formulario generado con los campos de la plantilla elegida y, al lado, el celular
 * que se actualiza mientras se escribe y la vista previa del link tal como llegará por WhatsApp.
 * Al enviar se crea la solicitud (no se cobra en línea).
 */
export function GiftPersonalize({
  template,
  privacyNoticeAvailable,
  onChange,
}: {
  template: PublicDigitalTemplate | null;
  privacyNoticeAvailable: boolean;
  /** Vuelve al catálogo para elegir otra plantilla. */
  onChange: () => void;
}) {
  const formId = useId();
  const [values, setValues] = useState<Values>({});
  const [photos, setPhotos] = useState<File[]>([]);
  const [audio, setAudio] = useState<File | null>(null);
  const [contact, setContact] = useState<ContactValues>(emptyContact);
  // Errores y envío quedan asociados a la plantilla: al cambiarla, no se arrastran.
  const [errorsFor, setErrorsFor] = useState<{ slug: string | undefined; errors: FieldErrors }>({ slug: undefined, errors: {} });
  const [copied, setCopied] = useState(false);

  // Las miniaturas de las fotos se crean y liberan con la lista.
  const photoUrls = useMemo(() => photos.map((file) => URL.createObjectURL(file)), [photos]);
  useEffect(() => () => photoUrls.forEach((url) => URL.revokeObjectURL(url)), [photoUrls]);
  const audioUrl = useMemo(() => (audio ? URL.createObjectURL(audio) : null), [audio]);
  useEffect(
    () => () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    },
    [audioUrl],
  );

  // Detalles que dibuja el sitio: el editor usa sus campos y la vista previa es el detalle real.
  const design = getDetalleDesign(template?.slug);
  // Sus textos (título, frases, carta…) llegan escritos con los del diseño para editarlos; los nombres no, para que
  // nadie mande por error el detalle «para Adriana». Al cambiar de plantilla se reemplazan los que no se tocaron.
  const [prefilledFor, setPrefilledFor] = useState<string | null>(null);
  if (template && prefilledFor !== template.slug) {
    const previous = getDetalleDesign(prefilledFor);
    setPrefilledFor(template.slug);
    setValues((current) => prefill(current, previous, design));
  }

  const order = useMutation({
    mutationFn: async (orderSlug: string) => {
      const personalization = Object.fromEntries(Object.entries(values).filter(([, v]) => v && v.trim()));
      const form = new FormData();
      form.append(
        "payload",
        JSON.stringify({
          type: "detail",
          templateSlug: orderSlug,
          personalization,
          name: contact.name.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          consent: contact.consent,
          ...(contact.website ? { website: contact.website } : {}),
        }),
      );
      for (const photo of photos) form.append("photos", photo);
      if (audio && template?.fields.some((f) => f.key === "audio")) form.append("audio", audio);
      return apiFetch<DigitalOrderReceipt>("/digital-orders", { method: "POST", form });
    },
  });

  const slug = template?.slug;
  const errors = errorsFor.slug === slug ? errorsFor.errors : {};
  const setErrors = (next: FieldErrors | ((current: FieldErrors) => FieldErrors)) =>
    setErrorsFor({ slug, errors: typeof next === "function" ? next(errors) : next });
  const sameTemplate = order.variables === slug;

  const fields = template ? formFields(template, design) : [];
  const photoField = fields.find((f) => f.key === "photos");
  const maxPhotos = photoField ? Math.min(photoField.max ?? MAX_PHOTOS, MAX_PHOTOS) : 0;
  const set = (key: TextKey, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const chooseAudio = (file: File | undefined) => {
    if (!file) return;
    const okType = file.type.startsWith("audio/") || /\.(mp3|m4a|ogg|wav)$/i.test(file.name);
    if (!okType) return setErrors((e) => ({ ...e, audio: "La canción debe ser un archivo de audio (MP3, M4A, OGG o WAV)." }));
    if (file.size > MAX_AUDIO_BYTES) return setErrors((e) => ({ ...e, audio: `«${file.name}» pesa más de 10 MB.` }));
    setAudio(file);
    setErrors((e) => ({ ...e, audio: undefined }));
  };

  const addPhotos = (list: FileList | null) => {
    if (!list) return;
    const accepted: File[] = [];
    let problem: string | null = null;
    for (const file of Array.from(list)) {
      if (!PHOTO_TYPES.includes(file.type)) problem = "Las fotos deben ser JPEG, PNG o WebP.";
      else if (file.size > MAX_PHOTO_BYTES) problem = `«${file.name}» pesa más de 5 MB.`;
      else accepted.push(file);
    }
    const next = [...photos, ...accepted].slice(0, maxPhotos);
    if (photos.length + accepted.length > maxPhotos) problem = `Puedes subir hasta ${maxPhotos} fotos.`;
    setPhotos(next);
    setErrors((e) => ({ ...e, photos: problem ?? undefined }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!template) return;
    const found = { ...validateFields(template, design, values, photos, audio), ...validateContact(contact) };
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`${formId}-${first}`)?.focus();
      return;
    }
    order.mutate(template.slug);
  };

  const recipient = values.recipientName?.trim() || (design ? design.defaults.para : "") || SAMPLE_GIFT.recipient;
  const sender = values.senderName?.trim() || "";
  // Los detalles que dibuja el sitio se publican en el propio sitio: /d/para-nombre-xxxx.
  const domain = design ? new URL(publicEnv.NEXT_PUBLIC_SITE_URL).host : (template?.preview.domain ?? SAMPLE_GIFT.demoDomain);
  const exampleLink = `${domain}${design ? "/d" : ""}/para-${recipient
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
  const done = order.isSuccess && sameTemplate ? order.data : null;

  const copy = async () => {
    if (!done) return;
    try {
      await navigator.clipboard.writeText(done.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="personaliza" aria-labelledby="personaliza-title" className="scroll-mt-24 bg-gift-night py-20 text-night-text sm:py-24">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <p className="text-xs font-semibold tracking-[0.18em] text-gift uppercase">Personaliza</p>
        <h2 id="personaliza-title" tabIndex={-1} className="mt-3 text-4xl font-semibold tracking-[-0.03em] outline-none sm:text-5xl">
          Escribe y míralo al momento
        </h2>
        <p className="mt-3 max-w-2xl text-night-muted">La vista previa cambia mientras llenas los datos, y así se verá el link cuando lo mandes.</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          {/* Formulario */}
          <div className="relative rounded-[28px] bg-gift-form p-6 sm:p-8">
            {!template ? (
              <p className="text-night-muted">Elige una plantilla del catálogo para personalizarla aquí.</p>
            ) : done ? (
              <div role="status" className="flex flex-col items-start gap-4 py-6">
                <CheckCircle2 className="size-10 text-gift" aria-hidden />
                <h3 className="text-2xl font-semibold">Recibimos tu pedido</h3>
                <p className="text-night-muted">
                  Te contactaremos por WhatsApp para confirmar los detalles y la entrega de tu link. Tu folio es{" "}
                  <strong className="text-night-text">{done.reference}</strong>. No se hizo ningún cobro en línea.
                </p>
                <button type="button" onClick={onChange} className="h-11 rounded-xl border border-white/25 px-5 text-sm font-semibold hover:bg-white/10">
                  Ver más plantillas
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3">
                  <p className="min-w-0 text-sm">
                    <span className="text-night-muted">Plantilla elegida:</span> <strong className="font-semibold">{template.name}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={onChange}
                    className="min-h-11 shrink-0 px-2 text-sm font-semibold text-gift underline-offset-4 hover:underline"
                  >
                    Cambiar
                  </button>
                </div>

                {fields.map((field) => {
                  const id = `${formId}-${field.key}`;
                  if (field.key === "audio") {
                    return (
                      <Field
                        key={field.key}
                        id={id}
                        label={field.detail?.label ?? FIELD_LABELS.audio}
                        error={errors.audio}
                        hint={field.detail?.hint ?? "MP3, M4A, OGG o WAV de hasta 10 MB."}
                        tone="dark"
                        required={field.required}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            htmlFor={id}
                            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/30 px-4 text-sm text-night-muted hover:border-gift hover:text-gift"
                          >
                            <Music className="size-4" aria-hidden />
                            {audio ? "Cambiar canción" : "Elegir canción"}
                          </label>
                          {audio && (
                            <span className="inline-flex min-w-0 items-center gap-1 rounded-lg bg-white/8 py-1 pr-1 pl-3 text-sm">
                              <span className="max-w-48 truncate">{audio.name}</span>
                              <button
                                type="button"
                                onClick={() => setAudio(null)}
                                className="grid size-8 place-items-center rounded-md hover:bg-white/10"
                                aria-label="Quitar canción"
                              >
                                <X className="size-3.5" aria-hidden />
                              </button>
                            </span>
                          )}
                          <input
                            id={id}
                            type="file"
                            accept={AUDIO_ACCEPT}
                            className="sr-only"
                            aria-describedby={describedBy(id, errors.audio, "x")}
                            onChange={(e) => {
                              chooseAudio(e.target.files?.[0]);
                              e.target.value = "";
                            }}
                          />
                        </div>
                      </Field>
                    );
                  }
                  if (field.key === "photos") {
                    const slots = field.detail?.photoSlots;
                    return (
                      <Field
                        key={field.key}
                        id={id}
                        label={`${field.detail?.label ?? "Fotos"} (hasta ${maxPhotos})`}
                        error={errors.photos}
                        hint={[field.detail?.hint, "JPEG, PNG o WebP de hasta 5 MB."].filter(Boolean).join(" ")}
                        tone="dark"
                        required={field.required}
                      >
                        <div className="flex flex-wrap gap-2">
                          {photoUrls.map((url, index) => (
                            <div key={url} className="relative size-16 overflow-hidden rounded-xl border border-white/16">
                              {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local de la foto elegida */}
                              <img src={url} alt={slots?.[index] ?? `Foto ${index + 1}`} title={slots?.[index]} className="size-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setPhotos((list) => list.filter((_, i) => i !== index))}
                                className="absolute top-0.5 right-0.5 grid size-6 place-items-center rounded-full bg-night/80"
                                aria-label={`Quitar foto ${index + 1}`}
                              >
                                <X className="size-3.5" aria-hidden />
                              </button>
                            </div>
                          ))}
                          {photos.length < maxPhotos && (
                            <label
                              htmlFor={id}
                              className="grid size-16 cursor-pointer place-items-center rounded-xl border border-dashed border-white/30 text-night-muted hover:border-gift hover:text-gift"
                            >
                              <Plus className="size-5" aria-hidden />
                              <span className="sr-only">Agregar fotos</span>
                            </label>
                          )}
                          <input
                            id={id}
                            type="file"
                            accept={PHOTO_TYPES.join(",")}
                            multiple
                            className="sr-only"
                            aria-describedby={describedBy(id, errors.photos, "x")}
                            onChange={(e) => {
                              addPhotos(e.target.files);
                              e.target.value = "";
                            }}
                          />
                        </div>
                      </Field>
                    );
                  }
                  const key = field.key;
                  const max = Math.min(field.max ?? FIELD_MAX[key], FIELD_MAX[key]);
                  const common = {
                    id,
                    value: values[key] ?? "",
                    maxLength: max,
                    "aria-invalid": !!errors[key],
                    "aria-describedby": describedBy(id, errors[key], field.detail?.hint),
                    placeholder: design ? defaultText(design, key) || PLACEHOLDERS[key] : PLACEHOLDERS[key],
                  };
                  const label = field.detail?.label ?? (key === "rsvp" ? "Confirmar asistencia (tu WhatsApp para recibirlas)" : FIELD_LABELS[key]);
                  const lines = field.detail?.lines;
                  return (
                    <Field key={key} id={id} label={label} error={errors[key]} hint={field.detail?.hint} tone="dark" required={field.required}>
                      {MULTILINE.has(key) ? (
                        <textarea
                          {...common}
                          rows={lines ? Math.min(lines.max, 8) : 4}
                          className={cn(inputClass("dark"), "h-auto min-h-28 py-3")}
                          onChange={(e) => set(key, e.target.value)}
                        />
                      ) : (
                        <input
                          {...common}
                          type={key === "date" ? "date" : key === "song" ? "url" : key === "rsvp" ? "tel" : "text"}
                          className={cn(inputClass("dark"), key === "date" && "[color-scheme:dark]")}
                          onChange={(e) => set(key, e.target.value)}
                        />
                      )}
                    </Field>
                  );
                })}

                <div className="border-t border-white/10 pt-5">
                  <p className="mb-4 text-sm font-semibold">Tus datos para entregarte el link</p>
                  <ContactFields
                    idPrefix={formId}
                    values={contact}
                    errors={errors}
                    tone="dark"
                    privacyNoticeAvailable={privacyNoticeAvailable}
                    onChange={(patch) => setContact((c) => ({ ...c, ...patch }))}
                  />
                </div>

                {order.isError && sameTemplate && (
                  <p role="alert" className="rounded-xl bg-[rgba(255,180,194,0.1)] px-4 py-3 text-sm text-[#FFB4C2]">
                    {describeOrderError(order.error)}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <p className="text-sm text-night-muted">
                    Total <span className="ml-1 font-heading text-2xl font-semibold text-night-text">{priceLabel(template.priceCents)}</span>
                  </p>
                  <button
                    type="submit"
                    disabled={order.isPending}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-gift px-6 text-sm font-semibold text-on-gift hover:opacity-90 disabled:opacity-60"
                  >
                    {order.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                    Pedir mi detalle
                  </button>
                </div>
                <p className="text-xs text-night-muted">No cobramos en línea: te confirmamos el pedido por WhatsApp.</p>
              </form>
            )}
          </div>

          {/* Vista previa en vivo */}
          <div
            className={cn(
              "flex flex-col items-center gap-8 rounded-[28px] bg-gift-stage p-6 sm:flex-row sm:items-start sm:justify-center sm:p-8 lg:flex-col lg:items-center xl:flex-row xl:items-start",
              // El detalle real se queda a la vista mientras se llena el formulario.
              design && "lg:sticky lg:top-24 lg:self-start",
            )}
          >
            {design ? (
              <div className="flex flex-col items-center gap-3">
                <PhoneMockup width={230} label={`Vista previa en vivo del detalle para ${recipient}. Tócala para abrir la sorpresa.`} screen="#000" interactive>
                  <div className={`${detalleFontsClassName} absolute inset-0`}>
                    <DetallePlayer
                      slug={design.slug}
                      content={buildContent(design, values, design.fields.some((f) => f.photoSlots) ? photoUrls : [], "defaults")}
                      sample
                      songUrl={audioUrl}
                    />
                  </div>
                </PhoneMockup>
                <p className="max-w-[230px] text-center text-xs text-night-muted">Toca el botón del celular para ver la sorpresa.</p>
              </div>
            ) : (
              <PhoneMockup width={230} label={`Vista previa del detalle para ${recipient}`} screen={template?.colors.bg}>
                <InvitationScreen
                  recipient={recipient}
                  sender={sender}
                  title={values.title?.trim() || (template ? SAMPLE_GIFT.title : SAMPLE_GIFT.title)}
                  colors={template?.colors}
                  scale={1.05}
                >
                  <div className="mt-[6%] w-full space-y-2 text-left" style={{ color: template?.colors.ink }}>
                    {values.message?.trim() && <p className="line-clamp-3 text-[11px] leading-snug opacity-90">{values.message}</p>}
                    {formatDate(values.date) && (
                      <p className="flex items-center gap-1 text-[11px] font-semibold">
                        <CalendarHeart className="size-3" aria-hidden />
                        {formatDate(values.date)}
                      </p>
                    )}
                    {photoUrls.length > 0 && (
                      <div className="flex gap-1">
                        {photoUrls.slice(0, 3).map((url) => (
                          // eslint-disable-next-line @next/next/no-img-element -- vista previa local
                          <img key={url} src={url} alt="" className="size-9 rounded-md object-cover" />
                        ))}
                      </div>
                    )}
                  </div>
                </InvitationScreen>
              </PhoneMockup>
            )}

            <div className="w-full max-w-[280px]">
              <p className="text-xs font-semibold tracking-[0.18em] text-gift uppercase">Así se ve al mandarlo</p>
              <div className="mt-3 rounded-2xl rounded-tl-sm bg-chat p-2 shadow-lg">
                <LinkPreviewCard
                  className="w-full shadow-none"
                  colors={template?.colors}
                  imageLabel={`Para ${recipient}`}
                  title={`${sender || "Alguien"} te dejó una sorpresa`}
                  description={SAMPLE_GIFT.linkDescription}
                  domain={domain}
                />
                <p className="px-1.5 pt-2 text-[13px] break-all text-[#D9FDD3]">https://{exampleLink}</p>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/12 bg-gift-night p-2 pl-3">
                <span className="min-w-0 flex-1 truncate text-sm text-night-muted">{done ? `Folio ${done.reference}` : `https://${exampleLink}`}</span>
                <button
                  type="button"
                  onClick={copy}
                  disabled={!done}
                  title={done ? "Copiar folio" : "Disponible cuando hagas tu pedido"}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Copy className="size-4" aria-hidden />
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-night-muted">La imagen y el texto de la vista previa salen de la plantilla y sus nombres.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
