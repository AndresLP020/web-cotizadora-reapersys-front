"use client";

import { ArrowDown, ArrowUp, Copy, ImagePlus, Plus, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PHOTO_TYPES } from "../labels";
import { describedBy, Field, type FieldErrors, inputClass } from "../order-contact";
import { LINK_HINTS, LINK_LABELS } from "./links";
import type { CardDesignInfo, OptionalField } from "./registry";
import { DAY_NAMES } from "./schedule";
import { type CardContent, type CardPhotos, LINK_TYPES, type LinkType, type PhotoSlot, type SectionKind, type TimeRange } from "./types";
import { MAX, MAX_ITEMS, MAX_LINKS, MAX_RANGES, MIN_ITEMS, requiredKeys, type TextKey } from "./validate";

const LABELS: Record<TextKey, string> = {
  nombreNegocio: "Nombre del negocio",
  eslogan: "Eslogan",
  nombrePersona: "Nombre de la persona",
  cargo: "Cargo",
  descripcion: "Descripción bajo el nombre",
  siglas: "Siglas",
  telefono: "Teléfono",
  whatsapp: "WhatsApp",
  correo: "Correo",
  sitioWeb: "Sitio web",
  direccion: "Dirección",
  direccionCorta: "Dirección en la tarjeta",
  notaDireccion: "Texto antes de la dirección",
  mapsUrl: "Enlace de Google Maps",
  instagram: "Instagram",
  leyendaReverso: "Última línea del reverso",
  textoChip: "Texto junto al símbolo NFC",
  notaHorario: "Nota junto al aviso de abierto",
  ctaTexto: "Texto del botón",
  ctaUrl: "Enlace del botón",
  ctaMensaje: "Mensaje de WhatsApp",
  seccionTitulo: "Título de la sección",
  seccionNota: "Nota de la sección",
  galeriaTitulo: "Título de la galería",
  galeriaUrl: "Enlace de «Ver todo»",
  cedulaProfesional: "Cédula profesional",
  telefonoUrgencias: "Teléfono de urgencias",
};
const HINTS: Partial<Record<TextKey, string>> = {
  descripcion: "Vacío = tu cargo.",
  siglas: "Hasta 3 letras. Vacío = tus iniciales.",
  whatsapp: "Vacío = tu teléfono.",
  direccionCorta: "Vacío = la dirección completa.",
  mapsUrl: "Vacío = se busca tu dirección.",
  leyendaReverso: "Vacío = tu Instagram.",
  notaHorario: "Por ejemplo «Grúa 24 h».",
  ctaUrl: "Vacío = abre tu WhatsApp con el mensaje de abajo.",
  ctaMensaje: "Lo que aparece ya escrito cuando te contactan.",
  galeriaUrl: "Vacío = tu sitio web.",
  telefonoUrgencias: "Para el botón «Urgencias: llamar ahora».",
};
const INPUT: Partial<Record<TextKey, { type?: string; inputMode?: "tel" | "email" | "url" | "numeric" }>> = {
  telefono: { type: "tel" },
  whatsapp: { type: "tel" },
  telefonoUrgencias: { type: "tel" },
  correo: { type: "email" },
  // type=text: se acepta «mi-sitio.mx» sin https://.
  sitioWeb: { inputMode: "url" },
  mapsUrl: { inputMode: "url" },
  ctaUrl: { inputMode: "url" },
  galeriaUrl: { inputMode: "url" },
  cedulaProfesional: { inputMode: "numeric" },
};
const KIND_LABELS: Record<SectionKind, string> = { lista: "Lista con precio", cuadricula: "Cuadrícula", etiquetas: "Etiquetas" };

const smallButton = "inline-flex h-10 items-center gap-1.5 rounded-lg border border-paper-line bg-white px-3 text-sm font-medium text-deep hover:border-deep/40 disabled:opacity-40";
const iconButton = "grid size-10 shrink-0 place-items-center rounded-lg text-deep-muted hover:bg-deep/5 hover:text-deep disabled:opacity-30";
const small = cn(inputClass("light"), "h-11 min-w-0 px-3");

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4 border-t border-paper-line pt-6">
      <legend className="float-left mb-1 w-full text-lg font-semibold text-deep">{title}</legend>
      <div className="clear-both space-y-4">
        {hint && <p className="-mt-3 text-sm text-deep-muted">{hint}</p>}
        {children}
      </div>
    </fieldset>
  );
}

function Problem({ id, children }: { id: string; children: string | undefined }) {
  return children ? (
    <p id={`${id}-error`} className="text-sm text-magenta">
      {children}
    </p>
  ) : null;
}

