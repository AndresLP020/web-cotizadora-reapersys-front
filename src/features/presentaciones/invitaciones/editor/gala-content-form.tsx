"use client";

import { Check, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { GalaTemplate } from "../plantillas/gala/catalog";
import { inicialesDe } from "../plantillas/gala/format";
import type { GalaCategory, GalaContent, GalaEvent } from "../plantillas/gala/types";

type TextField = "frasePrevia" | "nombres" | "subtitulo" | "padrinos" | "vestimenta" | "versiculo" | "numeroDestacado" | "iniciales" | "textoBoton";

/** Límites (los mismos que valida la API). */
const MAX: Record<TextField, number> = {
  frasePrevia: 60,
  nombres: 60,
  subtitulo: 120,
  padrinos: 80,
  vestimenta: 60,
  versiculo: 140,
  numeroDestacado: 6,
  iniciales: 6,
  textoBoton: 40,
};
const EVENT_MAX = { etiqueta: 40, lugar: 100, direccion: 160 } as const;

const NOMBRES: Record<GalaCategory, { label: string; hint?: string }> = {
  boda: { label: "Nombres de los novios", hint: "Separa los nombres con «&» o «y» (Valeria & Andrés): algunos diseños los ponen en dos líneas." },
  xv: { label: "Nombre de la quinceañera" },
  bautizo: { label: "Nombre del bebé" },
  presentacion: { label: "Nombre del niño o la niña" },
  cumpleanos: { label: "Nombre del festejado" },
};

/** Colores sugeridos (además del color original del diseño). */
const PALETTE = ["#C9A24B", "#B76E79", "#7A2E3A", "#14213D", "#1F5E4A", "#7E5BA6", "#9AA3AF"];

function Row({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("space-y-2", className)}>{children}</div>;
}

function Legend({ children }: { children: ReactNode }) {
  return <legend className="mb-3 font-heading text-lg font-semibold text-navy">{children}</legend>;
}

/**
 * Formulario de una invitación de gala. Solo pide lo que muestra el diseño elegido
 * (padrinos, versículo, número grande, sello, cuenta regresiva, 1 o 2 eventos…).
 */
export function GalaContentForm({
  template,
  value,
  onChange,
  idPrefix = "gala",
}: {
  template: GalaTemplate;
  value: GalaContent;
  onChange: (next: GalaContent) => void;
  idPrefix?: string;
}) {
  const { meta, sample } = template;
  const uses = (f: GalaTemplate["meta"]["fields"][number]) => meta.fields.includes(f);
  const id = (f: string) => `${idPrefix}-${f}`;
  const set = <K extends keyof GalaContent>(f: K, v: GalaContent[K]) => onChange({ ...value, [f]: v });

  const counter = (len: number, max: number) =>
    len > max * 0.8 ? <p className={cn("text-xs", len > max ? "text-magenta" : "text-muted-foreground")}>{len}/{max}</p> : null;

  const text = (f: TextField, label: string, opts: { required?: boolean; multiline?: boolean; hint?: string; placeholder?: string } = {}) => (
    <Row>
      <Label htmlFor={id(f)}>{label}</Label>
      {opts.multiline ? (
        <Textarea id={id(f)} rows={2} required={opts.required} maxLength={MAX[f]} placeholder={opts.placeholder ?? sample[f]} value={value[f]} onChange={(e) => set(f, e.target.value)} />
      ) : (
        <Input id={id(f)} required={opts.required} maxLength={MAX[f]} placeholder={opts.placeholder ?? sample[f]} value={value[f]} onChange={(e) => set(f, e.target.value)} />
      )}
      {opts.hint && <p className="text-xs text-muted-foreground">{opts.hint}</p>}
      {counter(value[f].length, MAX[f])}
    </Row>
  );

  // ---- eventos
  const setEvent = (index: number, patch: Partial<GalaEvent>) => {
    const eventos = value.eventos.map((e, i) => (i === index ? { ...e, ...patch } : e));
    // La hora principal acompaña a la del primer evento mientras coincidan.
    const hora = index === 0 && patch.hora !== undefined && value.hora === value.eventos[0]?.hora ? patch.hora : value.hora;
    onChange({ ...value, eventos, hora });
  };
  const addEvent = () => onChange({ ...value, eventos: [...value.eventos, { etiqueta: "", hora: "", lugar: "", direccion: "" }] });
  const removeEvent = (index: number) => onChange({ ...value, eventos: value.eventos.filter((_, i) => i !== index) });

  const numeroLabel = meta.romano
    ? "Años que cumple (también se muestran en números romanos)"
    : template.category === "xv"
      ? "Número grande del diseño (XV)"
      : "Años que cumple";
  const colors = [sample.colorAcento, ...PALETTE.filter((c) => c.toUpperCase() !== sample.colorAcento.toUpperCase())];

  return (
    <div className="space-y-8">
      <fieldset className="space-y-4">
        <Legend>Nombres</Legend>
        {uses("frasePrevia") && text("frasePrevia", "Frase antes del nombre")}
        {text("nombres", NOMBRES[template.category].label, { required: true, hint: NOMBRES[template.category].hint })}
        {uses("subtitulo") && text("subtitulo", "Frase después del nombre", { multiline: true })}
        {(uses("numeroDestacado") || uses("iniciales")) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {uses("numeroDestacado") && text("numeroDestacado", numeroLabel, { hint: "Déjalo vacío para quitarlo del diseño." })}
            {uses("iniciales") &&
              text("iniciales", "Iniciales del sello", {
                placeholder: inicialesDe({ nombres: value.nombres || sample.nombres, iniciales: "" }, sample.iniciales.includes("&") ? "&" : "·"),
                hint: "Vacío: se usan las iniciales de los nombres.",
              })}
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <Legend>Fecha</Legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row>
            <Label htmlFor={id("fecha")}>Fecha del evento</Label>
            <Input id={id("fecha")} type="date" required value={value.fecha} onChange={(e) => set("fecha", e.target.value)} />
          </Row>
          <Row>
            <Label htmlFor={id("hora")}>Hora de inicio</Label>
            <Input id={id("hora")} type="time" required value={value.hora} onChange={(e) => set("hora", e.target.value)} />
            <p className="text-xs text-muted-foreground">Para la cuenta regresiva y «Agregar al calendario».</p>
          </Row>
        </div>
        {uses("cuentaRegresiva") && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3">
            <div>
              <Label htmlFor={id("cuenta")}>Cuenta regresiva</Label>
              <p className="text-xs text-muted-foreground">Días, horas, minutos y segundos que faltan (hora del centro de México).</p>
            </div>
            <Switch id={id("cuenta")} checked={value.mostrarCuentaRegresiva} onCheckedChange={(v) => set("mostrarCuentaRegresiva", v)} />
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <Legend>{meta.maxEventos > 1 ? "Eventos" : "Lugar"}</Legend>
        {value.eventos.map((e, i) => {
          const ex = sample.eventos[i] ?? sample.eventos[0]!;
          const p = (f: string) => id(`ev${i + 1}-${f}`);
          return (
            <div key={i} className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-navy">{meta.maxEventos > 1 ? `Evento ${i + 1}` : "Dónde y a qué hora"}</p>
                {i > 0 && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeEvent(i)}>
                    <Trash2 data-icon="inline-start" /> Quitar
                  </Button>
                )}
              </div>
              <div className={cn("grid gap-4", meta.eventoEtiqueta && "sm:grid-cols-[minmax(0,1fr)_9rem]")}>
                {meta.eventoEtiqueta && (
                  <Row>
                    <Label htmlFor={p("etiqueta")}>Nombre del evento</Label>
                    <Input id={p("etiqueta")} maxLength={EVENT_MAX.etiqueta} placeholder={ex.etiqueta || "Ceremonia"} value={e.etiqueta} onChange={(ev) => setEvent(i, { etiqueta: ev.target.value })} />
                  </Row>
                )}
                <Row>
                  <Label htmlFor={p("hora")}>Hora</Label>
                  <Input id={p("hora")} type="time" value={e.hora} onChange={(ev) => setEvent(i, { hora: ev.target.value })} />
                </Row>
              </div>
              <Row>
                <Label htmlFor={p("lugar")}>Lugar</Label>
                <Input id={p("lugar")} maxLength={EVENT_MAX.lugar} placeholder={ex.lugar} value={e.lugar} onChange={(ev) => setEvent(i, { lugar: ev.target.value })} />
              </Row>
              <Row>
                <Label htmlFor={p("direccion")}>{meta.eventoDireccion ? "Dirección o ciudad" : "Dirección (para «Cómo llegar»)"}</Label>
                <Input
                  id={p("direccion")}
                  maxLength={EVENT_MAX.direccion}
                  placeholder={ex.direccion || "Calle, número, colonia y ciudad"}
                  value={e.direccion}
                  onChange={(ev) => setEvent(i, { direccion: ev.target.value })}
                />
                {!meta.eventoDireccion && <p className="text-xs text-muted-foreground">No aparece en el diseño: abre Google Maps con el botón «Cómo llegar».</p>}
              </Row>
            </div>
          );
        })}
        {value.eventos.length < meta.maxEventos && (
          <Button type="button" variant="outline" onClick={addEvent}>
            <Plus data-icon="inline-start" /> Agregar otro evento (recepción, comida, fiesta…)
          </Button>
        )}
      </fieldset>

      {(uses("padrinos") || uses("vestimenta") || uses("versiculo")) && (
        <fieldset className="space-y-4">
          <Legend>Detalles</Legend>
          {uses("padrinos") && text("padrinos", "Padrinos", { hint: "Vacío: no se muestra." })}
          {uses("vestimenta") && text("vestimenta", "Código de vestimenta", { hint: "Vacío: no se muestra." })}
          {uses("versiculo") &&
            text("versiculo", template.category === "cumpleanos" ? "Frase final" : "Versículo o frase", { multiline: true, hint: "Vacío: no se muestra." })}
        </fieldset>
      )}

      <fieldset className="space-y-4">
        <Legend>Estilo</Legend>
        <Row>
          <p id={id("colorAcento")} className="text-sm font-medium">
            Color de acento (botón y detalles)
          </p>
          <div role="radiogroup" aria-labelledby={id("colorAcento")} className="flex flex-wrap items-center gap-3">
            {colors.map((c, i) => {
              const selected = value.colorAcento.toUpperCase() === c.toUpperCase();
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={i === 0 ? `Color original del diseño (${c})` : `Color ${c}`}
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
        {text("textoBoton", "Texto del botón", { required: true })}
      </fieldset>
    </div>
  );
}
