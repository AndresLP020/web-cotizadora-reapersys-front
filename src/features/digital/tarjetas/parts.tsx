import { type CSSProperties, type MouseEvent, type ReactNode, useState } from "react";
import { css } from "./css";
import { Icon, type IconName, LINK_ICONS } from "./icons";
import { quickLinkUrl } from "./links";
import type { CardContent, LinkType, QuickLink } from "./types";

/* Piezas que comparten las páginas de los diseños. */

/** Iniciales de una persona, sin títulos («Dra. Fernanda Cruz» → «FC»). */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter((w) => w && !/\.$/.test(w));
  return [words[0], words.length > 1 ? words[words.length - 1] : undefined]
    .map((w) => w?.charAt(0) ?? "")
    .join("")
    .toLocaleUpperCase("es-MX");
}

/** Une los textos que no estén vacíos con « · ». */
export const dotted = (...texts: string[]): string => texts.map((t) => t.trim()).filter(Boolean).join(" · ");

/** Enlace que se abre aparte si sale a otra página (tel:, mailto: y #horario se quedan en el celular). */
export function ActionLink({ href, style, children, label }: { href: string | null; style?: CSSProperties; children: ReactNode; label?: string }) {
  const external = href !== null && /^https?:/i.test(href);
  return (
    <a href={href ?? undefined} aria-label={label} style={style} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

/** Fila de accesos rápidos: cada diseño pasa sus estilos. Los que no tienen destino solo se ven en el ejemplo. */
export function QuickLinks({
  content,
  sample,
  onHours,
  row,
  item,
  icon,
  stroke,
  strokeWidth,
  cap,
  size,
  icons = LINK_ICONS,
}: {
  content: CardContent;
  sample: boolean;
  onHours: () => void;
  row: string;
  item: string;
  icon: string;
  stroke: string;
  strokeWidth?: number;
  cap?: boolean;
  size?: number;
  icons?: Record<LinkType, IconName>;
}) {
  const [copied, setCopied] = useState(false);
  // Hoja para compartir del celular; donde no existe (computadora), copia el enlace.
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) return await navigator.share({ title: content.nombreNegocio, url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // La persona cerró la hoja de compartir o el navegador no dio permiso: no hay nada que avisar.
    }
  };
  const links = content.accesos.map((link) => ({ link, href: quickLinkUrl(link, content) })).filter(({ href }) => sample || href !== null);
  if (links.length === 0) return null;
  const open = (link: QuickLink) =>
    link.tipo === "horario" || link.tipo === "compartir"
      ? {
          onClick: (e: MouseEvent) => {
            e.preventDefault();
            if (link.tipo === "horario") onHours();
            else void share();
          },
        }
      : {};
  return (
    <div style={css(row)}>
      {links.map(({ link, href }, index) => {
        const external = href !== null && /^https?:/i.test(href);
        return (
          <a key={index} href={href ?? undefined} style={css(item)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...open(link)}>
            <span style={css(icon)}>
              <Icon name={icons[link.tipo]} stroke={stroke} width={strokeWidth} cap={cap} size={size} />
            </span>
            {copied && link.tipo === "compartir" ? "Copiado" : link.etiqueta}
          </a>
        );
      })}
    </div>
  );
}

/** Foto del diseño; sin foto muestra su rótulo en el ejemplo y las iniciales en la página publicada. */
export function Photo({ src, label, fallback, sample, style }: { src: string | undefined; label: string; fallback: string; sample: boolean; style: string }) {
  if (!src) return <div style={css(style)}>{sample ? label : fallback}</div>;
  return (
    <div style={{ ...css(style), overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- foto del cliente servida por la API o elegida en el editor */}
      <img src={src} alt={label === "Foto" ? "" : label} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
    </div>
  );
}

/** Pie con «Ver de nuevo» (repite la animación) y la firma. */
export function Footer({ onReset, padding, line, muted, brand = muted }: { onReset: () => void; padding: string; line: string; muted: string; brand?: string }) {
  return (
    <div style={css(`${padding}position: relative; display: flex; justify-content: space-between; align-items: center`)}>
      <button
        type="button"
        onClick={onReset}
        style={css(`height: 36px; padding: 0 14px; border: 1px solid ${line}; border-radius: 999px; background: transparent; color: ${muted}; font-size: 12px`)}
      >
        Ver de nuevo
      </button>
      <span style={css(`font-size: 11px; color: ${brand}`)}>Tarjeta NFC · ReaperSys</span>
    </div>
  );
}

/** Empuja el pie al fondo; si el contenido es más largo que la pantalla, deja un respiro. */
export const Grow = () => <div style={css("flex-grow: 1; min-height: 14px")} />;
