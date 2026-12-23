import type { CSSProperties, ReactNode } from "react";
import { css } from "../../css";
import { Icon, type IconName, LINK_ICONS } from "../../icons";
import { ctaUrl, displayPhone, displayUrl, safeUrl, socialHandle } from "../../links";
import { ActionLink, dotted, QuickLinks } from "../../parts";
import type { CardContent, LinkType, PageProps, PageStatus } from "../../types";

/* Piezas que comparten los 19 diseños Premium. Los estilos son los de los archivos aprobados. */

/** Nombre y texto del reverso: el que se escribió para la tarjeta o, si no, el de la persona. */
export const nombreTarjeta = (c: CardContent): string => c.nombreTarjeta || c.nombrePersona || c.nombreNegocio;
export const cargoTarjeta = (c: CardContent): string => c.cargoTarjeta || c.cargo;

/** Los tres renglones de contacto del reverso. */
export function renglones(c: CardContent, tipo: "negocio" | "correo-sitio" | "correo-direccion"): string[] {
  const direccion = c.direccionCorta || c.direccion;
  const lines =
    tipo === "negocio"
      ? [displayPhone(c.telefono), direccion, c.leyendaReverso || socialHandle(c.instagram)]
      : [displayPhone(c.telefono), c.correo, tipo === "correo-sitio" ? displayUrl(c.sitioWeb) : direccion];
  return [...new Set(lines.filter(Boolean))];
}

/** Nombre con la última palabra en cursiva («Fiesta Mía»). */
export function UltimaCursiva({ texto }: { texto: string }) {
  const words = texto.trim().split(/\s+/);
  if (words.length < 2) return texto;
  return (
    <>
      {words.slice(0, -1).join(" ")} <span style={css("font-style: italic")}>{words.at(-1)}</span>
    </>
  );
}

/** Línea bajo la marca: el giro mientras está abierto («Abarrotes · hasta 22:00») o cuándo abre si está cerrado. */
export function lineaPortada(c: CardContent, status: PageStatus): string {
  if (status.literal) return status.text;
  const subtitle = c.subtituloPortada || c.eslogan;
  return status.text.trim() && !status.open ? status.text : dotted(subtitle, status.text);
}

/** Dirección con su nota y, en los diseños que lo llevan ahí, el horario. */
export function lineaDireccion(c: CardContent, status?: PageStatus): string {
  if (!c.direccion.trim()) return "";
  const hours = status?.text.trim() ? (status.open && !status.literal ? `abierto ${status.text}` : status.text) : "";
  return dotted(c.notaDireccion, c.direccion, hours);
}

export const PREMIUM_LINK_ICONS: Record<LinkType, IconName> = { ...LINK_ICONS, linkedin: "linkedin" };

type LinkProps = Pick<PageProps, "content" | "sample" | "onHours">;

/** Los cuatro accesos: botones de 48 px con contorno (diseños 20 a 22 y 24 a 35). */
export function Accesos({ content, sample, onHours, ink, line, radius = "50%", row }: LinkProps & { ink: string; line: string; radius?: string; row: string }) {
  return (
    <AccesosPropios
      content={content}
      sample={sample}
      onHours={onHours}
      row={row}
      item={`gap: 7px; width: 74px; color: ${ink}; font-size: 12px; font-weight: 500`}
      icon={`width: 48px; height: 48px; border-radius: ${radius}; border: 1px solid ${line}; background: transparent`}
      stroke={ink}
      size={19}
      strokeWidth={1.5}
    />
  );
}

/** Los mismos accesos con los estilos propios del diseño (corporativos). */
export function AccesosPropios({ content, sample, onHours, row, item, icon, stroke, size = 20, strokeWidth = 1.7 }: LinkProps & { row: string; item: string; icon: string; stroke: string; size?: number; strokeWidth?: number }) {
  return (
    <QuickLinks
      content={content}
      sample={sample}
      onHours={onHours}
      row={`display: flex; justify-content: ${content.accesos.length < 4 ? "space-evenly" : "space-between"}; ${row}`}
      item={`display: flex; flex-direction: column; align-items: center; text-align: center; text-decoration: none; ${item}`}
      icon={`display: flex; align-items: center; justify-content: center; ${icon}`}
      stroke={stroke}
      strokeWidth={strokeWidth}
      size={size}
      icons={PREMIUM_LINK_ICONS}
    />
  );
}

const centered = "display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; ";

