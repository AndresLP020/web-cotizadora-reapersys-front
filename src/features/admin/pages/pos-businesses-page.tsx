"use client";

import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Store } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/features/admin/admin-api";
import type { PosNegocio } from "@/features/admin/types";
import { EmptyState, ErrorState, formatDate, PageHeader, Panel, StatusPill, TableSkeleton } from "@/features/admin/ui";
import { CreateBusinessDialog } from "./pos-create-dialog";
import { clientName, POS_QUERY_KEY, posEstadoLabels, posEstadoTone, posPlanLabels, useClientOptions } from "./pos-shared";

export function PosBusinessesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const { clients } = useClientOptions();
  const { data, isPending, error } = useQuery({ queryKey: POS_QUERY_KEY, queryFn: () => adminApi.get<PosNegocio[]>("/admin/pos/negocios") });

  return (
    <>
      <PageHeader
        title="Negocios del punto de venta"
        description="Cada negocio tiene sus propios datos, sus cuentas y, según su plan, su tienda en línea, su punto de venta o ambos."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/pos/login" target="_blank">
                <ExternalLink data-icon="inline-start" /> Abrir el POS
              </Link>
            </Button>
            <Button variant="brand" onClick={() => setCreateOpen(true)}>
              <Store data-icon="inline-start" /> Nuevo negocio
            </Button>
          </>
        }
      />
      <Panel>
        {error ? (
          <ErrorState error={error} className="m-4" />
        ) : isPending ? (
          <TableSkeleton />
        ) : data.length === 0 ? (
          <EmptyState message="Aún no hay negocios. Crea el primero para darle su tienda en línea o su punto de venta." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Negocio</TableHead>
                <TableHead className="hidden md:table-cell">Cliente</TableHead>
                <TableHead className="hidden sm:table-cell">Plan</TableHead>
                <TableHead>Cuentas</TableHead>
                <TableHead className="hidden lg:table-cell">Modo administrador</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden md:table-cell">Alta</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((n) => (
                <TableRow key={n.id}>
                  <TableCell>
                    <Link href={`/admin/punto-de-venta/${n.id}`} className="block font-medium text-royal hover:underline">{n.nombre}</Link>
                    {n.urls.tienda ? (
                      <a href={n.urls.tienda} target="_blank" rel="noopener" className="inline-flex max-w-[34ch] items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline">
                        <span className="truncate">{n.urls.tienda.replace(/^https?:\/\//, "")}</span>
                        <ExternalLink className="size-3 shrink-0" aria-hidden />
                      </a>
                    ) : (
                      <span className="block text-xs text-muted-foreground">Sin tienda en línea</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{clientName(clients, n.clienteId) ?? "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell">{posPlanLabels[n.plan]}</TableCell>
                  <TableCell className="tabular-nums">
                    {n.cuentas}
                    <span className="block text-xs text-muted-foreground">{n.propietarios} admin.</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {n.plan === "tienda" ? <span className="text-muted-foreground">No aplica</span> : n.tieneAdminPassword ? <StatusPill status="active" label="Configurada" /> : <StatusPill status="pending" label="Sin contraseña" />}
                  </TableCell>
                  <TableCell><StatusPill status={posEstadoTone[n.estado]} label={posEstadoLabels[n.estado]} /></TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(n.creadoEn)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>
      {createOpen && <CreateBusinessDialog onClose={() => setCreateOpen(false)} />}
    </>
  );
}
