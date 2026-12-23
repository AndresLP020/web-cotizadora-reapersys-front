"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Download, ExternalLink, KeyRound, Loader2, MailPlus, Pencil, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/features/admin/admin-api";
import { ContractLink } from "@/features/admin/billing/contract-link";
import { useCan } from "@/features/admin/session";
import type { AdminInvitation, AdminInvitationRsvp } from "@/features/admin/types";
import { centsToInput, EmptyState, ErrorState, formatDateTime, PageHeader, Panel, parsePesosInput, StatusPill, TableSkeleton, useAdminMutation } from "@/features/admin/ui";
import { ContentForm } from "@/features/presentaciones/invitaciones/editor/content-form";
import { GalaContentForm } from "@/features/presentaciones/invitaciones/editor/gala-content-form";
import { LivePreview } from "@/features/presentaciones/invitaciones/editor/live-preview";
import { designName, invitationTitle, mainPlace } from "@/features/presentaciones/invitaciones/invitation-info";
import { INVITATION_TEMPLATES, getTemplate } from "@/features/presentaciones/invitaciones/plantillas/catalog";
import { invitationFontsClassName } from "@/features/presentaciones/invitaciones/plantillas/fonts";
import { fechaLarga, formatDate } from "@/features/presentaciones/invitaciones/plantillas/format";
import { GALA_CATEGORIES, GALA_TEMPLATES, getGalaTemplate } from "@/features/presentaciones/invitaciones/plantillas/gala/catalog";
import { horaH } from "@/features/presentaciones/invitaciones/plantillas/gala/format";
import type { GalaContent } from "@/features/presentaciones/invitaciones/plantillas/gala/types";
import type { InvitationContent, TemplateId } from "@/features/presentaciones/invitaciones/plantillas/types";
import { cn } from "@/lib/utils";

