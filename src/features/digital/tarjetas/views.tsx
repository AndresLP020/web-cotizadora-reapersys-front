"use client";

import "./tarjetas.css";
import { use, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { css, fontStack, rawCss, Svg } from "./css";
import { getCardDesign } from "./registry";
import { consultationText, DAY_NAMES, rangesText, shortStatus, statusText } from "./schedule";
import type { PremiumPieces, PremiumTheme } from "./designs/premium/tipos";
import type { CardContent, CardDesign, CardPhotos, CardSlug, PageStatus, PremiumBusinessSlug, PymeSlug } from "./types";

/* Vistas de una tarjeta NFC: sus dos caras, su página de contacto y el lienzo completo del archivo aprobado. */

const own = {
  "ejecutivo-negro-y-oro": () => import("./designs/ejecutivo"),
  barberia: () => import("./designs/barberia"),
  cafeteria: () => import("./designs/cafeteria"),
  boutique: () => import("./designs/boutique"),
  "creativo-holografico": () => import("./designs/creativo"),
  "consultorio-medico": () => import("./designs/consultorio"),
  "corporativo-circuito": () => import("./designs/premium/circuito"),
  "corporativo-titanio": () => import("./designs/premium/titanio"),
  "corporativo-red-de-datos": () => import("./designs/premium/red-de-datos"),
  floreria: () => import("./designs/premium/floreria"),
  "decoracion-de-eventos": () => import("./designs/premium/decoracion"),
  "servicio-de-meseros": () => import("./designs/premium/meseros"),
  "inmobiliaria-de-lujo": () => import("./designs/premium/inmobiliaria"),
  "spa-y-bienestar": () => import("./designs/premium/spa"),
  joyeria: () => import("./designs/premium/joyeria"),
} satisfies Record<Exclude<CardSlug, PymeSlug | PremiumBusinessSlug>, () => Promise<{ default: CardDesign }>>;

/** Los negocios Premium comparten página (PaginaPremiumNegocio): cada giro trae sus piezas y su tema. */
const premiumBusiness: Record<PremiumBusinessSlug, () => Promise<{ piezas: PremiumPieces; tema: PremiumTheme }>> = {
  "taqueria-premium": () => import("./designs/premium/piezas/taqueria-premium"),
  "abarrotes-premium": () => import("./designs/premium/piezas/abarrotes-premium"),
  "polleria-premium": () => import("./designs/premium/piezas/polleria-premium"),
  "carniceria-premium": () => import("./designs/premium/piezas/carniceria-premium"),
  "panaderia-premium": () => import("./designs/premium/piezas/panaderia-premium"),
  "tortilleria-premium": () => import("./designs/premium/piezas/tortilleria-premium"),
  "fruteria-premium": () => import("./designs/premium/piezas/fruteria-premium"),
  "ferreteria-premium": () => import("./designs/premium/piezas/ferreteria-premium"),
  "papeleria-premium": () => import("./designs/premium/piezas/papeleria-premium"),
  "taller-mecanico-premium": () => import("./designs/premium/piezas/taller-mecanico-premium"),
};
/** Los que escriben el horario junto a la dirección y no bajo la marca. */
const HOURS_BY_ADDRESS: CardSlug[] = ["ferreteria-premium", "papeleria-premium"];

const loaded = new Map<CardSlug, Promise<CardDesign>>();

/** Carga un diseño una sola vez (la misma promesa siempre, como pide `use`). */
export function loadDesign(slug: CardSlug): Promise<CardDesign> {
  let design = loaded.get(slug);
  if (!design) {
    design =
      slug in own
        ? own[slug as keyof typeof own]().then((m) => m.default)
        : slug in premiumBusiness
          ? Promise.all([import("./designs/premium/negocio"), premiumBusiness[slug as PremiumBusinessSlug]()]).then(([{ negocioPremium }, pieces]) => negocioPremium(pieces, HOURS_BY_ADDRESS.includes(slug)))
        : Promise.all([import("./designs/pyme"), import("./designs/pyme-themes")]).then(([{ pymeDesign }, { PYME_THEMES }]) => pymeDesign(PYME_THEMES[slug as PymeSlug]));
    design.catch(() => loaded.delete(slug));
    loaded.set(slug, design);
  }
  return design;
}

const rootStyle = (design: CardDesign, extra?: CSSProperties): CSSProperties => ({ fontFamily: fontStack(design.font), ...extra });

export type Side = "front" | "back";

/** Una cara de la tarjeta física (85.6 × 54 mm) al ancho de su contenedor. */
export function CardFace({ slug, content, side, className, rounded = true, shadow = false }: { slug: CardSlug; content: CardContent; side: Side; className?: string; rounded?: boolean; shadow?: boolean }) {
  return (
    <div className={cn("tn-frame", className)}>
      <Face design={use(loadDesign(slug))} content={content} side={side} rounded={rounded} shadow={shadow} />
    </div>
  );
}

function Face({ design, content, side, rounded, shadow, style }: { design: CardDesign; content: CardContent; side: Side; rounded: boolean; shadow: boolean; style?: string }) {
  const View = side === "front" ? design.Front : design.Back;
  return (
    <div
      className="tn-root tn-card"
      style={rootStyle(design, {
        ...css(`${rounded ? "border-radius: 18px; overflow: hidden; " : ""}${shadow ? "box-shadow: 0 24px 50px rgba(0,0,0,.3); " : ""}${style ?? ""}`),
      })}
    >
      <View content={content} />
    </div>
  );
}

/* ------------------------------------------------------------------ hora actual */

/** Se renueva cada 15 s: el aviso cambia solo al abrir o cerrar, aunque la página siga abierta. */
const TICK = 15_000;
const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, TICK);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", onChange);
  };
};
const currentTick = () => Math.floor(Date.now() / TICK);

