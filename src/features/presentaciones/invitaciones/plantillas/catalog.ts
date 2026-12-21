import type { ComponentType } from "react";
import { Moderno } from "./01-moderno";
import { FormalGala } from "./02-formal-gala";
import { Infantil } from "./03-infantil";
import { Terror } from "./04-terror";
import { NeonRetro } from "./05-neon-retro-80s";
import { FiestaMexicana } from "./06-fiesta-mexicana";
import { BotanicoBabyShower } from "./07-botanico-baby-shower";
import { MinimalEditorial } from "./08-minimal-editorial";
import type { InvitationContent, TemplateId, TemplateProps } from "./types";

export interface InvitationTemplate {
  id: TemplateId;
  /** Segmento de URL (/invitaciones/crear/[slug]). */
  slug: string;
  name: string;
  style: string;
  fonts: string;
  /** Ocasión para la que está pensada (etiqueta del catálogo). */
  occasion: string;
  description: string;
  /** Nombre del color editable («acento», «dorado»…). */
  colorLabel: string;
  /** Colores sugeridos; el primero es el del diseño. */
  colors: [string, string, string, string];
  /** Datos que este diseño no muestra (el editor no los pide). */
  hiddenFields: (keyof InvitationContent)[];
  /** Nombre de cada dato en este diseño (si difiere del genérico). */
  labels: Partial<Record<keyof InvitationContent, string>>;
  Component: ComponentType<TemplateProps>;
  /** Textos del diseño aprobado (ejemplo y valores iniciales del editor). */
  sample: InvitationContent;
}

const base = { horaFin: "", dressCode: "", notaExtra: "", festejado: "" };

