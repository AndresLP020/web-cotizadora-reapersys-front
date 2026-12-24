"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminApi } from "@/features/admin/admin-api";
import { ApiError } from "@/lib/api-client";
import type { PosNegocio, PosPlan } from "@/features/admin/types";
import { useAdminMutation } from "@/features/admin/ui";
import { Campo, compartirWhatsApp, EnlaceCopiable, Icono, ICONOS, useCopiar } from "@/features/marfil/piezas";
import { CodigoQr, descargarQr } from "@/features/marfil/qr";
import { clasesFuentes } from "@/features/tienda/fuentes";
import { Ventana } from "@/features/tienda/Ventana";
import { PASSWORD_HINT, POS_QUERY_KEY, posPlanHints, posPlanLabels, posPlans, useClientOptions } from "./pos-shared";

type Creado = { negocio: PosNegocio; nombre: string; usuario: string };

/** Alta de un negocio y, al terminar, sus direcciones y datos de acceso (docs/disenos-tienda-virtual/alta-negocio.html). */
export function CreateBusinessDialog({ onClose }: { onClose: () => void }) {
  const [creado, setCreado] = useState<Creado | null>(null);
  const [conDatos, setConDatos] = useState(false);
  const cerrar = () => {
    if (!creado && conDatos && !window.confirm("¿Cerrar sin crear el negocio? Se pierde lo que escribiste.")) return;
    onClose();
  };
  return (
    <div className={`marfil ${clasesFuentes}`}>
      <Ventana titulo={creado ? "Negocio creado" : "Nuevo negocio"} className="m-ventana" onCerrar={cerrar}>
        {creado ? <Confirmacion {...creado} onListo={onClose} /> : <Formulario onCreado={setCreado} onEscribir={() => setConDatos(true)} onCancelar={cerrar} />}
      </Ventana>
    </div>
  );
}

