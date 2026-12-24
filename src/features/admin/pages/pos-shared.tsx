"use client";

import { useQuery } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminApi } from "@/features/admin/admin-api";
import { useSession } from "@/features/admin/session";
import type { AdminClientRow, Paged, PosEstado, PosPermisos, PosPlan, PosRol } from "@/features/admin/types";

export const POS_QUERY_KEY = ["admin", "pos", "negocios"] as const;

export const posEstadoLabels: Record<PosEstado, string> = { activo: "Activo", suspendido: "Suspendido" };
/** Tono de StatusPill para cada estado. */
export const posEstadoTone: Record<PosEstado, string> = { activo: "active", suspendido: "expired" };

export const posPlanLabels: Record<PosPlan, string> = { pos: "Punto de venta", tienda: "Tienda virtual", combinada: "Combinada" };
export const posPlans: PosPlan[] = ["tienda", "pos", "combinada"];
export const posPlanHints: Record<PosPlan, string> = {
  tienda: "Catálogo en línea con su propia administración. Sin caja ni inventario.",
  pos: "Solo el punto de venta, sin tienda en línea.",
  combinada: "Caja y tienda en línea con un solo catálogo e inventario.",
};

export function PlanSelect({ id, value, onChange }: { id: string; value: PosPlan; onChange: (v: PosPlan) => void }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Plan</Label>
      <Select value={value} onValueChange={(v) => onChange(v as PosPlan)}>
        <SelectTrigger id={id} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {posPlans.map((p) => (
            <SelectItem key={p} value={p}>{posPlanLabels[p]}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">{posPlanHints[value]}</p>
    </div>
  );
}

export const posRolLabels: Record<PosRol, string> = { propietario: "Administrador", empleado: "Usuario" };
export const posRolHints: Record<PosRol, string> = {
  propietario: "Dueño o encargado: vende y, con la contraseña del modo administrador, administra todo el negocio.",
  empleado: "Personal del negocio: solo lo que permitan sus permisos.",
};

export const permisoLabels: Record<keyof PosPermisos, string> = {
  hacerVentas: "Hacer ventas",
  cobrarEnCaja: "Cobrar en caja los pedidos",
  actualizarProductos: "Agregar y editar productos",
  darDeBajaProductos: "Dar de baja productos",
  borrarProductos: "Borrar productos",
};

export const PERMISOS_INICIALES: PosPermisos = {
  hacerVentas: true,
  cobrarEnCaja: false,
  actualizarProductos: true,
  darDeBajaProductos: false,
  borrarProductos: false,
};

export const PASSWORD_HINT = "Mínimo 8 caracteres. Compártela por un canal seguro.";

export function PermisosFields({ value, onChange, idPrefix }: { value: PosPermisos; onChange: (v: PosPermisos) => void; idPrefix: string }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Permisos</legend>
      {(Object.keys(permisoLabels) as (keyof PosPermisos)[]).map((key) => (
        <div key={key} className="flex items-center gap-2.5">
          <Checkbox id={`${idPrefix}-${key}`} checked={value[key]} onCheckedChange={(checked) => onChange({ ...value, [key]: checked === true })} />
          <Label htmlFor={`${idPrefix}-${key}`} className="font-normal">{permisoLabels[key]}</Label>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">En el modo administrador del POS se tienen todos los permisos.</p>
    </fieldset>
  );
}

/** Clientes de la cotizadora para ligar un negocio (solo si el usuario puede consultarlos). */
export function useClientOptions() {
  const { user } = useSession();
  const enabled = user.permissions.includes("clients:read");
  const query = useQuery({
    queryKey: ["admin", "clients", "options"],
    queryFn: () => adminApi.get<Paged<AdminClientRow>>("/admin/clients", { page: 1, pageSize: 100 }),
    enabled,
  });
  return { enabled, clients: query.data?.items ?? [] };
}

const SIN_CLIENTE = "__none__";

export function ClientSelect({ id, value, onChange }: { id: string; value: string | null; onChange: (v: string | null) => void }) {
  const { enabled, clients } = useClientOptions();
  if (!enabled) return null;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Cliente de ReaperSys (opcional)</Label>
      <Select value={value ?? SIN_CLIENTE} onValueChange={(v) => onChange(v === SIN_CLIENTE ? null : v)}>
        <SelectTrigger id={id} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={SIN_CLIENTE}>Sin cliente ligado</SelectItem>
          {clients.map((c) => (
            <SelectItem key={c.id} value={c.id}>{c.company ? `${c.company} · ${c.name}` : c.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function clientName(clients: AdminClientRow[], id: string | null): string | null {
  if (!id) return null;
  const c = clients.find((x) => x.id === id);
  return c ? (c.company ? `${c.company} · ${c.name}` : c.name) : null;
}
