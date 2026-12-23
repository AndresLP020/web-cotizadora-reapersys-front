"use client";

import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { describedBy, Field, type FieldErrors, inputClass } from "../order-contact";
import { LINK_HINTS, LINK_LABELS } from "./links";
import { PdfInput, PhotoInput } from "./photo-input";
import type { CardDesignInfo, OptionalField } from "./registry";
import { DAY_NAMES } from "./schedule";
import { type CardContent, type CardPhotos, LINK_TYPES, type LinkType, type PhotoSlot, type Property, PROPERTY_SLOTS, type SectionKind, type TimeRange } from "./types";
import { emptyProperty, MAX, MAX_LINKS, MAX_PREMIUM_ITEMS, MAX_RANGES, maxItems, MIN_ITEMS, PROPERTY_MAX, requiredKeys, type TextKey } from "./validate";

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
  nombreTarjeta: "Nombre en el reverso",
  cargoTarjeta: "Texto bajo tu nombre en el reverso",
  subtituloPortada: "Texto bajo tu marca en la página",
  seccionAviso: "Aviso junto al título",
  enlaceTexto: "Texto del segundo enlace",
  enlaceUrl: "Destino del segundo enlace",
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
  nombreTarjeta: "Vacío = el nombre de la persona.",
  cargoTarjeta: "Vacío = tu cargo.",
  subtituloPortada: "Vacío = tu eslogan.",
  enlaceUrl: "Vacío = tu sitio web.",
};
const PROPERTY_LABELS: Record<Exclude<keyof Property, "foto">, string> = { nombre: "Nombre", zona: "Zona", precio: "Precio", recamaras: "Recámaras", banos: "Baños", metros: "Superficie", etiqueta: "Etiqueta" };
const PROPERTY_EXAMPLES: Partial<Record<keyof Property, string>> = { precio: "$5.2 MDP", metros: "320 m²", etiqueta: "En venta, Nuevo…" };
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
  enlaceUrl: { inputMode: "url" },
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
    <Field key={key} id={id(key)} label={design.labels?.[key] ?? LABELS[key]} error={errors[key]} hint={HINTS[key]} tone="light" required={required.includes(key)}>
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
  const removeItem = (index: number) => {
    const { foto } = content.seccionItems[index]!;
    if (foto) onPhoto(foto, null);
    onChange({ seccionItems: content.seccionItems.filter((_, j) => j !== index) });
  };
  const freeSlot = <S extends PhotoSlot>(slots: readonly S[], used: (PhotoSlot | undefined)[]): S | undefined => slots.find((slot) => !used.includes(slot));
  const setProperty = (index: number, patch: Partial<Property>) => onChange({ propiedades: content.propiedades.map((p, i) => (i === index ? { ...p, ...patch } : p)) });
  const withDetail = content.seccionTipo !== "etiquetas";
  const detail = design.detailLabel ?? (content.seccionTipo === "lista" ? "Precio" : "Detalle");
  const max = maxItems(design);

  return (
    <div className="space-y-8">
      <Group title="Tu negocio">
        {pair("nombreNegocio", "eslogan", "nombrePersona", "cargo", uses("descripcion") && "descripcion", uses("siglas") && "siglas", uses("cedulaProfesional") && "cedulaProfesional", uses("subtituloPortada") && "subtituloPortada")}
        {design.photos.length > 0 && (
          <div className="flex flex-wrap gap-4">
            {design.photos.map(({ slot, label }) => {
              const key = `foto-${slot}`;
              return (
                <div key={slot} className="w-28 space-y-1.5">
                  <span className="block text-sm font-medium text-deep">{label}</span>
                  <PhotoInput id={id(key)} label={label} src={photos[slot]} error={errors[key]} onPick={(file) => onPhoto(slot, file)} />
                  <Problem id={id(key)}>{errors[key]}</Problem>
                </div>
              );
            })}
          </div>
        )}
        {uses("galeria") && pair("galeriaTitulo", "galeriaUrl")}
        {uses("presentacion") && (
          <div>
            <PdfInput id={id("foto-presentacion")} src={photos.presentacion} error={errors["foto-presentacion"]} onPick={(file) => onPhoto("presentacion", file)} />
            <Problem id={id("foto-presentacion")}>{errors["foto-presentacion"]}</Problem>
          </div>
        )}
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

      {!design.noLinks && (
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
                    {LINK_TYPES.filter((tipo) => tipo !== "compartir" || design.nivel === "premium").map((tipo) => (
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
                    disabled={link.tipo === "horario" || link.tipo === "compartir"}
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
      )}

      {design.defaults.ctaTexto && (
        <Group title="Botón principal">
          {pair("ctaTexto", "ctaUrl")}
          {text("ctaMensaje")}
          {uses("enlace") && pair("enlaceTexto", "enlaceUrl")}
        </Group>
      )}

      {uses("propiedades") && (
        <Group title="Propiedades" hint={`Las del carrusel de tu página, hasta ${MAX_PREMIUM_ITEMS}. Cámbialas cuando quieras sin reimprimir tu tarjeta.`}>
          <ul className="space-y-4" id={id("propiedades")} tabIndex={-1}>
            {content.propiedades.map((property, i) => (
              <li key={property.foto} className="space-y-3 rounded-2xl border border-paper-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-deep">Propiedad {i + 1}</p>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Quitar la propiedad ${i + 1}`}
                    disabled={content.propiedades.length === 1}
                    onClick={() => {
                      onPhoto(property.foto, null);
                      onChange({ propiedades: content.propiedades.filter((_, j) => j !== i) });
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div className="w-28">
                    <PhotoInput id={id(`foto-${property.foto}`)} label={`Foto de la propiedad ${i + 1}`} src={photos[property.foto]} error={errors[`foto-${property.foto}`]} onPick={(file) => onPhoto(property.foto, file)} />
                    <Problem id={id(`foto-${property.foto}`)}>{errors[`foto-${property.foto}`]}</Problem>
                  </div>
                  <div className="grid min-w-52 flex-1 grid-cols-2 gap-2 sm:grid-cols-3">
                    {(Object.keys(PROPERTY_LABELS) as (keyof typeof PROPERTY_LABELS)[]).map((key) => (
                      <label key={key} className={cn("space-y-1 text-xs text-deep-muted", (key === "nombre" || key === "zona") && "col-span-2 sm:col-span-3")}>
                        {PROPERTY_LABELS[key]}
                        <input className={cn(small, "w-full")} maxLength={PROPERTY_MAX[key]} placeholder={PROPERTY_EXAMPLES[key]} value={property[key]} onChange={(e) => setProperty(i, { [key]: e.target.value })} />
                      </label>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Problem id={id("propiedades")}>{errors.propiedades}</Problem>
          {content.propiedades.length < MAX_PREMIUM_ITEMS && (
            <button
              type="button"
              className={smallButton}
              onClick={() => {
                const slot = freeSlot(PROPERTY_SLOTS, content.propiedades.map((p) => p.foto));
                if (slot) onChange({ propiedades: [...content.propiedades, emptyProperty(slot)] });
              }}
            >
              <Plus className="size-4" aria-hidden />
              Agregar propiedad
            </button>
          )}
        </Group>
      )}

      {design.sections && (
        <Group title="Contenido de tu página" hint="Precios, ofertas o servicios. Los puedes cambiar cuando quieras sin reimprimir tu tarjeta.">
          {uses("seccionAviso") ? pair("seccionTitulo", "seccionAviso") : text("seccionTitulo")}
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
              <li key={i} className="space-y-1">
                <div className="flex items-center gap-1.5">
                {item.foto && <PhotoInput compact id={id(`foto-${item.foto}`)} label={`Foto de ${item.nombre || `el elemento ${i + 1}`}`} src={photos[item.foto]} error={errors[`foto-${item.foto}`]} onPick={(file) => onPhoto(item.foto!, file)} />}
                <input aria-label={`Elemento ${i + 1}: nombre`} className={cn(small, "flex-[1.6]")} maxLength={40} value={item.nombre} onChange={(e) => setItem(i, { nombre: e.target.value })} />
                {uses("duracion") && (
                  <input aria-label={`Elemento ${i + 1}: duración`} placeholder="Duración" className={cn(small, "flex-[0.7]")} maxLength={16} value={item.nota ?? ""} onChange={(e) => setItem(i, { nota: e.target.value })} />
                )}
                {withDetail && (
                  <input
                    aria-label={`Elemento ${i + 1}: ${detail.toLowerCase()}`}
                    placeholder={detail}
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
                  onClick={() => removeItem(i)}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
                </div>
                {item.foto && <Problem id={id(`foto-${item.foto}`)}>{errors[`foto-${item.foto}`]}</Problem>}
              </li>
            ))}
          </ul>
          <Problem id={id("seccion")}>{errors.seccion}</Problem>
          {content.seccionItems.length < max && (
            <button
              type="button"
              className={smallButton}
              onClick={() => {
                const foto = design.itemPhotos && freeSlot(design.itemPhotos, content.seccionItems.map((item) => item.foto));
                onChange({ seccionItems: [...content.seccionItems, { nombre: "", detalle: "", ...(foto ? { foto } : {}) }] });
              }}
            >
              <Plus className="size-4" aria-hidden />
              Agregar elemento
            </button>
          )}
          {uses("seccionNota") && content.seccionTipo === "etiquetas" && text("seccionNota")}
          {uses("galeriaUrl") && text("galeriaUrl")}
          {uses("incluye") && <Includes id={id("incluye")} value={content.incluye} error={errors.incluye} onChange={(incluye) => onChange({ incluye })} />}
          {uses("etiquetas") && (
            <Field id={id("etiquetas")} label="Etiquetas bajo tu nombre" hint="Separadas por comas, hasta 6." tone="light">
              <TagsInput id={id("etiquetas")} value={content.etiquetas} onChange={(etiquetas) => onChange({ etiquetas })} />
            </Field>
          )}
        </Group>
      )}

      <Group title="Detalles de la tarjeta impresa" hint="El frente y el reverso toman los datos de arriba. Esto sí queda impreso.">
        {/* Los reversos Premium no llevan texto junto al símbolo NFC. */}
        {pair(uses("nombreTarjeta") && "nombreTarjeta", uses("cargoTarjeta") && "cargoTarjeta", uses("leyendaReverso") && "leyendaReverso", design.nivel === "estandar" && "textoChip")}
      </Group>
    </div>
  );
}

/** Meseros: renglones con palomita de lo que incluye el servicio. */
function Includes({ id, value, error, onChange }: { id: string; value: string[]; error: string | undefined; onChange: (value: string[]) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-deep">Lo que incluye</p>
      <ul className="space-y-2" id={id} tabIndex={-1}>
        {value.map((text, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <input aria-label={`Incluye ${i + 1}`} className={cn(small, "flex-1")} maxLength={30} value={text} onChange={(e) => onChange(value.map((t, j) => (j === i ? e.target.value : t)))} />
            <button type="button" className={iconButton} aria-label={`Quitar «${text || `incluye ${i + 1}`}»`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <Problem id={id}>{error}</Problem>
      {value.length < MAX_PREMIUM_ITEMS && (
        <button type="button" className={smallButton} onClick={() => onChange([...value, ""])}>
          <Plus className="size-4" aria-hidden />
          Agregar
        </button>
      )}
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
