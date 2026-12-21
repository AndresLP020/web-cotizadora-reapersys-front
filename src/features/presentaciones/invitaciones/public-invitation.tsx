"use client";

import { CalendarPlus, Check, Loader2, MapPin, PartyPopper } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { mapsUrl } from "./calendar";
import { invitationTitle } from "./invitation-info";
import type { PublicInvitation } from "./invitations";
import { sendRsvp } from "./invitations-client";
import { InvitationCanvas } from "./plantillas/canvas";
import { getTemplate } from "./plantillas/catalog";
import { getGalaTemplate } from "./plantillas/gala/catalog";
import { eventosDe } from "./plantillas/gala/format";

const ACTION = "border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white";

interface PlaceAction {
  label: string;
  /** Nombre accesible completo («Cómo llegar a la ceremonia: Parroquia…»). */
  aria: string;
  href: string;
}

/** Invitación pública a pantalla completa: el botón de la plantilla abre la confirmación de asistencia. */
export function PublicInvitationView({ invitation }: { invitation: PublicInvitation }) {
  const [open, setOpen] = useState(false);
  const confirm = () => setOpen(true);

  let canvas: ReactNode = null;
  const places: PlaceAction[] = [];
  if (invitation.family === "gala") {
    const t = getGalaTemplate(invitation.template);
    if (t) {
      const { Component } = t;
      canvas = <Component content={invitation.content} onConfirm={confirm} />;
    }
    const [e1, e2] = eventosDe(invitation.content);
    for (const e of [e1, e2]) {
      const href = e && mapsUrl(e);
      if (!e || !href) continue;
      const name = [e.lugar, e.direccion].filter(Boolean).join(", ");
      places.push({ label: e2 && e.etiqueta ? e.etiqueta : "Cómo llegar", aria: `Cómo llegar${e.etiqueta ? ` (${e.etiqueta})` : ""}: ${name}`, href });
    }
  } else {
    const t = getTemplate(invitation.template);
    if (t) {
      const { Component } = t;
      canvas = <Component content={invitation.content} onConfirm={confirm} />;
    }
    const href = mapsUrl(invitation.content);
    if (href) places.push({ label: "Cómo llegar", aria: "Cómo llegar", href });
  }

  return (
    <main className="flex h-dvh flex-col bg-[#0B0B10] text-white">
      <div className="min-h-0 flex-1 p-2 sm:p-4">
        <InvitationCanvas fit="contain">{canvas}</InvitationCanvas>
      </div>
      <nav aria-label="Acciones de la invitación" className="flex shrink-0 flex-wrap justify-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {places.map((p) => (
          <Button key={p.href} asChild variant="outline" className={ACTION}>
            <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={p.aria}>
              <MapPin data-icon="inline-start" /> {p.label}
            </a>
          </Button>
        ))}
        <Button asChild variant="outline" className={ACTION}>
          <a href={`/i/${invitation.slug}/calendario`} download={`invitacion-${invitation.slug}.ics`}>
            <CalendarPlus data-icon="inline-start" /> Agregar al calendario
          </a>
        </Button>
      </nav>
      <RsvpDialog slug={invitation.slug} title={invitationTitle(invitation)} open={open} onOpenChange={setOpen} />
    </main>
  );
}

function RsvpDialog({ slug, title, open, onOpenChange }: { slug: string; title: string; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [form, setForm] = useState({ name: "", attending: true, guests: 0, message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setState("sending");
    setError(null);
    try {
      await sendRsvp(slug, form);
      setState("done");
    } catch (e) {
      setState("idle");
      setError(
        e instanceof ApiError && e.status === 429
          ? "Recibimos varias confirmaciones desde tu conexión. Espera unos minutos e inténtalo de nuevo."
          : e instanceof ApiError && e.status === 400
            ? e.message
            : "No pudimos enviar tu confirmación. Revisa tu conexión e inténtalo de nuevo.",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        {state === "done" ? (
          <div className="space-y-4 py-4 text-center">
            <PartyPopper className="mx-auto size-10 text-royal" aria-hidden />
            <DialogTitle className="text-2xl">{form.attending ? "¡Gracias por confirmar!" : "Gracias por avisar"}</DialogTitle>
            <DialogDescription>{form.attending ? "Tu respuesta ya le llegó al anfitrión. ¡Nos vemos en la fiesta!" : "Tu respuesta ya le llegó al anfitrión."}</DialogDescription>
            <Button type="button" variant="brand" onClick={() => onOpenChange(false)}>
              Cerrar
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            className="space-y-5"
          >
            <DialogHeader>
              <DialogTitle>Confirma tu asistencia</DialogTitle>
              <DialogDescription>{title}</DialogDescription>
            </DialogHeader>
            <div role="radiogroup" aria-label="¿Asistirás?" className="grid grid-cols-2 gap-3">
              {[
                { value: true, label: "Sí voy" },
                { value: false, label: "No puedo" },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={form.attending === o.value}
                  onClick={() => setForm((f) => ({ ...f, attending: o.value }))}
                  className={cn(
                    "flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors",
                    form.attending === o.value ? "border-royal bg-royal text-white" : "border-border bg-white text-navy hover:bg-mist",
                  )}
                >
                  {form.attending === o.value && <Check className="size-4" aria-hidden />}
                  {o.label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="rsvp-name">Tu nombre</Label>
              <Input id="rsvp-name" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            {form.attending && (
              <div className="space-y-2">
                <Label htmlFor="rsvp-guests">Acompañantes (sin contarte a ti)</Label>
                <Input
                  id="rsvp-guests"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={20}
                  value={form.guests}
                  onChange={(e) => setForm((f) => ({ ...f, guests: Math.max(0, Math.min(20, Number(e.target.value) || 0)) }))}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="rsvp-message">Mensaje para el anfitrión (opcional)</Label>
              <Textarea id="rsvp-message" rows={3} maxLength={500} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
            </div>
            {/* Campo trampa para bots: invisible para personas. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
              <label>
                No llenar
                <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
              </label>
            </div>
            {error && (
              <p role="alert" className="rounded-xl border border-magenta/30 bg-magenta/5 px-4 py-3 text-sm text-magenta">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" variant="brand" disabled={state === "sending"}>
                {state === "sending" && <Loader2 className="animate-spin" data-icon="inline-start" />} Enviar respuesta
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
