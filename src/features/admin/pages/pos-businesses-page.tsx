"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Loader2, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/features/admin/admin-api";
import type { PosNegocio, PosPlan } from "@/features/admin/types";
import { EmptyState, ErrorState, formatDate, PageHeader, Panel, StatusPill, TableSkeleton, useAdminMutation } from "@/features/admin/ui";
import { ClientSelect, clientName, PASSWORD_HINT, PlanSelect, posEstadoLabels, posEstadoTone, posPlanLabels, useClientOptions } from "./pos-shared";

export const POS_QUERY_KEY = ["admin", "pos", "negocios"] as const;

export function PosBusinessesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const { clients } = useClientOptions();
  const { data, isPending, error } = useQuery({ queryKey: POS_QUERY_KEY, queryFn: () => adminApi.get<PosNegocio[]>("/admin/pos/negocios") });

  return (
    <>
      <PageHeader
        title="Negocios del punto de venta"
        description="Cada negocio tiene sus propios datos (productos, ventas, inventario), sus administradores, sus usuarios y su contraseña del modo administrador."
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
          <EmptyState message="Aún no hay negocios. Crea el primero para darle acceso al punto de venta." />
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
                    <span className="block font-mono text-xs text-muted-foreground">{n.slug}</span>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{clientName(clients, n.clienteId) ?? "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell">{posPlanLabels[n.plan]}</TableCell>
                  <TableCell className="tabular-nums">
                    {n.cuentas}
                    <span className="block text-xs text-muted-foreground">{n.propietarios} admin.</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {n.tieneAdminPassword ? <StatusPill status="active" label="Configurada" /> : <StatusPill status="pending" label="Sin contraseña" />}
                  </TableCell>
                  <TableCell><StatusPill status={posEstadoTone[n.estado]} label={posEstadoLabels[n.estado]} /></TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(n.creadoEn)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>
      <CreateBusinessDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}

const FORM_VACIO = {
  nombre: "",
  clienteId: null as string | null,
  plan: "pos" as PosPlan,
  adminPassword: "",
  propietario: { nombre: "", usuario: "", password: "", telefono: "" },
};

function CreateBusinessDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [form, setForm] = useState(FORM_VACIO);
  const setOwner = (patch: Partial<typeof FORM_VACIO.propietario>) => setForm((f) => ({ ...f, propietario: { ...f.propietario, ...patch } }));

  const mutation = useAdminMutation({
    mutationFn: () => adminApi.send<PosNegocio>("POST", "/admin/pos/negocios", form),
    onSuccess: (negocio) => {
      setForm(FORM_VACIO);
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: POS_QUERY_KEY });
      router.push(`/admin/punto-de-venta/${negocio.id}`);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>Nuevo negocio</DialogTitle>
            <DialogDescription>Se crea su base de datos vacía y la cuenta de su administrador.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="pn-nombre">Nombre del negocio</Label>
            <Input id="pn-nombre" required minLength={2} maxLength={120} value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} />
          </div>
          <ClientSelect id="pn-cliente" value={form.clienteId} onChange={(clienteId) => setForm((f) => ({ ...f, clienteId }))} />
          <PlanSelect id="pn-plan" value={form.plan} onChange={(plan) => setForm((f) => ({ ...f, plan }))} />

          <Separator />
          <p className="text-sm font-medium">Administrador del negocio</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pn-o-nombre">Nombre</Label>
              <Input id="pn-o-nombre" value={form.propietario.nombre} onChange={(e) => setOwner({ nombre: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pn-o-tel">Teléfono (opcional)</Label>
              <Input id="pn-o-tel" type="tel" value={form.propietario.telefono} onChange={(e) => setOwner({ telefono: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pn-o-usuario">Usuario (correo o nombre de usuario)</Label>
            <Input id="pn-o-usuario" required autoComplete="off" value={form.propietario.usuario} onChange={(e) => setOwner({ usuario: e.target.value })} />
            <p className="text-xs text-muted-foreground">Con él inicia sesión en el punto de venta. Debe ser único en toda la plataforma.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pn-o-pass">Contraseña del administrador</Label>
            <Input id="pn-o-pass" type="password" autoComplete="new-password" required minLength={8} value={form.propietario.password} onChange={(e) => setOwner({ password: e.target.value })} />
            <p className="text-xs text-muted-foreground">{PASSWORD_HINT}</p>
          </div>

          <Separator />
          <div className="space-y-2">
            <Label htmlFor="pn-admin-pass">Contraseña del modo administrador</Label>
            <Input id="pn-admin-pass" type="password" autoComplete="new-password" required minLength={8} value={form.adminPassword} onChange={(e) => setForm((f) => ({ ...f, adminPassword: e.target.value }))} />
            <p className="text-xs text-muted-foreground">Se pide en el POS para entrar al modo administrador (gastos, nóminas, reportes, configuración…).</p>
          </div>

          {mutation.error && <ErrorState error={mutation.error} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" variant="brand" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} Crear negocio
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
