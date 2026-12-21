"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { InvitationTemplate } from "../plantillas/catalog";
import type { InvitationContent } from "../plantillas/types";

type Field = keyof InvitationContent;

/** Nombre genérico de cada dato (cada plantilla puede renombrarlo). */
const LABELS: Record<Field, string> = {
  festejado: "Festejado o anfitrión",
  eventoTitulo: "Título del evento",
  subtitulo: "Frase de entrada",
  fecha: "Fecha",
  hora: "Hora",
  horaFin: "Hora de término (opcional)",
  lugar: "Lugar",
  direccion: "Dirección",
  dressCode: "Código de vestimenta",
  notaExtra: "Nota extra",
  colorAcento: "Color",
  textoBoton: "Texto del botón",
};

/** Límites (los mismos que valida la API). */
const MAX: Partial<Record<Field, number>> = {
  festejado: 80,
  eventoTitulo: 80,
  subtitulo: 120,
  lugar: 120,
  direccion: 160,
  dressCode: 80,
  notaExtra: 240,
  textoBoton: 40,
};

function Row({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("space-y-2", className)}>{children}</div>;
}

/**
 * Formulario con los datos de una invitación animada. Solo pide los datos que la plantilla muestra,
 * con el nombre que tienen en ese diseño.
 */
export function ContentForm({
  template,
  value,
  onChange,
  idPrefix = "inv",
}: {
  template: InvitationTemplate;
  value: InvitationContent;
  onChange: (next: InvitationContent) => void;
  idPrefix?: string;
}) {
  const shown = (f: Field) => !template.hiddenFields.includes(f);
  const label = (f: Field) => template.labels[f] ?? LABELS[f];
  const set = (f: Field, v: string) => onChange({ ...value, [f]: v });
  const id = (f: Field) => `${idPrefix}-${f}`;
  const counter = (f: Field) => {
    const max = MAX[f];
    if (!max) return null;
    const len = value[f].length;
    return len > max * 0.8 ? <p className={cn("text-xs", len > max ? "text-magenta" : "text-muted-foreground")}>{len}/{max}</p> : null;
  };
  const text = (f: Field, opts: { required?: boolean; placeholder?: string; multiline?: boolean; hint?: string } = {}) =>
    shown(f) && (
      <Row>
        <Label htmlFor={id(f)}>{label(f)}</Label>
        {opts.multiline ? (
          <Textarea
            id={id(f)}
            rows={2}
            required={opts.required}
            maxLength={MAX[f]}
            placeholder={opts.placeholder}
            value={value[f]}
            onChange={(e) => set(f, e.target.value)}
          />
        ) : (
          <Input id={id(f)} required={opts.required} maxLength={MAX[f]} placeholder={opts.placeholder} value={value[f]} onChange={(e) => set(f, e.target.value)} />
        )}
        {opts.hint && <p className="text-xs text-muted-foreground">{opts.hint}</p>}
        {counter(f)}
      </Row>
    );

  return (
    <div className="space-y-6">
      <fieldset className="space-y-4">
        <legend className="mb-3 font-heading text-lg font-semibold text-navy">Textos</legend>
        {text("festejado", { placeholder: template.sample.festejado })}
        {text("eventoTitulo", { required: true, multiline: true, placeholder: template.sample.eventoTitulo.replace("\n", " "), hint: "Usa Enter para partir el título en líneas." })}
        {text("subtitulo", { placeholder: template.sample.subtitulo.replace("\n", " "), multiline: template.sample.subtitulo.includes("\n") })}
        {text("notaExtra", { multiline: true, placeholder: template.sample.notaExtra.replace("\n", " ") })}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 font-heading text-lg font-semibold text-navy">Cuándo y dónde</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Row>
            <Label htmlFor={id("fecha")}>{label("fecha")}</Label>
            <Input id={id("fecha")} type="date" required value={value.fecha} onChange={(e) => set("fecha", e.target.value)} />
          </Row>
          <Row>
            <Label htmlFor={id("hora")}>{label("hora")}</Label>
            <Input id={id("hora")} type="time" required value={value.hora} onChange={(e) => set("hora", e.target.value)} />
          </Row>
          <Row>
            <Label htmlFor={id("horaFin")}>{label("horaFin")}</Label>
            <Input id={id("horaFin")} type="time" value={value.horaFin} onChange={(e) => set("horaFin", e.target.value)} />
          </Row>
        </div>
        {text("lugar", { placeholder: template.sample.lugar })}
        {text("direccion", { placeholder: template.sample.direccion, hint: "Se usa en el botón «Cómo llegar» (Google Maps)." })}
        {text("dressCode", { placeholder: template.sample.dressCode })}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 font-heading text-lg font-semibold text-navy">Estilo</legend>
        <Row>
          <p id={id("colorAcento")} className="text-sm font-medium">
            {template.colorLabel}
          </p>
          <div role="radiogroup" aria-labelledby={id("colorAcento")} className="flex flex-wrap items-center gap-3">
            {template.colors.map((c) => {
              const selected = value.colorAcento.toUpperCase() === c.toUpperCase();
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`Color ${c}`}
                  onClick={() => set("colorAcento", c)}
                  className={cn(
                    "grid size-10 place-items-center rounded-full border-2 transition-transform hover:scale-105",
                    selected ? "border-navy" : "border-transparent ring-1 ring-border",
                  )}
                  style={{ background: c }}
                >
                  {selected && <Check className="size-4 text-white mix-blend-difference" aria-hidden />}
                </button>
              );
            })}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-2 text-sm hover:bg-mist">
              <input
                type="color"
                className="size-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                value={value.colorAcento}
                onChange={(e) => set("colorAcento", e.target.value.toUpperCase())}
                aria-label="Elegir otro color"
              />
              Otro color
            </label>
          </div>
        </Row>
        {text("textoBoton", { required: true, placeholder: template.sample.textoBoton })}
      </fieldset>
    </div>
  );
}
