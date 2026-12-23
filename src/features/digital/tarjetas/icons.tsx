import type { ReactNode } from "react";
import { Svg } from "./css";
import type { LinkType } from "./types";

/* Íconos de los archivos aprobados (viewBox 24×24, solo trazo). */

const PATHS = {
  llamar: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  whatsapp: <path d="M4 20l1.5-4A8 8 0 1 1 9 19z" />,
  ubicacion: (
    <>
      <path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  correo: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r=".8" />
    </>
  ),
  domicilio: (
    <>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  horario: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  factura: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  documento: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
    </>
  ),
  calendario: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  alerta: (
    <>
      <path d="M12 3l9 16H3z" />
      <path d="M12 10v4M12 17v.5" />
    </>
  ),
  menu: (
    <>
      <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
      <path d="M9 9h6M9 13h6" />
    </>
  ),
  sitio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  enlace: (
    <>
      <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1" />
      <path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
    </>
  ),
  /* Solo en los Premium */
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10v7M8 7v.5M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" />
    </>
  ),
  escudo: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  red: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.2 11l7.6-3.8M8.2 13l7.6 3.8" />
    </>
  ),
  edificio: (
    <>
      <path d="M4 21V5l8-2v18M12 9h8v12" />
      <path d="M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2" />
    </>
  ),
  regalo: (
    <>
      <rect x="3" y="9" width="18" height="12" rx="1" />
      <path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z" />
    </>
  ),
  gema: (
    <>
      <path d="M6 3h12l4 6-10 12L2 9z" />
      <path d="M2 9h20M9 3l3 6 3-6M12 21L9 9M12 21l3-12" />
    </>
  ),
  cama: (
    <>
      <path d="M3 18V8M3 14h18v4M21 18v-4a3 3 0 0 0-3-3H10v3" />
      <circle cx="6.5" cy="11" r="1.5" />
    </>
  ),
  bano: (
    <>
      <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" />
      <path d="M6 12V6a2 2 0 0 1 4 0" />
    </>
  ),
  superficie: (
    <>
      <path d="M4 4h16v16H4z" />
      <path d="M4 9h5V4M20 15h-5v5" />
    </>
  ),
  anterior: <path d="M15 5l-7 7 7 7" />,
  siguiente: <path d="M9 5l7 7-7 7" />,
  palomita: <path d="M5 12l4 4 10-10" />,
  guardar: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M3 20a6 6 0 0 1 12 0M19 8v6M16 11h6" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export const LINK_ICONS: Record<LinkType, IconName> = {
  llamar: "llamar",
  whatsapp: "whatsapp",
  ubicacion: "ubicacion",
  correo: "correo",
  instagram: "instagram",
  facebook: "enlace",
  tiktok: "enlace",
  linkedin: "enlace",
  sitio: "sitio",
  domicilio: "domicilio",
  factura: "factura",
  grua: "alerta",
  horario: "horario",
  menu: "menu",
  citas: "calendario",
  enlace: "enlace",
  compartir: "red",
};

export function Icon({ name, stroke, size = 20, width = 1.7, cap = true }: { name: IconName; stroke: string; size?: number; width?: number; cap?: boolean }) {
  return (
    <Svg w={size} h={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap={cap ? "round" : undefined} strokeLinejoin="round">
      {PATHS[name]}
    </Svg>
  );
}

/** Símbolo NFC del reverso. */
export function NfcMark({ color, size = 40, width = 2.4 }: { color: string; size?: number; width?: number }) {
  return (
    <Svg w={size} h={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round">
      <path d="M14 12a12 12 0 0 1 0 16" />
      <path d="M20 8a18 18 0 0 1 0 24" />
      <path d="M26 4a24 24 0 0 1 0 32" />
      <circle cx="9" cy="20" r="2.5" fill={color} stroke="none" />
    </Svg>
  );
}
