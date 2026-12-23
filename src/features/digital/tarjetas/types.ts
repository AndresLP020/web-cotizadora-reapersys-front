/*
 * Contenido editable de una tarjeta NFC que dibuja el sitio (los 16 diseños estándar y los 19 Premium).
 * Mismas claves y límites que el backend (modules/digital/nfc-card.content.ts).
 */

export type CardSlug =
  | "ejecutivo-negro-y-oro"
  | "barberia"
  | "cafeteria"
  | "boutique"
  | "creativo-holografico"
  | "consultorio-medico"
  | PymeSlug
  | PremiumSlug;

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

/** Los 19 diseños Premium: nueve con composición propia y la versión Premium de cada giro de negocio. */
export type PremiumSlug =
  | "corporativo-circuito"
  | "corporativo-titanio"
  | "corporativo-red-de-datos"
  | "floreria"
  | "decoracion-de-eventos"
  | "servicio-de-meseros"
  | "inmobiliaria-de-lujo"
  | "spa-y-bienestar"
  | "joyeria"
  | PremiumBusinessSlug;
export type PremiumBusinessSlug = `${PymeSlug}-premium`;

/** Filtros del catálogo. */
export type CardCategory = "profesionales" | "pymes" | "corporativo" | "eventos" | "exclusivos";
/** Los Premium llevan insignia, filtro y precio propios. */
export type CardLevel = "estandar" | "premium";

/** Rango de atención «HH:mm». Si `cierra` ≤ `abre`, termina al día siguiente (taquería: 18:00 a 2:00). */
export interface TimeRange {
  abre: string;
  cierra: string;
}

/** Horario por día, de lunes (0) a domingo (6). Un día sin rangos está cerrado. */
export type WeekSchedule = TimeRange[][];

export const LINK_TYPES = [
  "llamar", "whatsapp", "ubicacion", "correo", "instagram", "facebook", "tiktok", "linkedin", "sitio", "domicilio", "factura", "grua", "horario", "menu", "citas", "enlace", "compartir",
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
  /** Duración del ritual (Spa). */
  nota?: string;
  /** Foto del elemento (colecciones de Florería y Joyería): viaja con él al reordenar. */
  foto?: PhotoSlot;
}

/** Propiedad del carrusel de la inmobiliaria. */
export interface Property {
  nombre: string;
  zona: string;
  precio: string;
  recamaras: string;
  banos: string;
  metros: string;
  /** «En venta», «Nuevo»… */
  etiqueta: string;
  foto: PhotoSlot;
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
  /* Solo los usan los Premium. */
  /** Nombre y texto bajo él en el reverso; vacíos = nombre de la persona y cargo. */
  nombreTarjeta: string;
  cargoTarjeta: string;
  /** Línea bajo la marca en la página; vacío = eslogan. */
  subtituloPortada: string;
  /** Texto a la derecha del título de la sección («Precio por kilo», «Perfil verificado»…). */
  seccionAviso: string;
  /** Segundo enlace («Ver todas las propiedades», «Regala una experiencia»…). */
  enlaceTexto: string;
  enlaceUrl: string;
  /** Meseros: lo que incluye el servicio. */
  incluye: string[];
  /** Inmobiliaria: propiedades del carrusel. */
  propiedades: Property[];
}

/** Espacios de archivo: retrato, galería, portada, propiedades y la presentación en PDF. */
export const PROPERTY_SLOTS = ["propiedad1", "propiedad2", "propiedad3", "propiedad4", "propiedad5", "propiedad6", "propiedad7", "propiedad8"] as const;
export const PHOTO_SLOTS = ["foto", "look1", "look2", "look3", "look4", "portada", ...PROPERTY_SLOTS, "presentacion"] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];
export type CardPhotos = Partial<Record<PhotoSlot, string>>;

export interface PageStatus {
  open: boolean;
  text: string;
  /** El texto es la línea completa del archivo aprobado (solo en la comparación con la referencia). */
  literal?: boolean;
}

/** Lo que recibe cada diseño para pintar su página. */
export interface PageProps {
  content: CardContent;
  photos: CardPhotos;
  /** Aviso de abierto/cerrado ya calculado. */
  status: PageStatus;
  /** Vista de ejemplo: los espacios vacíos muestran su rótulo («Foto»). */
  sample: boolean;
  onSave: () => void;
  onReset: () => void;
  onHours: () => void;
}

export interface FaceProps {
  content: CardContent;
}

/** Un diseño: las piezas del archivo aprobado y los colores de su contexto. */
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
  Entrance: (props: FaceProps) => React.ReactNode;
  toast: { bg: string; ink: string; check: string; border?: string };
}
