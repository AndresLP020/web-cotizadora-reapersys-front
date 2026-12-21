/* Generado por gala_bind.py: datos de ejemplo (los textos de los diseños) y campos que usa cada plantilla. */
import type { GalaContent } from "./types";

export interface GalaTemplateMeta {
  /** Campos opcionales que muestra el diseño. */
  fields: ("frasePrevia" | "subtitulo" | "padrinos" | "vestimenta" | "versiculo" | "numeroDestacado" | "iniciales" | "cuentaRegresiva")[];
  /** Cuántos bloques de evento caben (1 o 2). */
  maxEventos: 1 | 2;
  /** El diseño muestra el nombre de cada evento («Ceremonia»). */
  eventoEtiqueta: boolean;
  /** El diseño muestra la dirección del evento. */
  eventoDireccion: boolean;
  /** El número grande es el día del evento. */
  diaGrande: boolean;
  /** El número destacado también se muestra en romanos. */
  romano: boolean;
  /** Qué va en el sello o monograma. */
  sello: "" | "iniciales" | "numero";
}

export const GALA_SAMPLES: Record<string, GalaContent> = {
  "boda-clasica-cuenta-regresiva": {
    "tipoEvento": "boda",
    "frasePrevia": "Junto con nuestras familias",
    "nombres": "Valeria & Andrés",
    "subtitulo": "tenemos el honor de invitarle a celebrar nuestro matrimonio",
    "fecha": "2027-05-15",
    "hora": "17:00",
    "eventos": [
      {
        "etiqueta": "Ceremonia",
        "hora": "17:00",
        "lugar": "Parroquia San Juan Bautista, Coyoacán",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "19:30",
        "lugar": "Hacienda Los Morales, Polanco",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta rigurosa",
    "versiculo": "«El amor es paciente, es bondadoso» · 1 Corintios 13:4",
    "numeroDestacado": "",
    "iniciales": "V&A",
    "colorAcento": "#9C7630",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "boda-sobre-que-se-abre": {
    "tipoEvento": "boda",
    "frasePrevia": "Nos casamos",
    "nombres": "Mariana & Diego",
    "subtitulo": "y queremos compartir este día contigo",
    "fecha": "2027-06-12",
    "hora": "18:00",
    "eventos": [
      {
        "etiqueta": "Ceremonia",
        "hora": "18:00",
        "lugar": "Jardín Las Magnolias, San Ángel",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "20:00",
        "lugar": "Salón Los Arcos",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Vestimenta formal",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "M·D",
    "colorAcento": "#7A2E3A",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "boda-esmeralda-y-oro": {
    "tipoEvento": "boda",
    "frasePrevia": "Celebra con nosotros",
    "nombres": "Sofía & Emilio",
    "subtitulo": "Nuestra boda",
    "fecha": "2027-11-20",
    "hora": "18:00",
    "eventos": [
      {
        "etiqueta": "Ceremonia",
        "hora": "18:00",
        "lugar": "Capilla del Rosario, Puebla",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "20:00",
        "lugar": "Hacienda San Francisco",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta · Paleta esmeralda",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#D9B970",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "boda-arco-floral-azul": {
    "tipoEvento": "boda",
    "frasePrevia": "Con la bendición de Dios",
    "nombres": "Fernanda & Luis",
    "subtitulo": "unimos nuestras vidas en matrimonio",
    "fecha": "2027-09-03",
    "hora": "17:30",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "17:30",
        "lugar": "Catedral de Querétaro",
        "direccion": ""
      },
      {
        "etiqueta": "Fiesta",
        "hora": "20:00",
        "lugar": "Quinta Los Laureles",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Vestimenta formal",
    "versiculo": "«Lo que Dios ha unido, que no lo separe el hombre» · Marcos 10:9",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#3E5677",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar"
  },
  "boda-editorial-velas": {
    "tipoEvento": "boda",
    "frasePrevia": "La boda de",
    "nombres": "Daniela y Pablo",
    "subtitulo": "Una noche de gala, a la luz de las velas",
    "fecha": "2027-05-15",
    "hora": "19:00",
    "eventos": [
      {
        "etiqueta": "Ceremonia",
        "hora": "19:00",
        "lugar": "Parroquia del Carmen",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "20:30",
        "lugar": "Casa de los Azulejos",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Black tie",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#D8C3A0",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "xv-princesa-rosa-tiara": {
    "tipoEvento": "xv",
    "frasePrevia": "Mis XV años",
    "nombres": "Isabella",
    "subtitulo": "Con la bendición de Dios y el amor de mis padres",
    "fecha": "2027-09-18",
    "hora": "18:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "18:00",
        "lugar": "Parroquia Santa Teresita",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "20:30",
        "lugar": "Salón Gran Princess",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "",
    "versiculo": "",
    "numeroDestacado": "XV",
    "iniciales": "",
    "colorAcento": "#B85C6C",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "xv-noche-estrellada": {
    "tipoEvento": "xv",
    "frasePrevia": "Una noche bajo las estrellas",
    "nombres": "Camila",
    "subtitulo": "te invita a celebrar sus XV años",
    "fecha": "2027-10-09",
    "hora": "19:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "19:00",
        "lugar": "Templo de San Francisco",
        "direccion": ""
      },
      {
        "etiqueta": "Baile",
        "hora": "21:00",
        "lugar": "Salón Cristal, Monterrey",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Gala · Tonos azul y plata",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#C9D1DE",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "xv-arco-lavanda-mariposas": {
    "tipoEvento": "xv",
    "frasePrevia": "Mis XV años",
    "nombres": "Valentina",
    "subtitulo": "Un sueño que se hace realidad",
    "fecha": "2027-11-21",
    "hora": "17:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "17:00",
        "lugar": "Parroquia de Guadalupe",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "19:30",
        "lugar": "Jardín Lavanda, Cuernavaca",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Vestimenta formal",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#7E66A8",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar"
  },
  "xv-editorial-vino-y-oro": {
    "tipoEvento": "xv",
    "frasePrevia": "Celebra conmigo",
    "nombres": "Ximena",
    "subtitulo": "mis quince primaveras",
    "fecha": "2027-12-04",
    "hora": "18:30",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "18:30",
        "lugar": "Parroquia San Agustín",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "20:30",
        "lugar": "Salón Versalles",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta",
    "versiculo": "",
    "numeroDestacado": "XV",
    "iniciales": "",
    "colorAcento": "#E2BF7A",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "xv-sobre-oro-rosa": {
    "tipoEvento": "xv",
    "frasePrevia": "Mis XV años",
    "nombres": "Renata",
    "subtitulo": "Te espero para celebrar juntos",
    "fecha": "2028-01-15",
    "hora": "18:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "18:00",
        "lugar": "Parroquia de San Miguel",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "20:00",
        "lugar": "Hacienda Santa Clara",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "R",
    "colorAcento": "#B0705F",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "bautizo-paloma-y-luz": {
    "tipoEvento": "bautizo",
    "frasePrevia": "Mi Bautizo",
    "nombres": "Santiago",
    "subtitulo": "Con mucha alegría te invito a acompañarme a recibir el sacramento del Bautismo",
    "fecha": "2027-03-14",
    "hora": "12:00",
    "eventos": [
      {
        "etiqueta": "Ceremonia",
        "hora": "12:00",
        "lugar": "Parroquia de San José",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "14:00",
        "lugar": "Jardín Los Olivos",
        "direccion": ""
      }
    ],
    "padrinos": "Laura Méndez y Jorge Ruiz",
    "vestimenta": "",
    "versiculo": "«Dejen que los niños vengan a mí» · Mateo 19:14",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#4F7DA8",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "bautizo-arco-de-olivo": {
    "tipoEvento": "bautizo",
    "frasePrevia": "Mi Bautizo",
    "nombres": "María José",
    "subtitulo": "Mis papás y padrinos te invitan a celebrar este día",
    "fecha": "2027-04-24",
    "hora": "11:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "11:00",
        "lugar": "Capilla de la Santa Cruz",
        "direccion": ""
      },
      {
        "etiqueta": "Comida",
        "hora": "13:30",
        "lugar": "Casa Lomas",
        "direccion": ""
      }
    ],
    "padrinos": "Andrea y Carlos",
    "vestimenta": "",
    "versiculo": "«Yo te bautizo en el nombre del Padre, del Hijo y del Espíritu Santo»",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#5A6B3C",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar"
  },
  "bautizo-clasico-rosa-y-oro": {
    "tipoEvento": "bautizo",
    "frasePrevia": "Con amor te invitamos al Bautizo de",
    "nombres": "Ana Sofía",
    "subtitulo": "Que Dios bendiga su camino",
    "fecha": "2027-06-06",
    "hora": "13:00",
    "eventos": [
      {
        "etiqueta": "Ceremonia",
        "hora": "13:00",
        "lugar": "Parroquia del Espíritu Santo",
        "direccion": ""
      },
      {
        "etiqueta": "Celebración",
        "hora": "15:00",
        "lugar": "Salón Jardín Real",
        "direccion": ""
      }
    ],
    "padrinos": "Mariana López y Rodrigo Díaz",
    "vestimenta": "",
    "versiculo": "«Antes de formarte en el vientre, ya te conocía» · Jeremías 1:5",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#B06E78",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "bautizo-editorial-azul-marino": {
    "tipoEvento": "bautizo",
    "frasePrevia": "Celebremos el Bautizo de",
    "nombres": "Mateo",
    "subtitulo": "Hijo de Elena y Ricardo",
    "fecha": "2027-09-19",
    "hora": "12:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "12:00",
        "lugar": "Parroquia de la Asunción",
        "direccion": ""
      },
      {
        "etiqueta": "Recepción",
        "hora": "14:00",
        "lugar": "Terraza Del Valle",
        "direccion": ""
      }
    ],
    "padrinos": "Sofía Torres y Javier Gómez",
    "vestimenta": "",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#14213D",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "bautizo-sobre-con-lacre-de-olivo": {
    "tipoEvento": "bautizo",
    "frasePrevia": "Mi Bautizo",
    "nombres": "Lucía",
    "subtitulo": "Acompáñame en este día tan especial",
    "fecha": "2027-05-08",
    "hora": "12:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "12:00",
        "lugar": "Parroquia San Ángel",
        "direccion": ""
      },
      {
        "etiqueta": "Comida",
        "hora": "14:00",
        "lugar": "Casa Jardín",
        "direccion": ""
      }
    ],
    "padrinos": "Fer y Toño",
    "vestimenta": "",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "L",
    "colorAcento": "#5A6B3C",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "presentacion-arco-con-alas-de-angel": {
    "tipoEvento": "presentacion",
    "frasePrevia": "Mi Presentación",
    "nombres": "Regina",
    "subtitulo": "Cumplo 3 años y quiero dar gracias a Dios contigo",
    "fecha": "2027-07-10",
    "hora": "12:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "12:00",
        "lugar": "Parroquia Sagrado Corazón",
        "direccion": ""
      },
      {
        "etiqueta": "Fiesta",
        "hora": "14:00",
        "lugar": "Jardín Las Flores",
        "direccion": ""
      }
    ],
    "padrinos": "Gaby y Manuel",
    "vestimenta": "",
    "versiculo": "«Los hijos son un regalo del Señor» · Salmo 127:3",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#B8754A",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar"
  },
  "presentacion-luz-y-rosas-lavanda": {
    "tipoEvento": "presentacion",
    "frasePrevia": "Mi Presentación al templo",
    "nombres": "Sebastián",
    "subtitulo": "A mis 3 años quiero dar gracias a Dios",
    "fecha": "2027-08-22",
    "hora": "13:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "13:00",
        "lugar": "Parroquia de San Pedro",
        "direccion": ""
      },
      {
        "etiqueta": "Comida",
        "hora": "15:00",
        "lugar": "Casa Jardín, Tlalpan",
        "direccion": ""
      }
    ],
    "padrinos": "Laura y Fernando",
    "vestimenta": "",
    "versiculo": "«Este niño crecía en gracia ante Dios» · Lucas 2:40",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#7A5BB0",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "presentacion-clasico-menta-y-oro": {
    "tipoEvento": "presentacion",
    "frasePrevia": "Con gratitud a Dios",
    "nombres": "Romina",
    "subtitulo": "celebra sus 3 años y su Presentación",
    "fecha": "2027-10-16",
    "hora": "11:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "11:00",
        "lugar": "Templo de la Merced",
        "direccion": ""
      },
      {
        "etiqueta": "Celebración",
        "hora": "13:30",
        "lugar": "Salón Menta",
        "direccion": ""
      }
    ],
    "padrinos": "Diana y Luis",
    "vestimenta": "",
    "versiculo": "«Te alabo porque me hiciste de manera maravillosa» · Salmo 139:14",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#2F7560",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "presentacion-sobre-rosa-y-oro": {
    "tipoEvento": "presentacion",
    "frasePrevia": "Mi Presentación",
    "nombres": "Isabel",
    "subtitulo": "Mis 3 añitos, de la mano de Dios",
    "fecha": "2027-12-05",
    "hora": "12:00",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "12:00",
        "lugar": "Parroquia de Fátima",
        "direccion": ""
      },
      {
        "etiqueta": "Comida",
        "hora": "14:00",
        "lugar": "Jardín Los Rosales",
        "direccion": ""
      }
    ],
    "padrinos": "Ana y Beto",
    "vestimenta": "",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "I",
    "colorAcento": "#B06E78",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "presentacion-editorial-terracota": {
    "tipoEvento": "presentacion",
    "frasePrevia": "Mi Presentación",
    "nombres": "Leonardo",
    "subtitulo": "Tres años de bendiciones",
    "fecha": "2027-11-13",
    "hora": "12:30",
    "eventos": [
      {
        "etiqueta": "Misa",
        "hora": "12:30",
        "lugar": "Parroquia de Santa Rosa",
        "direccion": ""
      },
      {
        "etiqueta": "Fiesta",
        "hora": "14:30",
        "lugar": "Hacienda El Encino",
        "direccion": ""
      }
    ],
    "padrinos": "Paola y Andrés",
    "vestimenta": "",
    "versiculo": "",
    "numeroDestacado": "3",
    "iniciales": "",
    "colorAcento": "#A8552F",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "cumpleanos-art-deco-negro-y-oro": {
    "tipoEvento": "cumpleanos",
    "frasePrevia": "Una noche de gala",
    "nombres": "Roberto",
    "subtitulo": "celebra 50 años de vida",
    "fecha": "2027-06-26",
    "hora": "21:00",
    "eventos": [
      {
        "etiqueta": "",
        "hora": "21:00",
        "lugar": "Club de Industriales, Polanco",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Black tie",
    "versiculo": "",
    "numeroDestacado": "50",
    "iniciales": "",
    "colorAcento": "#D4AF5A",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "cumpleanos-brindis-azul-y-oro": {
    "tipoEvento": "cumpleanos",
    "frasePrevia": "Brindemos juntos",
    "nombres": "Patricia",
    "subtitulo": "celebra sus 60 años",
    "fecha": "2027-10-15",
    "hora": "20:00",
    "eventos": [
      {
        "etiqueta": "Cena",
        "hora": "20:00",
        "lugar": "Restaurante Les Moustaches",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Cóctel · Toque dorado",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#E2C37A",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  },
  "cumpleanos-globos-dorados": {
    "tipoEvento": "cumpleanos",
    "frasePrevia": "Estás invitado a mi fiesta",
    "nombres": "Alejandra",
    "subtitulo": "Cuarenta y fabulosa",
    "fecha": "2027-03-20",
    "hora": "20:30",
    "eventos": [
      {
        "etiqueta": "Cena y baile",
        "hora": "20:30",
        "lugar": "Salón Terraza Real",
        "direccion": "Guadalajara"
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta · Toque dorado",
    "versiculo": "Tu presencia es mi mejor regalo",
    "numeroDestacado": "40",
    "iniciales": "",
    "colorAcento": "#E8C77E",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar"
  },
  "cumpleanos-arco-esmeralda-pastel": {
    "tipoEvento": "cumpleanos",
    "frasePrevia": "Gala de cumpleaños",
    "nombres": "Andrea",
    "subtitulo": "celebra sus 30 años",
    "fecha": "2027-12-11",
    "hora": "20:00",
    "eventos": [
      {
        "etiqueta": "Cena",
        "hora": "20:00",
        "lugar": "Hotel Casa Grande",
        "direccion": ""
      },
      {
        "etiqueta": "Fiesta",
        "hora": "22:00",
        "lugar": "Terraza Esmeralda",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta",
    "versiculo": "",
    "numeroDestacado": "",
    "iniciales": "",
    "colorAcento": "#1E6B52",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar"
  },
  "cumpleanos-sobre-negro-y-plata": {
    "tipoEvento": "cumpleanos",
    "frasePrevia": "Celebremos los 70 de",
    "nombres": "Gustavo",
    "subtitulo": "una vida llena de historias",
    "fecha": "2027-10-02",
    "hora": "20:00",
    "eventos": [
      {
        "etiqueta": "Cena",
        "hora": "20:00",
        "lugar": "Club Campestre",
        "direccion": ""
      },
      {
        "etiqueta": "Música en vivo y baile",
        "hora": "",
        "lugar": "",
        "direccion": ""
      }
    ],
    "padrinos": "",
    "vestimenta": "Etiqueta",
    "versiculo": "",
    "numeroDestacado": "70",
    "iniciales": "",
    "colorAcento": "#D5DAE3",
    "mostrarCuentaRegresiva": true,
    "textoBoton": "Confirmar asistencia"
  }
};

export const GALA_META: Record<string, GalaTemplateMeta> = {
  "boda-clasica-cuenta-regresiva": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "iniciales",
      "subtitulo",
      "versiculo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": "iniciales"
  },
  "boda-sobre-que-se-abre": {
    "fields": [
      "frasePrevia",
      "iniciales",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": "iniciales"
  },
  "boda-esmeralda-y-oro": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "boda-arco-floral-azul": {
    "fields": [
      "frasePrevia",
      "subtitulo",
      "versiculo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "boda-editorial-velas": {
    "fields": [
      "frasePrevia",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": true,
    "romano": false,
    "sello": ""
  },
  "xv-princesa-rosa-tiara": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "numeroDestacado",
      "subtitulo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "xv-noche-estrellada": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "xv-arco-lavanda-mariposas": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "xv-editorial-vino-y-oro": {
    "fields": [
      "frasePrevia",
      "numeroDestacado",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "xv-sobre-oro-rosa": {
    "fields": [
      "frasePrevia",
      "iniciales",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": "iniciales"
  },
  "bautizo-paloma-y-luz": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo",
      "versiculo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "bautizo-arco-de-olivo": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo",
      "versiculo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "bautizo-clasico-rosa-y-oro": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo",
      "versiculo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "bautizo-editorial-azul-marino": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "bautizo-sobre-con-lacre-de-olivo": {
    "fields": [
      "frasePrevia",
      "iniciales",
      "padrinos",
      "subtitulo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": "iniciales"
  },
  "presentacion-arco-con-alas-de-angel": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo",
      "versiculo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "presentacion-luz-y-rosas-lavanda": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo",
      "versiculo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "presentacion-clasico-menta-y-oro": {
    "fields": [
      "frasePrevia",
      "padrinos",
      "subtitulo",
      "versiculo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "presentacion-sobre-rosa-y-oro": {
    "fields": [
      "frasePrevia",
      "iniciales",
      "padrinos",
      "subtitulo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": "iniciales"
  },
  "presentacion-editorial-terracota": {
    "fields": [
      "frasePrevia",
      "numeroDestacado",
      "padrinos",
      "subtitulo"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "cumpleanos-art-deco-negro-y-oro": {
    "fields": [
      "frasePrevia",
      "numeroDestacado",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 1,
    "eventoEtiqueta": false,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "cumpleanos-brindis-azul-y-oro": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 1,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "cumpleanos-globos-dorados": {
    "fields": [
      "frasePrevia",
      "numeroDestacado",
      "subtitulo",
      "versiculo",
      "vestimenta"
    ],
    "maxEventos": 1,
    "eventoEtiqueta": true,
    "eventoDireccion": true,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "cumpleanos-arco-esmeralda-pastel": {
    "fields": [
      "cuentaRegresiva",
      "frasePrevia",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": false,
    "sello": ""
  },
  "cumpleanos-sobre-negro-y-plata": {
    "fields": [
      "frasePrevia",
      "numeroDestacado",
      "subtitulo",
      "vestimenta"
    ],
    "maxEventos": 2,
    "eventoEtiqueta": true,
    "eventoDireccion": false,
    "diaGrande": false,
    "romano": true,
    "sello": "numero"
  }
};