/** Botón principal; sin destino solo se ve en el ejemplo. */
export function BotonPrincipal({ content, sample, style, icon, ink, size = 18, width = 1.8 }: { content: CardContent; sample: boolean; style: string; icon: IconName; ink: string; size?: number; width?: number }) {
  const href = ctaUrl(content);
  if (!content.ctaTexto || !(href || sample)) return null;
  return (
    <ActionLink href={href} style={css(centered + style)}>
      <Fijo>
        <Icon name={icon} stroke={ink} size={size} width={width} />
      </Fijo>
      {content.ctaTexto}
    </ActionLink>
  );
}

/** «Guardar contacto»: solo el ícono, o con su texto si se pasa `children`. */
export function Guardar({ onSave, style, ink, size = 19, width = 1.5, children }: { onSave: () => void; style: string; ink: string; size?: number; width?: number; children?: ReactNode }) {
  return (
    <button type="button" onClick={onSave} aria-label={children ? undefined : "Guardar contacto"} style={css(`flex-shrink: 0; padding: 0; box-sizing: border-box; ${centered}${style}`)}>
      <Icon name="guardar" stroke={ink} size={size} width={width} />
      {children}
    </button>
  );
}

/** Enlace secundario del cliente («Diseño a la medida»); sin enlace usa su sitio web. */
export function EnlaceExtra({ content, sample, style, children }: { content: CardContent; sample: boolean; style: string; children?: ReactNode }) {
  const href = safeUrl(content.enlaceUrl || content.sitioWeb);
  if (!content.enlaceTexto || !(href || sample)) return null;
  return (
    <ActionLink href={href} style={css(style)}>
      {children}
      {content.enlaceTexto}
    </ActionLink>
  );
}

/** Descarga de la presentación en PDF; sin archivo solo se ve en el ejemplo. */
export function Presentacion({ photos, sample, style, ink, size, texto }: Pick<PageProps, "photos" | "sample"> & { style: string; ink: string; size: number; texto?: string }) {
  if (!photos.presentacion && !sample) return null;
  return (
    <a href={photos.presentacion} download={photos.presentacion ? "presentacion.pdf" : undefined} aria-label={texto ? undefined : "Descargar presentación"} style={css(`text-decoration: none; ${style}`)}>
      <Icon name="documento" stroke={ink} size={size} />
      {texto}
    </a>
  );
}

/** Renglón con ícono y dirección. */
export function Direccion({ texto, style, ink, icon = "ubicacion", width = 1.5 }: { texto: string; style: string; ink: string; icon?: IconName; width?: number }) {
  if (!texto) return null;
  return (
    <p style={css(`display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: ${ink}; ${style}`)}>
      <Fijo>
        <Icon name={icon} stroke={ink} size={16} width={width} />
      </Fijo>
      {texto}
    </p>
  );
}

/** Que un texto largo no aplaste al ícono de al lado. */
export const Fijo = ({ children }: { children: ReactNode }) => <span style={css("display: flex; flex-shrink: 0")}>{children}</span>;

/** Retrato redondo que solo aparece si hay foto (en los negocios el archivo no lo dibuja). */
export function Retrato({ src, size, line }: { src: string | undefined; size: number; line: string }) {
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- foto del cliente servida por la API o elegida en el editor
    <img src={src} alt="" style={css(`width: ${size}px; height: ${size}px; flex-shrink: 0; border-radius: 50%; border: 1px solid ${line}; object-fit: cover; display: block; box-sizing: border-box`)} />
  );
}

/** Pie con «Ver de nuevo» y la firma. */
export function Pie({ onReset, line, muted, brand = muted, radius = 0, height = 34, style = "" }: { onReset: () => void; line: string; muted: string; brand?: string; radius?: number; height?: number; style?: string }) {
  return (
    <div style={css(`position: relative; display: flex; justify-content: space-between; align-items: center; ${style}`)}>
      <button type="button" onClick={onReset} style={css(`height: ${height}px; padding: 0 14px; border: 1px solid ${line}; border-radius: ${radius}px; background: transparent; color: ${muted}; font-size: 12px`)}>
        Ver de nuevo
      </button>
      <span style={css(`font-size: 11px; color: ${brand}`)}>Tarjeta NFC · ReaperSys</span>
    </div>
  );
}

/** Contenedor de la página: llena la pantalla y crece si el contenido es más largo. */
export const pagina = (style: string): CSSProperties => css(`position: relative; min-height: var(--alto); display: flex; flex-direction: column; box-sizing: border-box; ${style}`);

/** Retraso escalonado de la entrada de una lista: 1.85 s, 1.93 s, 2.01 s… */
export const paso = (start: number, step: number, index: number): string => `${Math.round((start + step * index) * 100) / 100}s`;