function Formulario({ onCreado, onEscribir, onCancelar }: { onCreado: (c: Creado) => void; onEscribir: () => void; onCancelar: () => void }) {
  const queryClient = useQueryClient();
  const { enabled: verClientes, clients } = useClientOptions();
  const [form, setForm] = useState({ nombre: "", clienteId: "", plan: "tienda" as PosPlan, admin: "", telefono: "", usuario: "", password: "", adminPassword: "" });
  const poner = (cambios: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...cambios }));
    onEscribir();
  };
  const conPos = form.plan !== "tienda";

  const mutation = useAdminMutation({
    mutationFn: () =>
      adminApi.send<PosNegocio>("POST", "/admin/pos/negocios", {
        nombre: form.nombre.trim(),
        clienteId: form.clienteId || null,
        plan: form.plan,
        // Solo el punto de venta tiene modo administrador.
        ...(conPos ? { adminPassword: form.adminPassword } : {}),
        propietario: { nombre: form.admin.trim(), usuario: form.usuario.trim(), password: form.password, telefono: form.telefono.trim() },
      }),
    onSuccess: (negocio) => {
      void queryClient.invalidateQueries({ queryKey: POS_QUERY_KEY });
      onCreado({ negocio, nombre: form.admin.trim(), usuario: form.usuario.trim() });
    },
  });

  return (
    <form
      className="p-[34px] max-sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="m-ante">Alta de cliente</p>
          <h2 className="m-serif mt-1.5 text-4xl leading-none">Nuevo negocio</h2>
          <p className="m-sub">Se crea su espacio vacío y la cuenta de su administrador.</p>
        </div>
        <button type="button" className="m-circulo" aria-label="Cerrar" onClick={onCancelar}><Icono d={ICONOS.cerrar} tamano={15} grosor={2} /></button>
      </div>
      <div className="mt-[22px] flex flex-col gap-4">
        <Campo etiqueta="Nombre del negocio" valor={form.nombre} required minLength={2} maxLength={120} autoFocus onCambio={(nombre) => poner({ nombre })} />
        {verClientes && (
          <label>
            <span className="m-lbl">Cliente de ReaperSys <small>(opcional)</small></span>
            <select value={form.clienteId} onChange={(e) => poner({ clienteId: e.target.value })}>
              <option value="">Sin cliente ligado</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.company ? `${c.company} · ${c.name}` : c.name}</option>)}
            </select>
          </label>
        )}
        <div role="group" aria-label="Plan contratado">
          <p className="m-lbl !mb-2">Plan contratado</p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {posPlans.map((plan) => {
              const activo = form.plan === plan;
              return (
                <button key={plan} type="button" aria-pressed={activo} className={`m-opcion !p-3.5 ${activo ? "" : "!bg-[#F6F4EF]"}`} onClick={() => poner({ plan })}>
                  <span className="flex items-center justify-between gap-2 text-sm font-bold">
                    {posPlanLabels[plan]}
                    <span aria-hidden className={`h-4 w-4 shrink-0 rounded-full border-[1.5px] ${activo ? "border-[#15171B] bg-[#15171B]" : "border-[#A39D8F]"}`} />
                  </span>
                  <span className="m-tenue !mt-1.5 !font-normal leading-[1.45]">{posPlanHints[plan]}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2">
          <Campo etiqueta="Administrador" valor={form.admin} maxLength={120} autoComplete="off" placeholder="Nombre y apellido" onCambio={(admin) => poner({ admin })} />
          <Campo etiqueta={<>Teléfono <small>(opcional)</small></>} type="tel" valor={form.telefono} autoComplete="off" onCambio={(telefono) => poner({ telefono })} />
        </div>
        <Campo etiqueta="Usuario" valor={form.usuario} required autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="Correo o nombre de usuario" ayuda="Con él inicia sesión. Debe ser único en toda la plataforma." onCambio={(usuario) => poner({ usuario })} />
        <Campo etiqueta="Contraseña del administrador" type="password" autoComplete="new-password" valor={form.password} required minLength={8} ayuda={PASSWORD_HINT} onCambio={(password) => poner({ password })} />
        {conPos && <Campo etiqueta="Contraseña del modo administrador" type="password" autoComplete="new-password" valor={form.adminPassword} required minLength={8} ayuda="Se pide dentro del punto de venta para ver gastos, nóminas, reportes y configuración." onCambio={(adminPassword) => poner({ adminPassword })} />}
        {mutation.error && <p role="alert" className="m-aviso m-error">{mutation.error instanceof ApiError ? mutation.error.message : "No se pudo crear el negocio. Inténtalo de nuevo."}</p>}
        <div className="mt-1 flex flex-wrap justify-end gap-2.5">
          <button type="button" className="m-boton !h-12" onClick={onCancelar}>Cancelar</button>
          <button type="submit" className="m-boton m-negro !h-12 !px-6" disabled={mutation.isPending}>{mutation.isPending ? "Creando…" : "Crear negocio"}</button>
        </div>
      </div>
    </form>
  );
}

const TEXTOS: Record<PosPlan, { sobre: string; titulo: string; texto: string; nota: string }> = {
  tienda: {
    sobre: "Tienda virtual creada",
    titulo: "ya tiene su tienda en línea",
    texto: "Su catálogo está listo para recibir productos. Desde la tienda, el administrador sube fotos, precios y categorías.",
    nota: "Este plan es un catálogo de exhibición: no incluye punto de venta, inventario ni cobros en línea.",
  },
  pos: {
    sobre: "Punto de venta creado",
    titulo: "ya puede vender en caja",
    texto: "El administrador entra al punto de venta con su usuario y contraseña.",
    nota: "Este plan no incluye tienda en línea. Se puede activar después cambiando a Tienda virtual o Combinada.",
  },
  combinada: {
    sobre: "Negocio creado · Plan combinado",
    titulo: "ya tiene caja y tienda en línea",
    texto: "Un solo catálogo e inventario para ambos. La apariencia de la tienda se configura desde el POS, en Modo administrador › Tienda en línea.",
    nota: "La contraseña no se vuelve a mostrar. Compártela por un canal seguro.",
  },
};

function Confirmacion({ negocio, nombre, usuario, onListo }: Creado & { onListo: () => void }) {
  const { copiado, copiar } = useCopiar();
  const t = TEXTOS[negocio.plan];
  const { tienda, administracion, pos } = negocio.urls;
  // Nunca la contraseña: se entrega aparte, por un canal seguro.
  const datos = [
    `${negocio.nombre} · ${posPlanLabels[negocio.plan]}`,
    tienda && `Tienda en línea: ${tienda}`,
    administracion && `Administración de la tienda: ${administracion}`,
    pos && `Inicio de sesión del punto de venta: ${pos}`,
    `Usuario: ${usuario}`,
  ].filter(Boolean).join("\n");

  return (
    <>
      <div className="bg-[radial-gradient(ellipse_at_50%_-20%,#2B2E35_0%,#111318_70%)] px-[34px] pt-[34px] pb-[26px] text-center text-[#F3EFE6] max-sm:px-5">
        <span aria-hidden className="m-exito"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E6CC98" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        <p className="mt-4 text-[11px] font-semibold tracking-[0.24em] text-[#E6CC98] uppercase">{t.sobre}</p>
        <h2 role="status" className="m-serif mt-2 text-[40px] leading-[1.05] [overflow-wrap:anywhere] max-sm:text-[32px]">{negocio.nombre} {t.titulo}</h2>
        <p className="mx-auto mt-2.5 max-w-[440px] leading-[1.55] text-[#B4B7BD]">{t.texto}</p>
      </div>
      <div className="flex flex-col gap-3.5 px-[34px] pt-6 pb-7 max-sm:px-5">
        {tienda && (
          <section className="m-tarjeta flex gap-[18px] !p-[18px]">
            <div className="min-w-0 flex-1">
              <Rotulo sobre="Tienda en línea" titulo="Dirección de la tienda" />
              <EnlaceCopiable url={tienda} />
              <div className="mt-2.5 flex flex-wrap gap-2">
                <a href={tienda} target="_blank" rel="noopener" className="m-boton m-chico">Abrir tienda<Icono d={ICONOS.salir} tamano={13} grosor={2} /></a>
                <a href={compartirWhatsApp(`Tu tienda en línea ya está lista: ${tienda}`)} target="_blank" rel="noopener noreferrer" className="m-boton m-chico">Enviar por WhatsApp</a>
                <button type="button" className="m-boton m-chico sm:hidden" onClick={() => descargarQr(tienda, negocio.tiendaSlug ?? negocio.slug)}>Descargar QR</button>
              </div>
              <p className="m-ayuda !mt-2.5 [overflow-wrap:anywhere]">{administracion ? `Para administrarla: botón «Administración» de la tienda, o directo en ${administracion}` : "Comparte este enlace con tus clientes. Sus productos y existencias salen del punto de venta."}</p>
            </div>
            <div className="hidden w-[132px] shrink-0 flex-col items-center justify-center gap-2 border-l border-[#EFECE5] pl-[18px] sm:flex">
              <CodigoQr url={tienda} tamano={108} />
              <button type="button" className="m-boton m-mini !px-2.5 !text-[11px]" onClick={() => descargarQr(tienda, negocio.tiendaSlug ?? negocio.slug)}>Descargar QR</button>
            </div>
          </section>
        )}
        {pos && (
          <section className="m-tarjeta !p-[18px]">
            <Rotulo sobre="Punto de venta" titulo="Inicio de sesión del POS" />
            <EnlaceCopiable url={pos} />
            <a href={pos} target="_blank" rel="noopener" className="m-boton m-chico mt-2.5">Ir al inicio de sesión<Icono d={ICONOS.salir} tamano={13} grosor={2} /></a>
            <p className="m-ayuda !mt-2.5">Entra con el usuario y la contraseña que acabas de asignar.</p>
          </section>
        )}
        <dl className="flex flex-wrap gap-x-[26px] gap-y-2.5 rounded-2xl bg-[#F4F2EC] px-[18px] py-4">
          {[["Administrador", nombre || "Sin nombre"], ["Usuario", usuario], ["Plan", posPlanLabels[negocio.plan]]].map(([k, v]) => (
            <div key={k} className="min-w-0"><dt className="m-tenue text-[11px] font-semibold tracking-[0.14em] uppercase">{k}</dt><dd className="mt-[3px] font-semibold [overflow-wrap:anywhere]">{v}</dd></div>
          ))}
        </dl>
        <p className="m-tenue flex gap-2.5 text-[13px] leading-normal"><Icono d={ICONOS.aviso} grosor={2} color="#8A6B3A" />{t.nota}</p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button type="button" className="m-boton !h-12" onClick={() => void copiar("datos", datos)}><span aria-live="polite">{copiado ? "Datos copiados" : "Copiar datos de acceso"}</span></button>
          <button type="button" autoFocus className="m-boton m-negro !h-12 !px-[26px]" onClick={onListo}>Listo</button>
        </div>
      </div>
    </>
  );
}

function Rotulo({ sobre, titulo }: { sobre: string; titulo: string }) {
  return (
    <>
      <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#80622F] uppercase"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />{sobre}</p>
      <p className="m-serif mt-2 mb-2.5 text-[22px] leading-tight">{titulo}</p>
    </>
  );
}
