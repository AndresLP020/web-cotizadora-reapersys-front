import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { SectionBackground } from "@/components/layout/section-background";
import { cn } from "@/lib/utils";

/*
 * Escena común de las páginas de error (404, «no responde», sin conexión): banda oscura con la
 * fotografía de código del hero, texto a la izquierda y una «terminal» a la derecha que cuenta
 * lo que pasó, con el mismo estilo que el editor del inicio.
 */

export type TerminalTone = "plain" | "muted" | "ok" | "warn" | "error" | "accent";

export interface TerminalLine {
  /** Prefijo del prompt (p. ej. «$»); vacío para líneas de salida. */
  prompt?: string;
  text: ReactNode;
  tone?: TerminalTone;
}

const toneClass: Record<TerminalTone, string> = {
  plain: "text-[var(--rs-code-plain)]",
  muted: "text-[var(--rs-code-comment)] italic",
  ok: "text-[var(--rs-code-string)]",
  warn: "text-[var(--rs-code-number)]",
  error: "text-[#fda4af]",
  accent: "text-[var(--rs-code-type)]",
};

export function ErrorTerminal({ title, lines, status }: { title: string; lines: TerminalLine[]; status: { label: string; tone: TerminalTone } }) {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-lg">
      <div className="absolute inset-4 -z-10 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--rs-royal)_45%,transparent),transparent_70%)] blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-snow/10 bg-ink shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)]">
        <div className="flex items-center gap-2 border-b border-snow/10 bg-navy-soft/60 px-4 py-3">
          <span className="size-3 rounded-full bg-magenta" />
          <span className="size-3 rounded-full bg-[var(--rs-code-number)]" />
          <span className="size-3 rounded-full bg-[var(--rs-code-string)]" />
          <span className="ml-3 truncate font-mono text-[0.7rem] text-snow/60">{title}</span>
        </div>
        <div className="space-y-1.5 px-5 py-5 font-mono text-[0.75rem] leading-relaxed sm:text-[0.8rem]">
          {lines.map((line, i) => (
            <p key={i} className={cn("break-words", toneClass[line.tone ?? "plain"])}>
              {line.prompt && <span className="mr-2 text-gold-soft">{line.prompt}</span>}
              {line.text}
            </p>
          ))}
          <p className="flex items-center gap-1 pt-1 text-[var(--rs-code-plain)]">
            <span className="text-gold-soft">$</span>
            <span className="error-caret inline-block h-4 w-2 bg-[var(--rs-code-plain)]/80" />
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-snow/10 bg-navy/40 px-4 py-2 font-mono text-[0.68rem] text-snow/50">
          <span>reapersys</span>
          <span className={toneClass[status.tone]}>● {status.label}</span>
        </div>
      </div>
    </div>
  );
}

const QUICK_LINKS = [
  { label: "Inicio", href: "/" },
  { label: "Servicios", href: "/servicios" },
  { label: "Cotizador", href: "/cotizador" },
  { label: "Contacto", href: "/contacto" },
];

interface ErrorSceneProps {
  /** Etiqueta superior (p. ej. «Error 404»). */
  eyebrow: string;
  title: string;
  description: ReactNode;
  actions: ReactNode;
  terminal: ReactNode;
  /** Accesos rápidos a las secciones principales del sitio. */
  quickLinks?: boolean;
  /** Imagen de fondo (prioritaria solo en páginas completas). */
  priority?: boolean;
  /** Ocupa toda la pantalla (páginas sin el encabezado del sitio). */
  fullScreen?: boolean;
}

export function ErrorScene({ eyebrow, title, description, actions, terminal, quickLinks = false, priority = false, fullScreen = false }: ErrorSceneProps) {
  return (
    <section
      data-navy-hero
      className={cn(
        "on-navy relative isolate flex items-center overflow-hidden bg-shade text-snow",
        fullScreen ? "min-h-dvh py-16" : "min-h-[80svh] pt-28 pb-20 sm:pt-32",
      )}
    >
      <SectionBackground src="/images/backgrounds/hero-code.webp" overlay="shade-split" priority={priority} position="70% center" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div className="min-w-0 space-y-6">
          <p className="inline-flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-gold-soft uppercase sm:text-sm">
            <span aria-hidden className="h-px w-10 bg-gold" />
            {eyebrow}
          </p>
          <h1 className="text-4xl leading-[1.08] font-semibold text-balance text-snow sm:text-5xl">{title}</h1>
          <div className="max-w-xl text-lg leading-relaxed text-pretty text-snow/80">{description}</div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>
          {quickLinks && (
            <nav aria-label="Secciones principales" className="border-t border-snow/10 pt-6">
              <p className="mb-3 text-sm text-snow/60">O visita alguna de estas secciones:</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.href}>
                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- tras una falla de red, una carga completa es más fiable que la navegación del cliente. */}
                    <a href={link.href} className="group inline-flex items-center gap-1.5 font-medium text-snow hover:text-gold-soft">
                      {link.label}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <div className="min-w-0">{terminal}</div>
      </Container>
    </section>
  );
}
