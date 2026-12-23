/*
 * Contenido editable de una tarjeta NFC que dibuja el sitio (los 16 diseños de este módulo).
 * Mismas claves y límites que el backend (modules/digital/nfc-card.dto.ts).
 */

export type CardSlug =
  | "ejecutivo-negro-y-oro"
  | "barberia"
  | "cafeteria"
  | "boutique"
  | "creativo-holografico"
  | "consultorio-medico"
  | PymeSlug;

export type PymeSlug =
  | "taqueria"
  | "abarrotes"
  | "polleria"
  | "carniceria"
  | "panaderia"
  | "tortilleria"
  | "fruteria"
  | "ferreteria"
  | "papeleria"
  | "taller-mecanico";

/** Filtros del catálogo. */
export type CardCategory = "profesionales" | "pymes";

/** Rango de atención «HH:mm». Si `cierra` ≤ `abre`, termina al día siguiente (taquería: 18:00 a 2:00). */
export interface TimeRange {
  abre: string;
  cierra: string;
}

/** Horario por día, de lunes (0) a domingo (6). Un día sin rangos está cerrado. */
export type WeekSchedule = TimeRange[][];

export const LINK_TYPES = [
  "llamar", "whatsapp", "ubicacion", "correo", "instagram", "facebook", "tiktok", "linkedin", "sitio", "domicilio", "factura", "grua", "horario", "menu", "citas", "enlace",
] as const;
export type LinkType = (typeof LINK_TYPES)[number];

/** Botón redondo de acceso rápido. Sin `destino` usa los datos de contacto (teléfono, correo, dirección…). */
export interface QuickLink {
  tipo: LinkType;
  etiqueta: string;
  destino: string;
}

export type SectionKind = "lista" | "cuadricula" | "etiquetas";

export interface SectionItem {
  nombre: string;
  /** Precio (lista) o detalle (cuadrícula). Las etiquetas no lo usan. */
  detalle: string;
}

export interface CardContent {
  nombreNegocio: string;
  eslogan: string;
  nombrePersona: string;
  cargo: string;
  /** Texto bajo el nombre en la página; vacío = cargo. */
  descripcion: string;
  /** Monograma (Ejecutivo y Creativo); vacío = iniciales de la persona. */
  siglas: string;
  telefono: string;
  whatsapp: string;
  correo: string;
  sitioWeb: string;
  direccion: string;
  /** Dirección como se imprime en la tarjeta; vacío = dirección. */
  direccionCorta: string;
  /** Texto antes de la dirección en la página («Showroom con cita»). */
  notaDireccion: string;
  mapsUrl: string;
  instagram: string;
  /** Última línea del reverso («Pedidos por WhatsApp»); vacío = Instagram. */
  leyendaReverso: string;
  /** Texto bajo el símbolo NFC del reverso. */
  textoChip: string;
  horario: WeekSchedule;
  /** Se agrega al aviso de abierto («Grúa 24 h»). */
  notaHorario: string;
  accesos: QuickLink[];
  ctaTexto: string;
  /** Vacío = WhatsApp con `ctaMensaje`. */
  ctaUrl: string;
  ctaMensaje: string;
  seccionTitulo: string;
  seccionTipo: SectionKind;
  seccionItems: SectionItem[];
  /** Nota bajo las etiquetas. */
  seccionNota: string;
  /** Creativo: etiquetas bajo el nombre. */
  etiquetas: string[];
  /** Boutique: título de la galería y su enlace «Ver todo» (vacío = sitio web). */
  galeriaTitulo: string;
  galeriaUrl: string;
  /** Consultorio. */
  cedulaProfesional: string;
  telefonoUrgencias: string;
}

/** Espacios de foto: el retrato y las tres de la galería. */
export const PHOTO_SLOTS = ["foto", "look1", "look2", "look3"] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];
export type CardPhotos = Partial<Record<PhotoSlot, string>>;

/** Lo que recibe cada diseño para pintar su página. */
export interface PageProps {
  content: CardContent;
  photos: CardPhotos;
  /** Aviso de abierto/cerrado ya calculado. */
  status: { open: boolean; text: string };
  /** Vista de ejemplo: los espacios vacíos muestran su rótulo («Foto»). */
  sample: boolean;
  onSave: () => void;
  onReset: () => void;
  onHours: () => void;
}

export interface FaceProps {
  content: CardContent;
}

/** Un diseño: las cuatro piezas del archivo aprobado y los colores de su contexto. */
export interface CardDesign {
  /** Fondo del lienzo del archivo; se usa alrededor de la página en pantallas anchas. */
  canvas: string;
  labelInk: string;
  materialInk: string;
  font: string;
  pageBg: string;
  pageInk: string;
  Front: (props: FaceProps) => React.ReactNode;
  Back: (props: FaceProps) => React.ReactNode;
  Cover: (props: FaceProps & { onOpen: () => void }) => React.ReactNode;
  Page: (props: PageProps) => React.ReactNode;
  /** Capas de la animación de entrada (decorativas). */
  Entrance: () => React.ReactNode;
  toast: { bg: string; ink: string; check: string; border?: string };
}