/** Instante actual (null en el servidor: ahí no se sabe a qué hora se verá la página). */
function useNow(): Date | null {
  const tick = useSyncExternalStore<number | null>(subscribe, currentTick, () => null);
  return tick === null ? null : new Date(tick * TICK);
}

/* ------------------------------------------------------------------ página */

export interface CardPageProps {
  slug: CardSlug;
  content: CardContent;
  photos?: CardPhotos;
  /** Con portada «Acerca la tarjeta» (solo catálogo y editor); la página pública empieza en la animación de entrada. */
  cover?: boolean;
  /** Vista de ejemplo: rótulos en los espacios sin foto y botones sin destino. */
  sample?: boolean;
  /** Llena la pantalla (página pública). */
  fullscreen?: boolean;
  /** Descarga del contacto; el aviso «Contacto guardado en tu agenda» se muestra al terminar. */
  onSave: () => void;
  /** Aviso de horario literal del archivo (comparación con la referencia). */
  statusOverride?: string | null;
}

/** Página de contacto. */
export function CardPage(props: CardPageProps) {
  return (
    <div className="tn-frame">
      <PageView {...props} design={use(loadDesign(props.slug))} />
    </div>
  );
}

const TOAST_MS = 2400;

function PageView({ design, slug, content, photos = {}, cover = false, sample = false, fullscreen = false, onSave, statusOverride = null, style }: CardPageProps & { design: CardDesign; style?: string }) {
  const [onCover, setOnCover] = useState(cover);
  // Cambia para montar de nuevo la página y repetir la animación de entrada.
  const [run, setRun] = useState(0);
  const [saved, setSaved] = useState(0);
  const [hours, setHours] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const now = useNow();
  const info = getCardDesign(slug);
  const premium = info?.nivel === "premium";
  const text = slug === "consultorio-medico" ? consultationText : premium ? (schedule: CardContent["horario"], at: Date) => shortStatus(schedule, at, content.notaHorario) : (schedule: CardContent["horario"], at: Date) => statusText(schedule, at, content.notaHorario);
  const hasHours = Boolean(info?.usesSchedule) && content.horario.some((day) => day.length > 0);
  // Antes de saber la hora se reserva el espacio del aviso (aparece con la animación, después de montarse).
  const status: PageStatus = statusOverride ? { open: true, text: statusOverride, literal: true } : !hasHours ? { open: false, text: "" } : now ? text(content.horario, now) : { open: false, text: "\u00a0" };

  const save = () => {
    onSave();
    clearTimeout(timer.current);
    setSaved((n) => n + 1);
    timer.current = setTimeout(() => setSaved(0), TOAST_MS);
  };
  const reset = () => {
    clearTimeout(timer.current);
    setSaved(0);
    setHours(false);
    setRun((n) => n + 1);
    setOnCover(cover);
    if (fullscreen) window.scrollTo({ top: 0 });
  };

  return (
    <div className="tn-root tn-page" data-pantalla={fullscreen || undefined} style={rootStyle(design, css(`background: ${design.pageBg}; color: ${design.pageInk}; ${style ?? ""}`))}>
      <div role="status" style={{ position: "sticky", top: 0, height: 0, zIndex: 20 }}>
        {saved > 0 && (
          <div
            key={saved}
            style={css(
              `position: absolute; left: 20px; right: 20px; top: 18px; padding: 14px 16px; border-radius: 14px; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 600; box-shadow: 0 10px 30px rgba(0,0,0,.25); animation: tn-toast .4s ease-out both; background: ${design.toast.bg}; color: ${design.toast.ink}${design.toast.border ? `; border: ${design.toast.border}` : ""}`,
            )}
          >
            <Svg w={22} h={22} viewBox="0 0 24 24" fill="none" stroke={design.toast.check} strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 12l4 4 10-10" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .5s ease-out .2s both")} />
            </Svg>
            Contacto guardado en tu agenda
          </div>
        )}
      </div>
      {onCover ? (
        <design.Cover content={content} onOpen={() => setOnCover(false)} />
      ) : (
        <div key={run} data-page="">
          <design.Page content={content} photos={photos} status={status} sample={sample} onSave={save} onReset={reset} onHours={() => setHours(true)} />
          <div className="tn-entrance" aria-hidden="true">
            <design.Entrance content={content} />
          </div>
        </div>
      )}
      {hours && <Hours content={content} onClose={() => setHours(false)} />}
    </div>
  );
}

