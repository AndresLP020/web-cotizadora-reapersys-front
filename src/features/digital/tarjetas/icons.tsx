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
