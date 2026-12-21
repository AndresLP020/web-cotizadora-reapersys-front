/** Contenido editable de una invitación animada (lo que cada plantilla acomoda a su manera). */
export interface InvitationContent {
  /** Título principal del evento («cumple 30», «Noche\nde Oro»…). `\n` fuerza un salto de línea. */
  eventoTitulo: string;
  /** Persona o anfitrión («Ana», «La familia Montenegro»). */
  festejado: string;
  /** Frase de entrada («Estás invitado a celebrar»). */
  subtitulo: string;
  /** Fecha del evento, AAAA-MM-DD. */
  fecha: string;
  /** Hora de inicio, HH:mm (24 h). */
  hora: string;
  /** Hora de término opcional, HH:mm. */
  horaFin: string;
  lugar: string;
  direccion: string;
  dressCode: string;
  /** Detalle adicional («¡Habrá pastel, piñata y brincolín!», mesa de regalos…). */
  notaExtra: string;
  /** Color de acento editable de la plantilla (#RRGGBB). */
  colorAcento: string;
  textoBoton: string;
}

export interface TemplateProps {
  content: InvitationContent;
  /** Acción del botón principal (abrir el formulario de confirmación). Sin ella el botón no hace nada. */
  onConfirm?: () => void;
}

export type TemplateId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
