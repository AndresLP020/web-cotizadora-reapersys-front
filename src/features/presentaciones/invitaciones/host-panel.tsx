"use client";

import { useQuery } from "@tanstack/react-query";
import { Download, ExternalLink, KeyRound, Loader2, RefreshCw, UserCheck, UserX, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ApiError } from "@/lib/api-client";
import { getHostView, type HostView } from "./invitations-client";
import { designName, invitationTitle, mainPlace } from "./invitation-info";
import { fechaLarga, formatDate } from "./plantillas/format";

const dateTime = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" });

const csvCell = (v: string | number) => {
  const s = String(v);
  // Evita fórmulas al abrir el CSV en Excel (inyección de fórmulas) y escapa comillas.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

function exportCsv(data: HostView) {
  const header = ["Nombre", "Asistirá", "Acompañantes", "Total personas", "Mensaje", "Fecha de respuesta"];
  const rows = data.rsvps.map((r) => [r.name, r.attending ? "Sí" : "No", r.guests, r.attending ? 1 + r.guests : 0, r.message, dateTime.format(new Date(r.createdAt))]);
  // BOM para que Excel reconozca los acentos (UTF-8).
  const csv = "﻿" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `confirmaciones-${data.invitation.slug}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <Icon className="size-5 text-royal" aria-hidden />
      <p className="mt-3 font-heading text-3xl font-semibold text-navy tabular-nums">{value}</p>
      <p className="text-sm text-foreground-secondary">{label}</p>
    </div>
  );
}

/** Panel del anfitrión: confirmaciones de su invitación (acceso con la clave secreta del enlace). */
export function HostPanel({ slug }: { slug: string }) {
  const key = useSearchParams().get("key") ?? "";
  const { data, isPending, error, refetch, isFetching } = useQuery({
    queryKey: ["host-panel", slug, key],
    queryFn: () => getHostView(slug, key),
    enabled: key.length > 0,
    retry: false,
    refetchInterval: 60_000,
  });

  if (!key || (error instanceof ApiError && error.status === 403)) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-card">
        <KeyRound className="mx-auto mb-4 size-10 text-royal" aria-hidden />
        <h1 className="font-heading text-2xl font-semibold text-navy">Enlace del panel no válido</h1>
        <p className="mt-2 text-foreground-secondary">Abre el enlace completo que recibiste al crear tu invitación (incluye tu clave privada).</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-card">
        <h1 className="font-heading text-2xl font-semibold text-navy">No pudimos cargar tus confirmaciones</h1>
        <Button type="button" variant="brand" className="mt-6" onClick={() => void refetch()}>
          <RefreshCw data-icon="inline-start" /> Reintentar
        </Button>
      </div>
    );
  }
  if (isPending) {
    return (
      <p className="flex items-center justify-center gap-2 py-24 text-foreground-secondary">
        <Loader2 className="size-5 animate-spin" aria-hidden /> Cargando confirmaciones…
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.14em] text-royal uppercase">Panel de confirmaciones</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-navy sm:text-4xl">{invitationTitle(data.invitation)}</h1>
          <p className="mt-1 text-foreground-secondary">
            {[formatDate(data.invitation.content.fecha, fechaLarga), mainPlace(data.invitation), `Diseño ${designName(data.invitation)}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={`/i/${data.invitation.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink data-icon="inline-start" /> Ver invitación
            </a>
          </Button>
          <Button type="button" variant="outline" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw className={isFetching ? "animate-spin" : undefined} data-icon="inline-start" /> Actualizar
          </Button>
          <Button type="button" variant="brand" onClick={() => exportCsv(data)} disabled={data.rsvps.length === 0}>
            <Download data-icon="inline-start" /> Exportar CSV
          </Button>
        </div>
      </header>

      {data.status !== "published" && (
        <p className="rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-navy">Tu invitación no está activa: tus invitados todavía no pueden abrirla.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Users} label="Personas asistirán (con acompañantes)" value={data.totals.attendees} />
        <Stat icon={UserCheck} label="Confirmaron que sí" value={data.totals.attending} />
        <Stat icon={UserX} label="No podrán asistir" value={data.totals.declined} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {data.rsvps.length === 0 ? (
          <p className="px-6 py-12 text-center text-foreground-secondary">Aún no hay respuestas. Comparte tu invitación para empezar a recibirlas.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invitado</TableHead>
                <TableHead>Respuesta</TableHead>
                <TableHead className="text-right">Personas</TableHead>
                <TableHead className="hidden md:table-cell">Mensaje</TableHead>
                <TableHead className="hidden sm:table-cell">Fecha</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.rsvps.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>
                    <span className={r.attending ? "font-medium text-success" : "text-muted-foreground"}>{r.attending ? "Sí va" : "No puede"}</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{r.attending ? 1 + r.guests : 0}</TableCell>
                  <TableCell className="hidden max-w-xs whitespace-normal text-foreground-secondary md:table-cell">{r.message || "—"}</TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{dateTime.format(new Date(r.createdAt))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Este enlace es privado: quien lo tenga puede ver las respuestas. No lo compartas con tus invitados.</p>
    </div>
  );
}
