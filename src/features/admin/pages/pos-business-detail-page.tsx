"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, KeyRound, Loader2, Pencil, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/features/admin/admin-api";
import type { PosCuenta, PosNegocio, PosPermisos, PosPlan, PosRol } from "@/features/admin/types";
import { ErrorState, formatDate, PageHeader, Panel, StatusPill, useAdminMutation } from "@/features/admin/ui";
import {
  ClientSelect,
  clientName,
  PASSWORD_HINT,
  PERMISOS_INICIALES,
  PermisosFields,
  PlanSelect,
  POS_QUERY_KEY,
  permisoLabels,
  posEstadoLabels,
  posEstadoTone,
  posPlanLabels,
  posRolHints,
  posRolLabels,
  useClientOptions,
} from "./pos-shared";

type Detalle = { negocio: PosNegocio; cuentas: PosCuenta[] };

export function PosBusinessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const queryKey = [...POS_QUERY_KEY, id];
  const { clients } = useClientOptions();
  const { data, isPending, error } = useQuery({ queryKey, queryFn: () => adminApi.get<Detalle>(`/admin/pos/negocios/${id}`) });

  const [editOpen, setEditOpen] = useState(false);
  const [adminPassOpen, setAdminPassOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<PosCuenta | null>(null);
  const [passwordFor, setPasswordFor] = useState<PosCuenta | null>(null);
  const [deleting, setDeleting] = useState<PosCuenta | null>(null);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: POS_QUERY_KEY });
  };
  const updateBusiness = useAdminMutation({
    mutationFn: (patch: object) => adminApi.send("PATCH", `/admin/pos/negocios/${id}`, patch),
    onSuccess: refresh,
  });
  const updateAccount = useAdminMutation({
    mutationFn: ({ cuentaId, patch }: { cuentaId: number; patch: object }) => adminApi.send("PATCH", `/admin/pos/negocios/${id}/cuentas/${cuentaId}`, patch),
    onSuccess: refresh,
  });

  if (error) return <ErrorState error={error} />;
  if (isPending) return <Skeleton className="h-96 rounded-2xl" />;

  const { negocio, cuentas } = data;
  const conPos = negocio.plan !== "tienda";
  const suspendido = negocio.estado === "suspendido";

  return (
    <>
      <Link href="/admin/punto-de-venta" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Negocios del punto de venta
      </Link>
      <PageHeader
        title={negocio.nombre}
        description={clientName(clients, negocio.clienteId) ?? undefined}
        actions={
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil data-icon="inline-start" /> Editar negocio
          </Button>
        }
      />
      {(updateBusiness.error || updateAccount.error) && <ErrorState error={updateBusiness.error ?? updateAccount.error} className="mb-4" />}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel
          title={`Cuentas de acceso (${cuentas.length})`}
          actions={
            <Button variant="brand" size="sm" onClick={() => setCreateOpen(true)}>
              <UserPlus data-icon="inline-start" /> Nueva cuenta
            </Button>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Activo</TableHead>
                <TableHead className="text-right"><span className="sr-only">Acciones</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cuentas.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <span className="block font-medium">{c.nombre || c.usuario}</span>
                    <span className="block text-xs text-muted-foreground">{c.usuario}{c.telefono ? ` · ${c.telefono}` : ""}</span>
                    {c.rol === "empleado" && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {(Object.keys(permisoLabels) as (keyof PosPermisos)[]).filter((k) => c.permisos[k]).map((k) => permisoLabels[k]).join(" · ") || "Sin permisos"}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={c.rol}
                      disabled={updateAccount.isPending}
                      onValueChange={(rol) => updateAccount.mutate({ cuentaId: c.id, patch: { rol } })}
                    >
                      <SelectTrigger className="w-40" aria-label={`Rol de ${c.usuario}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(Object.keys(posRolLabels) as PosRol[]).map((rol) => (
                          <SelectItem key={rol} value={rol}>{posRolLabels[rol]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={c.activo}
                      disabled={updateAccount.isPending}
                      onCheckedChange={(activo) => updateAccount.mutate({ cuentaId: c.id, patch: { activo } })}
                      aria-label={`Activar a ${c.usuario}`}
                    />
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(c)} aria-label={`Editar a ${c.usuario}`}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setPasswordFor(c)}>
                      <KeyRound /> <span className="hidden sm:inline">Contraseña</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleting(c)} aria-label={`Eliminar a ${c.usuario}`}>
                      <Trash2 className="text-magenta" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>

        <div className="space-y-6">
          <Panel title="Acceso del negocio">
            <div className="space-y-4 p-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span>Estado</span>
                <StatusPill status={posEstadoTone[negocio.estado]} label={posEstadoLabels[negocio.estado]} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Plan</span>
                <span className="font-medium">{posPlanLabels[negocio.plan]}</span>
              </div>
              <Direccion titulo="Tienda en línea" url={negocio.urls.tienda} />
              <Direccion titulo="Administración de la tienda" url={negocio.urls.administracion} />
              <Direccion titulo="Punto de venta" url={negocio.urls.pos} />
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="pos-activo" className="font-normal">{negocio.plan === "tienda" ? "Tienda y administración activas" : "Permitir el acceso al punto de venta"}</Label>
                <Switch
                  id="pos-activo"
                  checked={!suspendido}
                  disabled={updateBusiness.isPending}
                  onCheckedChange={(on) => updateBusiness.mutate({ estado: on ? "activo" : "suspendido" })}
                />
              </div>
              <p className="text-xs text-muted-foreground">Al suspenderlo se cierran las sesiones abiertas y nadie del negocio puede entrar{negocio.plan !== "pos" && ", y su tienda en línea deja de verse"}. Sus datos se conservan.</p>
              <dl className="space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
                <div className="flex justify-between gap-3"><dt>Identificador</dt><dd className="font-mono">{negocio.slug}</dd></div>
                <div className="flex justify-between gap-3"><dt>Base de datos</dt><dd className="font-mono">{negocio.baseDatos}</dd></div>
                <div className="flex justify-between gap-3"><dt>Alta</dt><dd>{formatDate(negocio.creadoEn)}</dd></div>
              </dl>
            </div>
          </Panel>

          {conPos && <Panel title="Modo administrador">
            <div className="space-y-4 p-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span>Contraseña</span>
                {negocio.tieneAdminPassword ? <StatusPill status="active" label="Configurada" /> : <StatusPill status="pending" label="Sin contraseña" />}
              </div>
              <p className="text-xs text-muted-foreground">
                Se pide dentro del POS para administrar gastos, deudas, nóminas, reportes, ventas y configuración. Es la misma para todo el negocio.
              </p>
              <Button variant="outline" className="w-full" onClick={() => setAdminPassOpen(true)}>
                <ShieldCheck data-icon="inline-start" /> {negocio.tieneAdminPassword ? "Cambiar contraseña" : "Establecer contraseña"}
              </Button>
            </div>
          </Panel>}
        </div>
      </div>

      <EditBusinessDialog negocio={negocio} open={editOpen} onOpenChange={setEditOpen} onSaved={refresh} />
      <AdminPasswordDialog negocioId={negocio.id} open={adminPassOpen} onOpenChange={setAdminPassOpen} onSaved={refresh} />
      <AccountDialog negocioId={negocio.id} conPos={conPos} cuenta={null} open={createOpen} onClose={() => setCreateOpen(false)} onSaved={refresh} />
      <AccountDialog negocioId={negocio.id} conPos={conPos} cuenta={editing} open={editing !== null} onClose={() => setEditing(null)} onSaved={refresh} />
      <AccountPasswordDialog negocioId={negocio.id} cuenta={passwordFor} onClose={() => setPasswordFor(null)} />
      <DeleteAccountDialog negocioId={negocio.id} cuenta={deleting} onClose={() => setDeleting(null)} onSaved={refresh} />
    </>
  );
}

function Direccion({ titulo, url }: { titulo: string; url: string | null }) {
  const [copiada, setCopiada] = useState(false);
  if (!url) return null;
  const copiar = () => {
    navigator.clipboard.writeText(url).then(
      () => {
        setCopiada(true);
        setTimeout(() => setCopiada(false), 2000);
      },
      () => window.prompt("Copia la dirección:", url)
    );
  };
  return (
    <div className="space-y-1">
      <span className="block text-xs text-muted-foreground">{titulo}</span>
      <div className="flex items-center justify-between gap-3">
        <a href={url} target="_blank" rel="noopener" className="truncate font-mono text-xs text-royal hover:underline">{url.replace(/^https?:\/\//, "")}</a>
        <Button variant="outline" size="sm" onClick={copiar} aria-label={`Copiar la dirección: ${titulo}`}><span aria-live="polite">{copiada ? "Copiada" : "Copiar"}</span></Button>
      </div>
    </div>
  );
}

const datosDe = (n: PosNegocio) => ({ nombre: n.nombre, clienteId: n.clienteId, plan: n.plan, tiendaSlug: n.tiendaSlug ?? "" });

function EditBusinessDialog({ negocio, open, onOpenChange, onSaved }: { negocio: PosNegocio; open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void }) {
  const [form, setForm] = useState(() => datosDe(negocio));
  const cambiaSlug = Boolean(negocio.tiendaSlug) && form.plan !== "pos" && form.tiendaSlug !== negocio.tiendaSlug;
  const mutation = useAdminMutation({
    mutationFn: () => adminApi.send("PATCH", `/admin/pos/negocios/${negocio.id}`, { nombre: form.nombre, clienteId: form.clienteId, plan: form.plan, ...(cambiaSlug ? { tiendaSlug: form.tiendaSlug } : {}) }),
    onSuccess: () => {
      onOpenChange(false);
      onSaved();
    },
  });
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (v) setForm(datosDe(negocio));
        onOpenChange(v);
      }}
    >
      <DialogContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>Editar negocio</DialogTitle>
            <DialogDescription>El nombre identifica al negocio en su sistema y en los tickets.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="pe-nombre">Nombre</Label>
            <Input id="pe-nombre" required minLength={2} maxLength={120} value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} />
          </div>
          <ClientSelect id="pe-cliente" value={form.clienteId} onChange={(clienteId) => setForm((f) => ({ ...f, clienteId }))} />
          <PlanSelect id="pe-plan" value={form.plan} onChange={(plan) => setForm((f) => ({ ...f, plan }))} />
          {form.plan !== negocio.plan && <p role="status" className="rounded-lg bg-muted px-3 py-2 text-xs">{avisoDePlan(negocio, form.plan)}</p>}
          {negocio.tiendaSlug && form.plan !== "pos" && (
            <div className="space-y-2">
              <Label htmlFor="pe-slug">Dirección de la tienda</Label>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-muted-foreground">/tienda/</span>
                <Input id="pe-slug" required minLength={3} maxLength={40} aria-describedby="pe-slug-ayuda" value={form.tiendaSlug} onChange={(e) => setForm((f) => ({ ...f, tiendaSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))} />
              </div>
              <p id="pe-slug-ayuda" className={cambiaSlug ? "text-xs text-magenta" : "text-xs text-muted-foreground"}>
                {cambiaSlug ? "El enlace anterior y los códigos QR ya impresos dejarán de funcionar." : "Solo minúsculas, números y guiones. El negocio no puede cambiarla."}
              </p>
            </div>
          )}
          {mutation.error && <ErrorState error={mutation.error} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" variant="brand" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Qué cambia para el negocio al pasar de un plan a otro. */
function avisoDePlan(negocio: PosNegocio, plan: PosPlan): string {
  if (plan === "pos") return "Su tienda en línea dejará de verse. Los productos y la dirección se conservan por si la reactiva.";
  const tienda = negocio.plan === "pos" ? "Se publicará su tienda en línea con sus productos activos. " : "";
  if (plan === "tienda") return `${tienda}Dejará de tener acceso al punto de venta y administrará su catálogo desde la tienda. Sus ventas e inventario se conservan.`;
  return `${tienda}Tendrá punto de venta y tienda con un solo catálogo.${negocio.tieneAdminPassword ? "" : " Después, establece la contraseña del modo administrador."}`;
}

function AdminPasswordDialog({ negocioId, open, onOpenChange, onSaved }: { negocioId: number; open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mutation = useAdminMutation({
    mutationFn: () => adminApi.send("PUT", `/admin/pos/negocios/${negocioId}/admin-password`, { password }),
    onSuccess: () => {
      setPassword("");
      setConfirm("");
      onOpenChange(false);
      onSaved();
    },
  });
  const distintas = confirm.length > 0 && confirm !== password;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>Contraseña del modo administrador</DialogTitle>
            <DialogDescription>La contraseña anterior deja de funcionar de inmediato.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="pa-pass">Nueva contraseña</Label>
            <Input id="pa-pass" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="text-xs text-muted-foreground">{PASSWORD_HINT}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pa-confirm">Confirmar contraseña</Label>
            <Input id="pa-confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={distintas} />
            {distintas && <p className="text-xs text-magenta">Las contraseñas no coinciden.</p>}
          </div>
          {mutation.error && <ErrorState error={mutation.error} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" variant="brand" disabled={mutation.isPending || password.length < 8 || password !== confirm}>
              {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} Guardar contraseña
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type AccountForm = { usuario: string; nombre: string; telefono: string; rol: PosRol; password: string; permisos: PosPermisos };

function formDeCuenta(cuenta: PosCuenta | null, conPos: boolean): AccountForm {
  return cuenta
    ? { usuario: cuenta.usuario, nombre: cuenta.nombre, telefono: cuenta.telefono, rol: cuenta.rol, password: "", permisos: cuenta.permisos }
    : { usuario: "", nombre: "", telefono: "", rol: conPos ? "empleado" : "propietario", password: "", permisos: PERMISOS_INICIALES };
}

/** Alta (cuenta = null) o edición de una cuenta. En la Tienda virtual solo entran administradores. */
function AccountDialog({ negocioId, conPos, cuenta, open, onClose, onSaved }: { negocioId: number; conPos: boolean; cuenta: PosCuenta | null; open: boolean; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<AccountForm>(() => formDeCuenta(cuenta, conPos));
  const [cargadaPara, setCargadaPara] = useState<number | null>(cuenta?.id ?? null);
  // Al abrir el diálogo para otra cuenta, se cargan sus datos.
  if ((cuenta?.id ?? null) !== cargadaPara) {
    setCargadaPara(cuenta?.id ?? null);
    setForm(formDeCuenta(cuenta, conPos));
  }

  const mutation = useAdminMutation({
    mutationFn: () => {
      if (cuenta) {
        // La contraseña se cambia aparte (botón «Contraseña»).
        const cambios: Omit<AccountForm, "password"> = { usuario: form.usuario, nombre: form.nombre, telefono: form.telefono, rol: form.rol, permisos: form.permisos };
        return adminApi.send("PATCH", `/admin/pos/negocios/${negocioId}/cuentas/${cuenta.id}`, cambios);
      }
      return adminApi.send("POST", `/admin/pos/negocios/${negocioId}/cuentas`, form);
    },
    onSuccess: () => {
      if (!cuenta) setForm(formDeCuenta(null, conPos));
      onClose();
      onSaved();
    },
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>{cuenta ? "Editar cuenta" : "Nueva cuenta"}</DialogTitle>
            <DialogDescription>{conPos ? "Inicia sesión en el punto de venta con su usuario y contraseña." : "Administra la tienda con su usuario y contraseña."}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pc-nombre">Nombre</Label>
              <Input id="pc-nombre" value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pc-tel">Teléfono (opcional)</Label>
              <Input id="pc-tel" type="tel" value={form.telefono} onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pc-usuario">Usuario (correo o nombre de usuario)</Label>
            <Input id="pc-usuario" required autoComplete="off" value={form.usuario} onChange={(e) => setForm((f) => ({ ...f, usuario: e.target.value }))} />
          </div>
          {(conPos || form.rol === "empleado") && <div className="space-y-2">
            <Label htmlFor="pc-rol">Rol</Label>
            <Select value={form.rol} onValueChange={(rol) => setForm((f) => ({ ...f, rol: rol as PosRol }))}>
              <SelectTrigger id="pc-rol" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(posRolLabels) as PosRol[]).map((rol) => (
                  <SelectItem key={rol} value={rol}>{posRolLabels[rol]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{conPos ? posRolHints[form.rol] : "Solo los administradores pueden entrar a la administración de la tienda."}</p>
          </div>}
          {conPos && form.rol === "empleado" && <PermisosFields idPrefix="pc-perm" value={form.permisos} onChange={(permisos) => setForm((f) => ({ ...f, permisos }))} />}
          {!cuenta && (
            <div className="space-y-2">
              <Label htmlFor="pc-pass">Contraseña inicial</Label>
              <Input id="pc-pass" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
              <p className="text-xs text-muted-foreground">{PASSWORD_HINT}</p>
            </div>
          )}
          {mutation.error && <ErrorState error={mutation.error} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" variant="brand" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} {cuenta ? "Guardar" : "Crear cuenta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AccountPasswordDialog({ negocioId, cuenta, onClose }: { negocioId: number; cuenta: PosCuenta | null; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const mutation = useAdminMutation({
    mutationFn: () => adminApi.send("PATCH", `/admin/pos/negocios/${negocioId}/cuentas/${cuenta!.id}`, { password }),
    onSuccess: () => {
      setPassword("");
      onClose();
    },
  });
  return (
    <Dialog open={cuenta !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>Nueva contraseña</DialogTitle>
            <DialogDescription>Para {cuenta?.nombre || cuenta?.usuario}. La anterior deja de funcionar.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="pp-pass">Contraseña</Label>
            <Input id="pp-pass" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="text-xs text-muted-foreground">{PASSWORD_HINT}</p>
          </div>
          {mutation.error && <ErrorState error={mutation.error} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" variant="brand" disabled={mutation.isPending || password.length < 8}>
              {mutation.isPending && <Loader2 className="animate-spin" data-icon="inline-start" />} Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteAccountDialog({ negocioId, cuenta, onClose, onSaved }: { negocioId: number; cuenta: PosCuenta | null; onClose: () => void; onSaved: () => void }) {
  const mutation = useAdminMutation({
    mutationFn: () => adminApi.send("DELETE", `/admin/pos/negocios/${negocioId}/cuentas/${cuenta!.id}`),
    onSuccess: () => {
      onClose();
      onSaved();
    },
  });
  return (
    <Dialog open={cuenta !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar cuenta</DialogTitle>
          <DialogDescription>
            {cuenta?.usuario} ya no podrá entrar. Lo que registró se conserva. Si solo quieres pausar su acceso, desactívala.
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