/** Horario completo de la semana (acceso rápido «Horario»). */
function Hours({ content, onClose }: { content: CardContent; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div style={css("position: absolute; inset: 0; z-index: 30; background: rgba(0,0,0,.5); animation: tn-fade .2s ease-out both")} onClick={onClose}>
      <div
        role="dialog"
        aria-label="Horario de atención"
        onClick={(e) => e.stopPropagation()}
        style={css("position: sticky; top: 150px; margin: 150px 22px 0; padding: 22px; border-radius: 18px; background: #FFFFFF; color: #1F2937; box-shadow: 0 20px 50px rgba(0,0,0,.35); animation: tn-up .3s ease-out both")}
      >
        <p style={css("margin: 0 0 10px; font-size: 18px; font-weight: 800")}>Horario</p>
        {DAY_NAMES.map((day, i) => {
          const ranges = content.horario[i] ?? [];
          return (
            <div key={day} style={css("display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px solid #E5E7EB; font-size: 14px")}>
              <span style={css("font-weight: 700")}>{day.charAt(0).toUpperCase() + day.slice(1)}</span>
              <span style={css(`color: ${ranges.length ? "#374151" : "#9CA3AF"}`)}>{ranges.length ? rangesText(ranges) : "Cerrado"}</span>
            </div>
          );
        })}
        <button
          ref={close}
          type="button"
          onClick={onClose}
          style={css("margin-top: 16px; width: 100%; height: 46px; border: none; border-radius: 12px; background: #1F2937; color: #FFFFFF; font-size: 14px; font-weight: 700")}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ lienzo */

/** Frente, reverso y página, colocados como en el archivo de referencia (970×844). */
export function CardCanvas(props: Omit<CardPageProps, "fullscreen"> & { material: string }) {
  const design = use(loadDesign(props.slug));
  const label = (top: number, text: string) => (
    <p style={css(`position: absolute; left: 50px; top: ${top}px; margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.24em; color: ${design.labelInk}`)}>{text}</p>
  );
  return (
    <div className="tn-frame">
      <div className="tn-root tn-canvas" style={rootStyle(design, css(`display: flex; background: ${design.canvas}`))}>
        <div style={css("width: 560px; position: relative; flex-shrink: 0")}>
          {label(52, "FRENTE")}
          <Face design={design} content={props.content} side="front" rounded shadow style="position: absolute; left: 50px; top: 80px" />
          {label(412, "REVERSO")}
          <Face design={design} content={props.content} side="back" rounded shadow style="position: absolute; left: 50px; top: 440px" />
          <p style={css(`position: absolute; left: 50px; top: 770px; margin: 0; font-size: 12px; color: ${design.materialInk}`)}>{props.material}</p>
        </div>
        <PageView {...props} design={design} style="margin: 0; flex-shrink: 0" />
      </div>
    </div>
  );
}