/**
 * Formulario con todo lo editable de una tarjeta. Solo muestra los campos que usa el diseño. Lo usan el pedido
 * (/tarjetas-nfc/personalizar) y el enlace privado del cliente (/t/[slug]/editar).
 */
export function CardEditor({
  design,
  content,
  photos,
  errors,
  idPrefix,
  onChange,
  onPhoto,
}: {
  design: CardDesignInfo;
  content: CardContent;
  photos: CardPhotos;
  errors: FieldErrors;
  idPrefix: string;
  onChange: (patch: Partial<CardContent>) => void;
  onPhoto: (slot: PhotoSlot, file: File | null) => void;
}) {
  const uses = (field: OptionalField) => design.optional.includes(field);
  const required = requiredKeys(design.slug);
  const id = (name: string) => `${idPrefix}-${name}`;

  const text = (key: TextKey) => (
    <Field key={key} id={id(key)} label={LABELS[key]} error={errors[key]} hint={HINTS[key]} tone="light" required={required.includes(key)}>
      <input
        id={id(key)}
        className={inputClass("light")}
        value={content[key]}
        maxLength={MAX[key]}
        {...INPUT[key]}
        aria-invalid={!!errors[key]}
        aria-describedby={describedBy(id(key), errors[key], HINTS[key])}
        onChange={(e) => onChange({ [key]: e.target.value })}
      />
    </Field>
  );
  const pair = (...keys: (TextKey | false)[]) => <div className="grid gap-4 sm:grid-cols-2">{keys.filter((k): k is TextKey => k !== false).map(text)}</div>;

  const setDay = (day: number, ranges: TimeRange[]) => onChange({ horario: content.horario.map((r, i) => (i === day ? ranges : r)) });
  const setLink = (index: number, patch: Partial<CardContent["accesos"][number]>) => onChange({ accesos: content.accesos.map((a, i) => (i === index ? { ...a, ...patch } : a)) });
  const setItem = (index: number, patch: Partial<CardContent["seccionItems"][number]>) => onChange({ seccionItems: content.seccionItems.map((a, i) => (i === index ? { ...a, ...patch } : a)) });
  const moveItem = (index: number, delta: -1 | 1) => {
    const list = [...content.seccionItems];
    const [item] = list.splice(index, 1);
    list.splice(index + delta, 0, item!);
    onChange({ seccionItems: list });
  };
  const withDetail = content.seccionTipo !== "etiquetas";

  return (
    <div className="space-y-8">
      <Group title="Tu negocio">
        {pair("nombreNegocio", "eslogan", "nombrePersona", "cargo", uses("descripcion") && "descripcion", uses("siglas") && "siglas", uses("cedulaProfesional") && "cedulaProfesional")}
        {design.photos.length > 0 && (
          <div className="flex flex-wrap gap-4">
            {design.photos.map(({ slot, label }) => {
              const key = `foto-${slot}`;
              return (
                <div key={slot} className="w-28 space-y-1.5">
                  <span className="block text-sm font-medium text-deep">{label}</span>
                  <div className="relative">
                    <label
                      htmlFor={id(key)}
                      className="grid size-28 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-deep/30 bg-white text-deep-muted focus-within:border-nfc-deep hover:border-nfc-deep hover:text-nfc-deep"
                    >
                      {photos[slot] ? (
                        // eslint-disable-next-line @next/next/no-img-element -- foto elegida en el navegador o servida por la API
                        <img src={photos[slot]} alt={`${label} elegida`} className="size-full object-cover" />
                      ) : (
                        <ImagePlus className="size-6" aria-hidden />
                      )}
                      <span className="sr-only">{photos[slot] ? `Cambiar ${label}` : `Subir ${label}`}</span>
                      <input
                        id={id(key)}
                        type="file"
                        accept={PHOTO_TYPES.join(",")}
                        className="sr-only"
                        aria-describedby={errors[key] ? `${id(key)}-error` : undefined}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onPhoto(slot, file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {photos[slot] && (
                      <button type="button" onClick={() => onPhoto(slot, null)} aria-label={`Quitar ${label}`} className="absolute -top-2 -right-2 grid size-8 place-items-center rounded-full bg-deep text-white">
                        <X className="size-4" aria-hidden />
                      </button>
                    )}
                  </div>
                  <Problem id={id(key)}>{errors[key]}</Problem>
                </div>
              );
            })}
          </div>
        )}
        {uses("galeria") && pair("galeriaTitulo", "galeriaUrl")}
      </Group>

      <Group title="Contacto">
        {pair("telefono", "whatsapp", uses("telefonoUrgencias") && "telefonoUrgencias", "correo", "sitioWeb", "instagram")}
        {text("direccion")}
        {pair(uses("direccionCorta") && "direccionCorta", uses("notaDireccion") && "notaDireccion", "mapsUrl")}
      </Group>

      {design.usesSchedule && (
        <Group title="Horario" hint="Con él se calcula el aviso de abierto o cerrado, con la hora del centro de México. Si cierras después de medianoche, pon la hora tal cual (18:00 a 02:00).">
          <ul className="space-y-3" id={id("horario")} tabIndex={-1}>
            {DAY_NAMES.map((name, day) => {
              const ranges = content.horario[day] ?? [];
              return (
                <li key={name} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <label className="flex min-h-11 w-32 items-center gap-2.5 text-sm font-medium text-deep capitalize">
                    <input type="checkbox" className="size-5 accent-[var(--rs-nfc-deep)]" checked={ranges.length > 0} onChange={(e) => setDay(day, e.target.checked ? [{ abre: "09:00", cierra: "18:00" }] : [])} />
                    {name}
                  </label>
                  {ranges.length === 0 ? (
                    <span className="text-sm text-deep-muted">Cerrado</span>
                  ) : (
                    <div className="space-y-2">
                      {ranges.map((range, i) => (
                        <div key={i} className="flex items-center gap-2">
                          {(["abre", "cierra"] as const).map((edge) => (
                            <input
                              key={edge}
                              type="time"
                              aria-label={`${name}: ${edge}${ranges.length > 1 ? `, turno ${i + 1}` : ""}`}
                              className={cn(small, "w-[7.4rem]")}
                              value={range[edge]}
                              onChange={(e) => setDay(day, ranges.map((r, j) => (j === i ? { ...r, [edge]: e.target.value } : r)))}
                            />
                          ))}
                          {i > 0 ? (
                            <button type="button" className={iconButton} aria-label={`Quitar turno ${i + 1} del ${name}`} onClick={() => setDay(day, ranges.filter((_, j) => j !== i))}>
                              <X className="size-4" aria-hidden />
                            </button>
                          ) : (
                            ranges.length < MAX_RANGES && (
                              <button type="button" className={iconButton} aria-label={`Agregar otro turno el ${name}`} onClick={() => setDay(day, [...ranges, { abre: "16:00", cierra: "19:00" }])}>
                                <Plus className="size-4" aria-hidden />
                              </button>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {day === 0 && ranges.length > 0 && (
                    <button type="button" className={smallButton} onClick={() => onChange({ horario: content.horario.map((r, i) => (i > 0 && r.length > 0 ? ranges.map((x) => ({ ...x })) : r)) })}>
                      <Copy className="size-4" aria-hidden />
                      Igual en los días abiertos
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <Problem id={id("horario")}>{errors.horario}</Problem>
          {uses("notaHorario") && text("notaHorario")}
        </Group>
      )}

      <Group title="Accesos rápidos" hint="Los botones redondos de tu página. Si dejas el destino vacío, usan tus datos de contacto.">
        <ul className="space-y-4">
          {content.accesos.map((link, i) => {
            const key = `accesos-${i}`;
            return (
              <li key={i} className="space-y-1.5">
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[9rem_8rem_1fr_auto]">
                  <select
                    aria-label={`Acción del botón ${i + 1}`}
                    className={small}
                    value={link.tipo}
                    onChange={(e) => {
                      const tipo = e.target.value as LinkType;
                      setLink(i, { tipo, destino: "", etiqueta: LINK_LABELS[tipo] });
                    }}
                  >
                    {LINK_TYPES.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {LINK_LABELS[tipo]}
                      </option>
                    ))}
                  </select>
                  <input
                    id={id(key)}
                    aria-label={`Texto del botón ${i + 1}`}
                    aria-invalid={!!errors[key]}
                    aria-describedby={errors[key] ? `${id(key)}-error` : undefined}
                    className={small}
                    maxLength={14}
                    value={link.etiqueta}
                    onChange={(e) => setLink(i, { etiqueta: e.target.value })}
                  />
                  <input
                    aria-label={`Destino del botón ${i + 1}`}
                    className={cn(small, "max-sm:order-last max-sm:col-span-3")}
                    maxLength={500}
                    placeholder={LINK_HINTS[link.tipo]}
                    title={LINK_HINTS[link.tipo]}
                    disabled={link.tipo === "horario"}
                    value={link.destino}
                    onChange={(e) => setLink(i, { destino: e.target.value })}
                  />
                  <button type="button" className={iconButton} aria-label={`Quitar el botón ${i + 1}`} onClick={() => onChange({ accesos: content.accesos.filter((_, j) => j !== i) })}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                <Problem id={id(key)}>{errors[key]}</Problem>
              </li>
            );
          })}
        </ul>
        {content.accesos.length < MAX_LINKS && (
          <button type="button" className={smallButton} onClick={() => onChange({ accesos: [...content.accesos, { tipo: "enlace", etiqueta: "", destino: "" }] })}>
            <Plus className="size-4" aria-hidden />
            Agregar botón
          </button>
        )}
      </Group>

      {design.defaults.ctaTexto && (
        <Group title="Botón principal">
          {pair("ctaTexto", "ctaUrl")}
          {text("ctaMensaje")}
        </Group>
      )}

      {design.sections && (
        <Group title="Contenido de tu página" hint="Precios, ofertas o servicios. Los puedes cambiar cuando quieras sin reimprimir tu tarjeta.">
          {text("seccionTitulo")}
          {design.sections.length > 1 && (
            <div role="group" aria-label="Cómo se muestra" className="flex flex-wrap gap-2">
              {design.sections.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={content.seccionTipo === kind}
                  onClick={() => onChange({ seccionTipo: kind })}
                  className={cn("h-11 rounded-full border px-4 text-sm font-medium", content.seccionTipo === kind ? "border-deep bg-deep text-white" : "border-paper-line bg-white text-deep hover:border-deep/40")}
                >
                  {KIND_LABELS[kind]}
                </button>
              ))}
            </div>
          )}
          <ul className="space-y-2" id={id("seccion")} tabIndex={-1}>
            {content.seccionItems.map((item, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <input aria-label={`Elemento ${i + 1}: nombre`} className={cn(small, "flex-[1.6]")} maxLength={40} value={item.nombre} onChange={(e) => setItem(i, { nombre: e.target.value })} />
                {withDetail && (
                  <input
                    aria-label={`Elemento ${i + 1}: ${content.seccionTipo === "lista" ? "precio" : "detalle"}`}
                    placeholder={content.seccionTipo === "lista" ? "Precio" : "Detalle"}
                    className={cn(small, "flex-1")}
                    maxLength={30}
                    value={item.detalle}
                    onChange={(e) => setItem(i, { detalle: e.target.value })}
                  />
                )}
                <button type="button" className={cn(iconButton, "max-sm:hidden")} aria-label={`Subir el elemento ${i + 1}`} disabled={i === 0} onClick={() => moveItem(i, -1)}>
                  <ArrowUp className="size-4" aria-hidden />
                </button>
                <button type="button" className={cn(iconButton, "max-sm:hidden")} aria-label={`Bajar el elemento ${i + 1}`} disabled={i === content.seccionItems.length - 1} onClick={() => moveItem(i, 1)}>
                  <ArrowDown className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  aria-label={`Quitar el elemento ${i + 1}`}
                  disabled={content.seccionItems.length <= MIN_ITEMS}
                  onClick={() => onChange({ seccionItems: content.seccionItems.filter((_, j) => j !== i) })}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Problem id={id("seccion")}>{errors.seccion}</Problem>
          {content.seccionItems.length < MAX_ITEMS && (
            <button type="button" className={smallButton} onClick={() => onChange({ seccionItems: [...content.seccionItems, { nombre: "", detalle: "" }] })}>
              <Plus className="size-4" aria-hidden />
              Agregar elemento
            </button>
          )}
          {uses("seccionNota") && content.seccionTipo === "etiquetas" && text("seccionNota")}
          {uses("etiquetas") && (
            <Field id={id("etiquetas")} label="Etiquetas bajo tu nombre" hint="Separadas por comas, hasta 6." tone="light">
              <TagsInput id={id("etiquetas")} value={content.etiquetas} onChange={(etiquetas) => onChange({ etiquetas })} />
            </Field>
          )}
        </Group>
      )}

      <Group title="Detalles de la tarjeta impresa" hint="El frente y el reverso toman los datos de arriba. Esto sí queda impreso.">
        {pair(uses("leyendaReverso") && "leyendaReverso", "textoChip")}
      </Group>
    </div>
  );
}

/** Lista separada por comas; conserva lo que se está escribiendo (una coma al final no se pierde). */
function TagsInput({ id, value, onChange }: { id: string; value: string[]; onChange: (tags: string[]) => void }) {
  return (
    <input
      id={id}
      className={inputClass("light")}
      aria-describedby={`${id}-hint`}
      defaultValue={value.join(", ")}
      maxLength={160}
      onChange={(e) =>
        onChange(
          e.target.value
            .split(",")
            .map((t) => t.trim().slice(0, 24))
            .filter(Boolean)
            .slice(0, 6),
        )
      }
    />
  );
}
