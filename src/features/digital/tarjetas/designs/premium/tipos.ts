import type { IconName } from "../../icons";
import type { CardDesign } from "../../types";

/** Lo que sale del archivo aprobado sin escribirse a mano: todo menos la página. */
export type PremiumPieces = Omit<CardDesign, "Page">;

/** Valores de la página de un negocio (PaginaPremiumNegocio). Para otro giro basta con otro tema y sus piezas. */
export interface PremiumTheme {
  bg: string;
  ink: string;
  muted: string;
  line: string;
  photoBg: string;
  photoInk: string;
  /** Rótulo del espacio de la foto en el ejemplo. */
  photoLabel: string;
  /** Color del degradado sobre la foto. */
  shade: string;
  displayFont: string;
  titleInk: string;
  /** Tamaño del nombre, letras de la palabra más larga y letras en total que caben a ese tamaño. */
  title: number[];
  /** Interlineado, peso, cursiva y espaciado del nombre. */
  titleStyle: string;
  titleUpper: boolean;
  subtitleInk: string;
  /** Botones redondos («50%») o rectos. */
  linkRadius: string;
  /** Esquinas del botón principal, guardar y «Ver de nuevo». */
  radius: number;
  ctaBg: string;
  ctaInk: string;
  ctaIcon: string;
  price: string;
  tagLine: string;
  tagRadius: number;
}
export type ThemeIcon = Extract<IconName, "whatsapp" | "domicilio" | "documento" | "calendario">;