export const INVITATION_TEMPLATES: InvitationTemplate[] = [
  {
    id: 1,
    slug: "moderno",
    occasion: "Cumpleaños",
    description: "Geométrico y atrevido: tu nombre en letras gigantes, figuras en movimiento y una cinta con los datos de la fiesta.",
    name: "Moderno",
    style: "Moderno geométrico",
    fonts: "Space Grotesk",
    colorLabel: "Acento",
    colors: ["#2B3BFF", "#7C3AED", "#0F8A5F", "#111111"],
    hiddenFields: ["notaExtra"],
    labels: { festejado: "Nombre (primera línea del título)", eventoTitulo: "Resto del título (una palabra por línea)" },
    Component: Moderno,
    sample: {
      ...base,
      eventoTitulo: "cumple 30",
      festejado: "Ana",
      subtitulo: "Estás invitado a celebrar",
      fecha: "2026-01-24",
      hora: "20:00",
      lugar: "Terraza Roma Norte",
      direccion: "Roma Norte, Ciudad de México",
      dressCode: "Smart casual",
      colorAcento: "#2B3BFF",
      textoBoton: "Confirmar asistencia",
    },
  },
  {
    id: 2,
    slug: "formal-gala",
    occasion: "Gala y aniversarios",
    description: "Negro y oro con destellos, marcos que se dibujan y título con brillo metálico. Para cenas de gala y bodas de oro.",
    name: "Formal de gala",
    style: "Formal negro y oro",
    fonts: "Cinzel + Cormorant Garamond",
    colorLabel: "Dorado",
    colors: ["#C9A45C", "#BFC3C9", "#C98A8A", "#8FB8A0"],
    hiddenFields: [],
    labels: { festejado: "Quién invita", subtitulo: "Frase de invitación", notaExtra: "Motivo de la celebración", dressCode: "Etiqueta" },
    Component: FormalGala,
    sample: {
      ...base,
      eventoTitulo: "Noche\nde Oro",
      festejado: "La familia Montenegro",
      subtitulo: "tiene el honor de invitarle\na la cena de gala",
      fecha: "2026-01-24",
      hora: "20:00",
      lugar: "Salón Versalles, Hotel Imperial",
      direccion: "Paseo de la Reforma, Ciudad de México",
      dressCode: "Etiqueta rigurosa",
      notaExtra: "en celebración de nuestras bodas de oro",
      colorAcento: "#C9A45C",
      textoBoton: "R.S.V.P.",
    },
  },
  {
    id: 3,
    slug: "infantil",
    occasion: "Infantil",
    description: "Globos, confeti y la edad dentro de un círculo con gorro de fiesta. Alegre y fácil de leer.",
    name: "Infantil",
    style: "Infantil con globos",
    fonts: "Fredoka + Nunito",
    colorLabel: "Cielo",
    colors: ["#7CC6FE", "#FFB3D1", "#9FE6B8", "#D3C2FF"],
    hiddenFields: ["dressCode"],
    labels: { festejado: "Nombre del festejado", eventoTitulo: "Edad (el número va en el círculo; p. ej. «cumple 5 años»)", notaExtra: "¿Qué habrá?" },
    Component: Infantil,
    sample: {
      ...base,
      eventoTitulo: "cumple 5 años",
      festejado: "Mateo",
      subtitulo: "¡Ven a mi fiesta!",
      fecha: "2026-01-25",
      hora: "16:00",
      horaFin: "19:00",
      lugar: "Salón Brincolín, Coyoacán",
      direccion: "Coyoacán, Ciudad de México",
      notaExtra: "¡Habrá pastel, piñata y brincolín!",
      colorAcento: "#7CC6FE",
      textoBoton: "¡Sí voy!",
    },
  },
  {
    id: 4,
    slug: "terror",
    occasion: "Halloween",
    description: "Casa embrujada, murciélagos, rayos y sangre que gotea. Para fiestas de disfraces solo para valientes.",
    name: "Terror",
    style: "Terror / Halloween",
    fonts: "Creepster + Special Elite",
    colorLabel: "Sangre",
    colors: ["#C21F1F", "#6FB43A", "#E07A1F", "#9B4DDB"],
    hiddenFields: ["festejado"],
    labels: { subtitulo: "Frase de entrada", notaExtra: "Descripción corta", dressCode: "Disfraz" },
    Component: Terror,
    sample: {
      ...base,
      eventoTitulo: "La Casa\nMaldita",
      subtitulo: "Si te atreves a entrar…",
      fecha: "2026-10-31",
      hora: "23:00",
      lugar: "Hacienda San Lázaro",
      direccion: "camino viejo s/n",
      dressCode: "Obligatorio",
      notaExtra: "Fiesta de Halloween · solo para valientes",
      colorAcento: "#C21F1F",
      textoBoton: "Acepto el reto",
    },
  },
  {
    id: 5,
    slug: "neon-retro",
    occasion: "Año Nuevo",
    description: "Sol synthwave, cuadrícula de neón y letras que parpadean. Una noche totalmente ochentera.",
    name: "Neón retro 80s",
    style: "Neón synthwave",
    fonts: "Monoton + Rajdhani",
    colorLabel: "Neón",
    colors: ["#00F0FF", "#39FF14", "#FF2E97", "#FFE45C"],
    hiddenFields: ["festejado"],
    labels: { subtitulo: "Tipo de fiesta", notaExtra: "Lema (p. ej. TOTALLY 80s)", dressCode: "Look" },
    Component: NeonRetro,
    sample: {
      ...base,
      eventoTitulo: "Retro\nNight",
      subtitulo: "Fiesta de Año Nuevo",
      fecha: "2026-12-31",
      hora: "21:00",
      lugar: "Club Arcadia",
      direccion: "Av. Insurgentes 1980",
      dressCode: "Neón",
      notaExtra: "TOTALLY 80s",
      colorAcento: "#00F0FF",
      textoBoton: "Confirmar",
    },
  },
  {
    id: 6,
    slug: "fiesta-mexicana",
    occasion: "Fiestas patrias",
    description: "Papel picado, cempasúchil y confeti de colores. Ideal para el 15 de septiembre o cualquier fiesta mexicana.",
    name: "Fiesta mexicana",
    style: "Papel picado",
    fonts: "Abril Fatface + Bitter",
    colorLabel: "Acento",
    colors: ["#C8245A", "#1E7F57", "#7B34B8", "#C2410C"],
    hiddenFields: ["festejado"],
    labels: { subtitulo: "Frase de entrada", notaExtra: "¿Qué habrá? (comida, música…)", dressCode: "Cómo venir vestido" },
    Component: FiestaMexicana,
    sample: {
      ...base,
      eventoTitulo: "Noche\nMexicana",
      subtitulo: "¡Viva la fiesta!",
      fecha: "2026-09-15",
      hora: "20:00",
      lugar: "Casa López",
      direccion: "Col. Del Valle",
      dressCode: "Ven vestido de tricolor o con algo típico",
      notaExtra: "Pozole, mariachi, antojitos\ny mucho tequila",
      colorAcento: "#C8245A",
      textoBoton: "¡Ahí estaré!",
    },
  },
  {
    id: 7,
    slug: "botanico-baby-shower",
    occasion: "Baby shower",
    description: "Ramas que se mecen, pétalos, una mariposa y «Oh, baby!» escrito a mano. Suave y elegante.",
    name: "Botánico baby shower",
    style: "Botánico suave",
    fonts: "Pinyon Script + Lora",
    colorLabel: "Hoja",
    colors: ["#5E7458", "#A05F6E", "#4F6F8F", "#8A6A3E"],
    hiddenFields: ["dressCode"],
    labels: { festejado: "Nombre de la mamá", notaExtra: "Mesa de regalos u otro detalle" },
    Component: BotanicoBabyShower,
    sample: {
      ...base,
      eventoTitulo: "Oh, baby!",
      festejado: "Sofía Ramírez",
      subtitulo: "Acompáñanos a celebrar",
      fecha: "2026-02-07",
      hora: "12:00",
      lugar: "Jardín Las Magnolias",
      direccion: "San Ángel, CDMX",
      notaExtra: "Mesa de regalos: [TIENDA] · [N.º DE EVENTO]",
      colorAcento: "#5E7458",
      textoBoton: "Confirmar",
    },
  },
  {
    id: 8,
    slug: "minimal-editorial",
    occasion: "Inauguración",
    description: "Editorial y minimalista: tipografía serif grande, sello giratorio y una forma roja orgánica.",
    name: "Minimal editorial",
    style: "Minimal editorial",
    fonts: "Instrument Serif + Inter",
    colorLabel: "Acento",
    colors: ["#E4002B", "#111111", "#2B3BFF", "#0A7C5A"],
    hiddenFields: ["dressCode"],
    labels: { festejado: "Negocio o anfitrión", subtitulo: "Tipo de evento (p. ej. Inauguración)", notaExtra: "Texto de invitación" },
    Component: MinimalEditorial,
    sample: {
      ...base,
      eventoTitulo: "Abrimos\npuertas",
      festejado: "Estudio Lumbre",
      subtitulo: "Inauguración",
      fecha: "2026-02-12",
      hora: "19:30",
      lugar: "Colima 214",
      direccion: "Roma Norte, Ciudad de México",
      notaExtra: "Te invitamos a la apertura de nuestro nuevo espacio. Una noche de diseño, vino y buena conversación.",
      colorAcento: "#E4002B",
      textoBoton: "Reservar lugar",
    },
  },
];

export function getTemplate(idOrSlug: number | string): InvitationTemplate | undefined {
  return INVITATION_TEMPLATES.find((t) => t.id === idOrSlug || t.slug === idOrSlug);
}
