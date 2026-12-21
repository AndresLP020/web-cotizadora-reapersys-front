/** Tipo de evento de una invitación de gala (pestaña de la galería y prefijo de la plantilla). */
export type GalaCategory = "boda" | "xv" | "bautizo" | "presentacion" | "cumpleanos";

/** Un bloque de evento: ceremonia, misa, recepción, cena… */
export interface GalaEvent {
  etiqueta: string;
  /** HH:mm (opcional). */
  hora: string;
  lugar: string;
  /** Dirección o ciudad para «Cómo llegar» (solo algunos diseños la muestran). */
  direccion: string;
}

/** Contenido editable de una invitación de gala. */
export interface GalaContent {
  tipoEvento: GalaCategory;
  /** Frase antes de los nombres («Junto con nuestras familias», «Mis XV años»). */
  frasePrevia: string;
  /** «Valeria & Andrés», «Isabella». En las bodas, «&» o «y» separa a la pareja. */
  nombres: string;
  subtitulo: string;
  /** AAAA-MM-DD */
  fecha: string;
  /** HH:mm: inicio del evento (cuenta regresiva y calendario). */
  hora: string;
  /** 1 o 2 bloques. */
  eventos: GalaEvent[];
  padrinos: string;
  vestimenta: string;
  versiculo: string;
  /** Número grande decorativo («XV», «50», «3»). */
  numeroDestacado: string;
  /** Monograma o sello («V&A», «M·D», «R»). Vacío: se calcula de los nombres. */
  iniciales: string;
  colorAcento: string;
  mostrarCuentaRegresiva: boolean;
  textoBoton: string;
}

export interface GalaTemplateProps {
  content: GalaContent;
  /** Acción del botón principal (abrir la confirmación). Sin ella el botón es solo imagen. */
  onConfirm?: () => void;
}