const QUERY_KEY = ["admin", "invitations"] as const;
const origin = () => (typeof window === "undefined" ? "" : window.location.origin);
const titleOf = (inv: AdminInvitation) => invitationTitle(inv);

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function InvitationsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminInvitation | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminInvitation | null>(null);
  const [rsvpsOf, setRsvpsOf] = useState<AdminInvitation | null>(null);
  const [hostLink, setHostLink] = useState<{ slug: string; url: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const pricing = useQuery({ queryKey: ["admin", "invitation-pricing"], queryFn: () => adminApi.get<{ monthlyCents: number }>("/invitation-pricing") });
  const { data, isPending, error } = useQuery({ queryKey: QUERY_KEY, queryFn: () => adminApi.get<{ items: AdminInvitation[] }>("/admin/invitations") });

  const togglePublish = useAdminMutation({
    mutationFn: ({ id, status }: { id: string; status: AdminInvitation["status"] }) => adminApi.send("PATCH", `/admin/invitations/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
  const resetKey = useAdminMutation({
    mutationFn: (id: string) => adminApi.send<{ slug: string; hostKey: string }>("POST", `/admin/invitations/${id}/host-key`),
    onSuccess: (r) => setHostLink({ slug: r.slug, url: `${origin()}/panel/${r.slug}?key=${encodeURIComponent(r.hostKey)}` }),
  });

  const copyLink = async (slug: string) => {
    if (await copyText(`${origin()}/i/${slug}`)) {
      setCopied(slug);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  return (
    <div className={invitationFontsClassName}>
      <PageHeader
        title="Invitaciones digitales"
        description="Invitaciones animadas creadas en el sitio (/invitaciones) o aquí. Cada una se comparte con su enlace /i/… y el anfitrión ve sus confirmaciones en su panel privado."
        actions={
          <Button variant="brand" onClick={() => setEditing("new")}>
            <MailPlus data-icon="inline-start" /> Nueva invitación
          </Button>
        }
      />
      {(togglePublish.error || resetKey.error) && <ErrorState error={togglePublish.error ?? resetKey.error} className="mb-4" />}
      {pricing.data && <PricingPanel key={pricing.data.monthlyCents} monthlyCents={pricing.data.monthlyCents} />}
      <Panel>
        {error ? (
          <ErrorState error={error} className="m-4" />
        ) : isPending ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          <EmptyState message="Aún no hay invitaciones. Créalas aquí o desde el sitio en /invitaciones." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invitación</TableHead>
                <TableHead className="hidden md:table-cell">Evento</TableHead>
                <TableHead>Renta</TableHead>
                <TableHead className="text-right">Asistentes</TableHead>
                <TableHead>Publicada</TableHead>
                <TableHead className="text-right"><span className="sr-only">Acciones</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((inv) => {
                return (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <span className="flex items-center gap-2 font-medium">
                        <span aria-hidden className="size-3 shrink-0 rounded-full border border-border" style={{ background: inv.content.colorAcento }} />
                        {titleOf(inv)}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {designName(inv)} · {inv.createdVia === "editor" ? "creada en el sitio" : "creada en el panel"}
                      </span>
                      <span className="block font-mono text-xs text-muted-foreground">/i/{inv.slug}</span>
                      {inv.contact && (
                        <span className="block text-xs text-muted-foreground">
                          {inv.contact.name} · {inv.contact.phone}
                          <br />
                          {inv.contact.email}
                          {inv.reference && (
                            <>
                              <br />
                              Folio {inv.reference}
                            </>
                          )}
                        </span>
                      )}
                      {inv.internalNote && <span className="block text-xs text-muted-foreground">{inv.internalNote}</span>}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="block">{formatDate(inv.content.fecha, fechaLarga)}</span>
                      <span className="block text-xs text-muted-foreground">{[inv.family === "gala" ? horaH(inv.content.hora) : `${inv.content.hora} h`, mainPlace(inv)].filter(Boolean).join(" · ")}</span>
                    </TableCell>
                    <TableCell>
                      <ContractLink
                        contract={inv.contract}
                        preset={{
                          type: "rental",
                          product: "invitation",
                          invitationId: inv.id,
                          client: inv.contact,
                          concept: `Invitación digital ${titleOf(inv)}`,
                          amountCents: inv.monthlyCents ?? pricing.data?.monthlyCents ?? null,
                          endDate: inv.content.fecha,
                        }}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <button type="button" onClick={() => setRsvpsOf(inv)} className="rounded-md px-2 py-1 tabular-nums hover:bg-mist" aria-label={`Ver confirmaciones de ${titleOf(inv)}`}>
                        <span className="font-semibold">{inv.attendees}</span>
                        <span className="block text-xs text-muted-foreground">{inv.responses} resp.</span>
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={inv.status === "published"}
                          disabled={togglePublish.isPending}
                          onCheckedChange={(on) => togglePublish.mutate({ id: inv.id, status: on ? "published" : "draft" })}
                          aria-label={`Publicar ${titleOf(inv)}`}
                        />
                        <StatusPill status={inv.status === "published" ? "published" : "draft"} label={inv.status === "published" ? "Publicada" : inv.contact && !inv.contract ? "Por activar" : "Borrador"} />
                      </div>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button variant="ghost" size="sm" onClick={() => copyLink(inv.slug)} disabled={inv.status !== "published"} aria-label={`Copiar enlace de ${titleOf(inv)}`}>
                        <Copy /> <span className="hidden 2xl:inline">{copied === inv.slug ? "¡Copiado!" : "Enlace"}</span>
                      </Button>
                      {inv.status === "published" && (
                        <Button asChild variant="ghost" size="sm">
                          <a href={`/i/${inv.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${titleOf(inv)}`}>
                            <ExternalLink />
                          </a>
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setRsvpsOf(inv)} aria-label={`Confirmaciones de ${titleOf(inv)}`}>
                        <Users />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setEditing(inv)} aria-label={`Editar ${titleOf(inv)}`}>
                        <Pencil />
                      </Button>
                      <Button variant="ghost" size="sm" disabled={resetKey.isPending} onClick={() => resetKey.mutate(inv.id)} aria-label={`Nuevo enlace del anfitrión de ${titleOf(inv)}`}>
                        <KeyRound />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(inv)} aria-label={`Eliminar ${titleOf(inv)}`}>
                        <Trash2 className="text-magenta" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Panel>

      <InvitationDialog invitation={editing} onClose={() => setEditing(null)} onCreated={(slug, url) => setHostLink({ slug, url })} />
      <RsvpsDialog invitation={rsvpsOf} onClose={() => setRsvpsOf(null)} />
      <DeleteDialog invitation={deleting} onClose={() => setDeleting(null)} />
      <HostLinkDialog link={hostLink} onClose={() => setHostLink(null)} />
    </div>
  );
}

/** Renta mensual que se muestra en el sitio; las rentas ya registradas conservan la suya. */
function PricingPanel({ monthlyCents }: { monthlyCents: number }) {
  const canWrite = useCan("prices:write");
  const queryClient = useQueryClient();
  const [value, setValue] = useState(centsToInput(monthlyCents));
  const cents = parsePesosInput(value);
  const save = useAdminMutation({
    mutationFn: () => adminApi.send("PUT", "/admin/invitation-pricing", { monthlyCents: cents }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "invitation-pricing"] }),
  });
  return (
    <Panel title="Renta mensual por invitación" className="mb-6">
      <form
        className="flex flex-wrap items-end gap-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="inv-price">Precio al mes (MXN)</Label>
          <Input id="inv-price" inputMode="decimal" className="w-40" disabled={!canWrite} value={value} aria-invalid={cents === null || cents < 100} onChange={(e) => setValue(e.target.value)} />
        </div>
        {canWrite && (
          <Button type="submit" disabled={save.isPending || cents === null || cents < 100 || cents === monthlyCents}>
            {save.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />} Guardar precio
          </Button>
        )}
        <p className="basis-full text-xs text-muted-foreground">Se cobra cada mes hasta el día del evento. Las rentas ya registradas conservan su precio.</p>
        {save.error && <ErrorState error={save.error} className="basis-full" />}
      </form>
    </Panel>
  );
}

// ------------------------------------------------------------------ alta y edición

type Design = { family: "fiesta"; id: TemplateId } | { family: "gala"; slug: string };

const DESIGN_BUTTON = "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors";
const designButtonState = (selected: boolean) => (selected ? "border-royal bg-sky font-medium text-royal" : "border-border hover:bg-mist");

/** Ajusta un contenido de gala a otro diseño: su tipo de evento, su color y los eventos que caben. */
function galaFor(slug: string, current: GalaContent | null): GalaContent {
  const t = getGalaTemplate(slug)!;
  if (!current) return t.sample;
  return { ...current, tipoEvento: t.category, colorAcento: t.sample.colorAcento, eventos: current.eventos.slice(0, t.meta.maxEventos) };
}

function InvitationDialog({ invitation, onClose, onCreated }: { invitation: AdminInvitation | "new" | null; onClose: () => void; onCreated: (slug: string, hostUrl: string) => void }) {
  const queryClient = useQueryClient();
  const actual = invitation === "new" ? null : invitation;
  const isNew = invitation === "new";
  const [design, setDesign] = useState<Design>({ family: "fiesta", id: 1 });
  const [content, setContent] = useState<InvitationContent>(INVITATION_TEMPLATES[0]!.sample);
  const [gala, setGala] = useState<GalaContent>(GALA_TEMPLATES[0]!.sample);
  const [extra, setExtra] = useState({ slug: "", published: true, internalNote: "" });
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const key = invitation === null ? null : (actual?.id ?? "new");
  // Al abrir el diálogo para otra invitación (o una nueva), se cargan sus datos.
  if (key !== loadedFor) {
    setLoadedFor(key);
    if (actual) {
      if (actual.family === "gala") {
        setDesign({ family: "gala", slug: actual.template });
        setGala(actual.content);
      } else {
        setDesign({ family: "fiesta", id: actual.template });
        setContent(actual.content);
      }
      setExtra({ slug: actual.slug, published: actual.status === "published", internalNote: actual.internalNote ?? "" });
    } else if (key === "new") {
      setDesign({ family: "fiesta", id: 1 });
      setContent(INVITATION_TEMPLATES[0]!.sample);
      setGala(GALA_TEMPLATES[0]!.sample);
      setExtra({ slug: "", published: true, internalNote: "" });
    }
  }
  const partyTemplate = design.family === "fiesta" ? getTemplate(design.id)! : null;
  const galaTemplate = design.family === "gala" ? getGalaTemplate(design.slug)! : null;
  // Una invitación ya creada no cambia de familia (sus datos son distintos).
  const families = isNew ? (["fiesta", "gala"] as const) : ([actual?.family ?? "fiesta"] as const);

  const choose = (next: Design) => {
    setDesign(next);
    // En una invitación nueva se cargan los textos de ejemplo del diseño; al editar se conservan y solo cambia el color.
    if (next.family === "fiesta") {
      const t = getTemplate(next.id)!;
      setContent((c) => (isNew ? t.sample : { ...c, colorAcento: t.colors[0] }));
    } else {
      setGala((c) => galaFor(next.slug, isNew ? null : c));
    }
  };

  const mutation = useAdminMutation({
    mutationFn: async () => {
      const common = { status: extra.published ? "published" : "draft", internalNote: extra.internalNote || null, slug: extra.slug || null };
      const body = design.family === "gala" ? { ...common, gala: { plantilla: design.slug, ...gala } } : { ...common, template: design.id, content };
      if (isNew) return adminApi.send<{ invitation: AdminInvitation; hostKey: string }>("POST", design.family === "gala" ? "/admin/invitations/gala" : "/admin/invitations", body);
      return adminApi.send<AdminInvitation>("PATCH", `/admin/invitations/${actual!.id}`, body);
    },
    onSuccess: (result) => {
      onClose();
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      if (result && "hostKey" in result) onCreated(result.invitation.slug, `${origin()}/panel/${result.invitation.slug}?key=${encodeURIComponent(result.hostKey)}`);
    },
  });

  return (
    <Dialog open={invitation !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>{isNew ? "Nueva invitación" : "Editar invitación"}</DialogTitle>
          <DialogDescription>Elige el diseño y escribe los datos del evento; la vista previa cambia al momento.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form
            id="admin-invitation-form"
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
            className="space-y-6"
          >
            <fieldset className="space-y-4">
              <legend className="mb-3 font-heading text-lg font-semibold text-navy">Diseño</legend>
              {families.includes("fiesta") && (
                <div>
                  <p className="mb-2 text-sm font-medium text-foreground-secondary">Fiestas</p>
                  <div role="radiogroup" aria-label="Diseños de fiesta" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {INVITATION_TEMPLATES.map((t) => {
                      const selected = design.family === "fiesta" && design.id === t.id;
                      return (
                        <button key={t.id} type="button" role="radio" aria-checked={selected} onClick={() => choose({ family: "fiesta", id: t.id })} className={cn(DESIGN_BUTTON, designButtonState(selected))}>
                          <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: t.colors[0] }} />
                          {t.style}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {families.includes("gala") &&
                GALA_CATEGORIES.map((c) => (
                  <div key={c.id}>
                    <p className="mb-2 text-sm font-medium text-foreground-secondary">{c.label}</p>
                    <div role="radiogroup" aria-label={`Diseños de gala: ${c.label}`} className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                      {GALA_TEMPLATES.filter((t) => t.category === c.id).map((t) => {
                        const selected = design.family === "gala" && design.slug === t.slug;
                        return (
                          <button key={t.slug} type="button" role="radio" aria-checked={selected} onClick={() => choose({ family: "gala", slug: t.slug })} className={cn(DESIGN_BUTTON, designButtonState(selected))}>
                            <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: t.accent }} />
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </fieldset>
            {partyTemplate && <ContentForm template={partyTemplate} value={content} onChange={setContent} idPrefix="adm-inv" />}
            {galaTemplate && <GalaContentForm template={galaTemplate} value={gala} onChange={setGala} idPrefix="adm-gala" />}
            <Separator />
            <fieldset className="space-y-4">
              <legend className="mb-3 font-heading text-lg font-semibold text-navy">Publicación</legend>
              <div className="space-y-2">
                <Label htmlFor="adm-inv-slug">Enlace</Label>
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-muted-foreground">/i/</span>
                  <Input
                    id="adm-inv-slug"
                    maxLength={80}
                    pattern="[a-z0-9](?:[a-z0-9\-]*[a-z0-9])?"
                    placeholder={isNew ? "se genera automáticamente" : undefined}
                    required={!isNew}
                    value={extra.slug}
                    onChange={(e) => setExtra((x) => ({ ...x, slug: e.target.value.toLowerCase() }))}
                  />
                </div>
                {!isNew && <p className="text-xs text-muted-foreground">Si lo cambias, el enlace anterior deja de funcionar.</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="adm-inv-note">Nota interna (no se publica)</Label>
                <Input id="adm-inv-note" maxLength={300} placeholder="Cliente, pedido, observaciones…" value={extra.internalNote} onChange={(e) => setExtra((x) => ({ ...x, internalNote: e.target.value }))} />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3">
                <Label htmlFor="adm-inv-published" className="font-normal">Publicada (el enlace se puede abrir)</Label>
                <Switch id="adm-inv-published" checked={extra.published} onCheckedChange={(v) => setExtra((x) => ({ ...x, published: v }))} />
              </div>
            </fieldset>
            {mutation.error && <ErrorState error={mutation.error} />}
          </form>
          <div className="lg:sticky lg:top-0 lg:self-start">
            {partyTemplate && (
              <LivePreview name={partyTemplate.style}>
                <partyTemplate.Component content={content} />
              </LivePreview>
            )}
            {galaTemplate && (
              <LivePreview name={galaTemplate.name}>
                <galaTemplate.Component content={gala} />
              </LivePreview>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="admin-invitation-form" variant="brand" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} {isNew ? "Crear invitación" : "Guardar cambios"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ------------------------------------------------------------------ confirmaciones

function RsvpsDialog({ invitation, onClose }: { invitation: AdminInvitation | null; onClose: () => void }) {
  const { data, isPending, error } = useQuery({
    queryKey: [...QUERY_KEY, invitation?.id, "rsvps"],
    queryFn: () =>
      adminApi.get<{ totals: { responses: number; attending: number; declined: number; attendees: number }; rsvps: AdminInvitationRsvp[] }>(`/admin/invitations/${invitation!.id}`),
    enabled: invitation !== null,
  });

  const exportCsv = () => {
    if (!data || !invitation) return;
    const cell = (v: string | number) => `"${(/^[=+\-@\t\r]/.test(String(v)) ? `'${v}` : String(v)).replace(/"/g, '""')}"`;
    const rows = [["Nombre", "Asistirá", "Acompañantes", "Total personas", "Mensaje", "Fecha"], ...data.rsvps.map((r) => [r.name, r.attending ? "Sí" : "No", r.guests, r.attending ? 1 + r.guests : 0, r.message, formatDateTime(r.createdAt)])];
    const url = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `confirmaciones-${invitation.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={invitation !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Confirmaciones</DialogTitle>
          <DialogDescription>{invitation ? titleOf(invitation) : ""}</DialogDescription>
        </DialogHeader>
        {error ? (
          <ErrorState error={error} />
        ) : isPending || !data ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-foreground-secondary">
              <strong className="text-navy">{data.totals.attendees}</strong> personas asistirán · {data.totals.attending} sí · {data.totals.declined} no
            </p>
            {data.rsvps.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Aún no hay respuestas.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invitado</TableHead>
                    <TableHead>Respuesta</TableHead>
                    <TableHead className="text-right">Personas</TableHead>
                    <TableHead className="hidden sm:table-cell">Mensaje</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rsvps.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell>{r.attending ? "Sí va" : "No puede"}</TableCell>
                      <TableCell className="text-right tabular-nums">{r.attending ? 1 + r.guests : 0}</TableCell>
                      <TableCell className="hidden max-w-xs whitespace-normal text-muted-foreground sm:table-cell">{r.message || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
          <Button type="button" variant="brand" onClick={exportCsv} disabled={!data || data.rsvps.length === 0}>
            <Download data-icon="inline-start" /> Exportar CSV
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ------------------------------------------------------------------ enlace del anfitrión y eliminación

function HostLinkDialog({ link, onClose }: { link: { slug: string; url: string } | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Dialog open={link !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enlace del panel del anfitrión</DialogTitle>
          <DialogDescription>
            Entrégalo al cliente: con él ve quién confirmó y exporta la lista. Se muestra solo esta vez; si se pierde, genera uno nuevo (el anterior deja de funcionar).
          </DialogDescription>
        </DialogHeader>
        <Input aria-label="Enlace del panel del anfitrión" readOnly value={link?.url ?? ""} onFocus={(e) => e.currentTarget.select()} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
          <Button
            type="button"
            variant="brand"
            onClick={async () => {
              if (link && (await copyText(link.url))) {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }
            }}
          >
            <Copy data-icon="inline-start" /> {copied ? "¡Copiado!" : "Copiar enlace"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ invitation, onClose }: { invitation: AdminInvitation | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const mutation = useAdminMutation({
    mutationFn: () => adminApi.send("DELETE", `/admin/invitations/${invitation!.id}`),
    onSuccess: () => {
      onClose();
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
  return (
    <Dialog open={invitation !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar invitación</DialogTitle>
          <DialogDescription>
            «{invitation ? titleOf(invitation) : ""}» y sus {invitation?.responses ?? 0} confirmaciones se eliminan; el enlace /i/{invitation?.slug} deja de funcionar. Si solo quieres ocultarla, despublícala.
          </DialogDescription>
        </DialogHeader>
        {mutation.error && <ErrorState error={mutation.error} />}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="button" variant="destructive" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
            {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
