import { ALL, items, link, MON_FRI, MON_SAT } from "./registry-helpers";
import { PREMIUM_DEFINITIONS } from "./registry-premium";
import { week } from "./schedule";
import type { CardCategory, CardContent, CardLevel, CardSlug, PhotoSlot, PymeSlug, SectionKind } from "./types";
import type { TextKey } from "./validate";

/*
 * Tarjetas NFC que dibuja el propio sitio, por slug del diseño en el catálogo. Los diseños que no están aquí (Ejecutivo,
 * Minimal, Color de marca, Creativo y los que se agreguen en el panel) siguen funcionando como siempre.
 *
 * Aquí va lo que el catálogo y el editor necesitan de cada diseño: su filtro, qué campos usa y los datos de ejemplo
 * (los del archivo aprobado). Los componentes se cargan aparte (views.tsx) para no pesar en el catálogo.
 */

/** Campos que solo usan algunos diseños; el resto (nombre, teléfono, botón principal…) los usan todos. */
export type OptionalField =
  | "siglas" | "descripcion" | "direccionCorta" | "notaDireccion" | "leyendaReverso" | "notaHorario" | "etiquetas" | "galeria" | "cedulaProfesional" | "telefonoUrgencias" | "seccionNota"
  /* Premium */
  | "nombreTarjeta" | "cargoTarjeta" | "subtituloPortada" | "seccionAviso" | "enlace" | "incluye" | "propiedades" | "presentacion" | "duracion" | "galeriaUrl";

export interface CardDesignInfo {
  slug: CardSlug;
  name: string;
  nivel: CardLevel;
  category: CardCategory;
  /** Versión estándar del mismo giro (Premium 26 a 35): en el catálogo se anuncian juntas. */
  estandar?: PymeSlug;
  /** Material sugerido (materialSugerido) de la tarjeta física (sale en el editor y en el lienzo). */
  material: string;
  /** Archivo aprobado (scripts/tarjetas-nfc/referencias). */
  reference: string;
  /** Tipos de sección que admite; null = el diseño no lleva sección editable (Boutique lleva galería). */
  sections: SectionKind[] | null;
  usesSchedule: boolean;
  optional: OptionalField[];
  photos: { slot: PhotoSlot; label: string }[];
  /** Fotos de los elementos de la sección (Florería y Joyería): hay tantos elementos como espacios. */
  itemPhotos?: PhotoSlot[];
  /** El diseño no lleva la fila de accesos rápidos. */
  noLinks?: boolean;
  /** Rótulos del editor que cambian en este diseño. */
  labels?: Partial<Record<TextKey, string>>;
  /** Qué es el segundo dato de cada elemento, si no es «Precio» o «Detalle». */
  detailLabel?: string;
  defaults: CardContent;
  /** Aviso de horario tal como está escrito en el archivo (solo para compararlo con la referencia). */
  referenceStatus: string | null;
}

export const CATEGORY_LABELS: Record<CardCategory, string> = {
  profesionales: "Profesionales",
  pymes: "Negocios / PyMEs",
  corporativo: "Corporativo",
  eventos: "Eventos y servicios",
  exclusivos: "Exclusivos",
};

const SPECS = "85.6 × 54 mm";

const EMPTY: CardContent = {
  nombreNegocio: "",
  eslogan: "",
  nombrePersona: "",
  cargo: "",
  descripcion: "",
  siglas: "",
  telefono: "",
  whatsapp: "",
  correo: "",
  sitioWeb: "",
  direccion: "",
  direccionCorta: "",
  notaDireccion: "",
  mapsUrl: "",
  instagram: "",
  leyendaReverso: "",
  textoChip: "Acerca tu celular",
  horario: week([]),
  notaHorario: "",
  accesos: [],
  ctaTexto: "",
  ctaUrl: "",
  ctaMensaje: "Hola, quiero hacer un pedido",
  seccionTitulo: "",
  seccionTipo: "lista",
  seccionItems: [],
  seccionNota: "",
  etiquetas: [],
  galeriaTitulo: "",
  galeriaUrl: "",
  cedulaProfesional: "",
  telefonoUrgencias: "",
  nombreTarjeta: "",
  cargoTarjeta: "",
  subtituloPortada: "",
  seccionAviso: "",
  enlaceTexto: "",
  enlaceUrl: "",
  incluye: [],
  propiedades: [],
};

export type CardDefinition = Omit<CardDesignInfo, "defaults"> & { defaults: Partial<CardContent> };
type Definition = Omit<CardDefinition, "nivel">;

const pyme = (d: Omit<Definition, "category" | "sections" | "usesSchedule" | "optional" | "photos">): Definition => ({
  category: "pymes",
  sections: ["lista", "cuadricula", "etiquetas"],
  usesSchedule: true,
  optional: ["leyendaReverso", "notaHorario", "seccionNota"],
  photos: [],
  ...d,
});

const DEFINITIONS: Definition[] = [
  {
    slug: "ejecutivo-negro-y-oro",
    name: "Ejecutivo negro y oro",
    category: "profesionales",
    material: `PVC negro mate con hot-stamping dorado · ${SPECS} · chip NFC`,
    reference: "profesionales/01-ejecutivo-negro-y-oro.html",
    sections: ["lista"],
    usesSchedule: true,
    optional: ["siglas"],
    photos: [],
    referenceStatus: null,
    defaults: {
      nombreNegocio: "Ruiz & Asociados",
      nombrePersona: "Alejandro Ruiz",
      cargo: "Abogado corporativo · Socio",
      siglas: "AR",
      telefono: "55 1234 5678",
      correo: "alejandro@ruizasociados.mx",
      sitioWeb: "ruizasociados.mx",
      direccion: "Av. Paseo de la Reforma 250, piso 14, CDMX",
      horario: week(MON_FRI, ["09:00", "18:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("correo", "Correo"), link("ubicacion", "Ubicación")],
      ctaMensaje: "Hola, quiero agendar una consulta",
      seccionTitulo: "Áreas de práctica",
      seccionItems: items("Derecho corporativo", "Fiscal y patrimonial", "Contratos e inversión"),
    },
  },
  {
    slug: "barberia",
    name: "Barbería",
    category: "profesionales",
    material: `PVC azul marino con tinta blanca y franja de barbería · ${SPECS} · chip NFC`,
    reference: "profesionales/02-barberia.html",
    sections: ["lista"],
    usesSchedule: true,
    optional: ["descripcion", "direccionCorta"],
    photos: [{ slot: "foto", label: "Tu foto" }],
    referenceStatus: null,
    defaults: {
      nombreNegocio: "El Filo",
      eslogan: "Barber shop · Est. 2019",
      nombrePersona: "Toño Herrera",
      cargo: "Barbero master",
      descripcion: "Barbero master · 8 años",
      telefono: "81 2345 6789",
      direccion: "Calle Morelos 112, Centro, Monterrey",
      direccionCorta: "Calle Morelos 112, Centro",
      instagram: "@elfilo.barber",
      textoChip: "Agenda aquí",
      horario: week([1, 2, 3, 4, 5, 6], ["10:00", "20:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("instagram", "Instagram"), link("ubicacion", "Llegar")],
      ctaTexto: "Agendar cita",
      ctaMensaje: "Hola, quiero agendar una cita",
      seccionTitulo: "Servicios",
      seccionItems: items(["Corte clásico", "$180"], ["Barba con toalla caliente", "$150"], ["Corte + barba", "$300"], ["Diseño y degradado", "$220"]),
    },
  },
  {
    slug: "cafeteria",
    name: "Cafetería",
    category: "profesionales",
    material: `Papel algodón 600 g con chip NFC laminado · ${SPECS}`,
    reference: "profesionales/03-cafeteria.html",
    sections: ["cuadricula"],
    usesSchedule: true,
    optional: ["direccionCorta", "notaHorario"],
    photos: [],
    referenceStatus: "Abierto ahora · cierra a las 21:00",
    defaults: {
      nombreNegocio: "Café Tierra",
      eslogan: "Tostado local · Oaxaca",
      nombrePersona: "Mariana López",
      cargo: "Fundadora y barista",
      telefono: "951 123 4567",
      correo: "hola@cafetierra.mx",
      direccion: "Macedonio Alcalá 400, Centro, Oaxaca",
      direccionCorta: "Macedonio Alcalá 400, Oaxaca",
      instagram: "@cafetierra",
      textoChip: "Ver menú",
      horario: week(ALL, ["08:00", "21:00"]),
      accesos: [link("whatsapp", "Pedir"), link("ubicacion", "Llegar"), link("instagram", "Instagram"), link("llamar", "Llamar")],
      ctaTexto: "Ver el menú",
      ctaUrl: "https://cafetierra.mx/menu",
      seccionTitulo: "Favoritos de la casa",
      seccionTipo: "cuadricula",
      seccionItems: items(["Latte de lavanda", "$75"], ["Concha rellena", "$45"], ["Cold brew", "$68"]),
    },
  },
  {
    slug: "boutique",
    name: "Boutique",
    category: "profesionales",
    material: `Cartulina rosa con foil dorado y canto pintado · ${SPECS} · chip NFC`,
    reference: "profesionales/04-boutique.html",
    sections: null,
    usesSchedule: false,
    optional: ["descripcion", "notaDireccion", "galeria"],
    photos: [
      { slot: "foto", label: "Tu foto" },
      { slot: "look1", label: "Look 1" },
      { slot: "look2", label: "Look 2" },
      { slot: "look3", label: "Look 3" },
    ],
    referenceStatus: null,
    defaults: {
      nombreNegocio: "Lúa",
      eslogan: "Atelier",
      nombrePersona: "Valeria Montes",
      cargo: "Diseñadora y fundadora",
      descripcion: "Diseñadora · vestidos a la medida",
      telefono: "33 1234 5678",
      correo: "citas@atelierlua.mx",
      sitioWeb: "atelierlua.mx",
      direccion: "Av. Chapultepec 180, Guadalajara",
      notaDireccion: "Showroom con cita",
      instagram: "@atelier.lua",
      textoChip: "Ver colección",
      accesos: [link("whatsapp", "WhatsApp"), link("instagram", "Instagram"), link("ubicacion", "Showroom"), link("correo", "Correo")],
      ctaTexto: "Agendar prueba de vestido",
      ctaUrl: "https://atelierlua.mx/citas",
      ctaMensaje: "Hola, quiero agendar una prueba de vestido",
      galeriaTitulo: "Colección Primavera",
    },
  },
  {
    slug: "creativo-holografico",
    name: "Creativo holográfico",
    category: "profesionales",
    material: `PVC negro y frente con foil holográfico · ${SPECS} · chip NFC`,
    reference: "profesionales/05-creativo-holografico.html",
    sections: ["cuadricula"],
    usesSchedule: false,
    optional: ["siglas", "descripcion", "etiquetas"],
    photos: [{ slot: "foto", label: "Tu foto" }],
    referenceStatus: null,
    defaults: {
      nombreNegocio: "Diego Vega",
      eslogan: "diseño + código",
      nombrePersona: "Diego Vega",
      cargo: "Diseñador de producto & front-end",
      descripcion: "Diseño de producto & front-end",
      siglas: "DV",
      telefono: "55 9876 5432",
      correo: "hola@diegovega.design",
      sitioWeb: "diegovega.design",
      accesos: [link("correo", "Correo"), link("whatsapp", "WhatsApp"), link("sitio", "Portafolio"), link("linkedin", "LinkedIn", "diegovega")],
      ctaTexto: "Agendar llamada",
      ctaUrl: "https://cal.com",
      ctaMensaje: "Hola, quiero platicar de un proyecto",
      etiquetas: ["UX/UI", "React", "Branding", "Disponible en enero"],
      seccionTitulo: "Proyectos recientes",
      seccionTipo: "cuadricula",
      seccionItems: items(["Fintech app", "UX/UI"], ["Café Tierra", "Branding"], ["Tienda Nube", "E-commerce"], ["Loop", "Motion"]),
    },
  },
  {
    slug: "consultorio-medico",
    name: "Consultorio médico",
    category: "profesionales",
    material: `PVC blanco antibacterial, reverso verde azulado · ${SPECS} · chip NFC`,
    reference: "profesionales/06-consultorio-medico.html",
    sections: ["etiquetas"],
    usesSchedule: true,
    optional: ["direccionCorta", "cedulaProfesional", "telefonoUrgencias"],
    photos: [{ slot: "foto", label: "Tu foto" }],
    referenceStatus: "Consulta hoy de 9:00 a 14:00 y de 16:00 a 19:00",
    defaults: {
      nombreNegocio: "Consultorio Dra. Fernanda Cruz",
      eslogan: "Pediatría",
      nombrePersona: "Dra. Fernanda Cruz",
      cargo: "Pediatra",
      telefono: "55 4321 8765",
      telefonoUrgencias: "55 4321 8765",
      correo: "consulta@drafernandacruz.mx",
      direccion: "Hospital Ángeles, consultorio 512",
      textoChip: "Agenda aquí",
      horario: week(MON_FRI, ["09:00", "14:00"], ["16:00", "19:00"]),
      accesos: [link("whatsapp", "WhatsApp"), link("ubicacion", "Ubicación"), link("correo", "Correo"), link("llamar", "Llamar")],
      ctaTexto: "Agendar cita",
      ctaMensaje: "Hola, quiero agendar una cita",
      seccionTitulo: "Servicios",
      seccionTipo: "etiquetas",
      seccionItems: items("Niño sano", "Vacunación", "Recién nacidos", "Consulta general"),
    },
  },
  pyme({
    slug: "taqueria",
    name: "Taquería",
    material: `PVC con impresión a color, acabado mate · ${SPECS} · chip NFC`,
    reference: "pymes/07-taqueria.html",
    referenceStatus: "Abierto hoy hasta las 2:00 a. m.",
    defaults: {
      nombreNegocio: "Tacos El Güero",
      eslogan: "Al pastor desde 1998",
      nombrePersona: "Don Ramiro",
      cargo: "Taquero",
      telefono: "33 1111 2222",
      direccion: "Av. Juárez 45, Guadalajara",
      instagram: "@tacoselguero",
      horario: week(ALL, ["18:00", "02:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("ubicacion", "Llegar"), link("instagram", "Instagram")],
      ctaTexto: "Pedir por WhatsApp",
      seccionTitulo: "El menú",
      seccionItems: items(["Taco al pastor", "$20"], ["Taco de suadero", "$22"], ["Gringa", "$55"], ["Orden de 5 + refresco", "$110"]),
    },
  }),
  pyme({
    slug: "abarrotes",
    name: "Abarrotes",
    material: `PVC brillante amarillo y azul · ${SPECS} · chip NFC`,
    reference: "pymes/08-abarrotes.html",
    referenceStatus: "Abierto · 7:00 a 22:00, todos los días",
    defaults: {
      nombreNegocio: "Abarrotes Lupita",
      eslogan: "Todo para tu casa",
      nombrePersona: "Lupita Sánchez",
      cargo: "Encargada",
      telefono: "55 2222 3333",
      direccion: "Calle Hidalgo 18, Iztapalapa",
      leyendaReverso: "Pedidos por WhatsApp",
      horario: week(ALL, ["07:00", "22:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("ubicacion", "Llegar"), link("horario", "Horario")],
      ctaTexto: "Hacer pedido por WhatsApp",
      seccionTitulo: "También tenemos",
      seccionTipo: "etiquetas",
      seccionItems: items("Recargas", "Pago de luz y agua", "Envíos de dinero", "Hielo", "Garrafones", "Pan de caja"),
      seccionNota: "Servicio a domicilio gratis en compras mayores a $200 dentro de la colonia.",
    },
  }),
  pyme({
    slug: "polleria",
    name: "Pollería",
    material: `PVC naranja con barniz brillante · ${SPECS} · chip NFC`,
    reference: "pymes/09-polleria.html",
    referenceStatus: "Pollo caliente de 11:00 a 18:00",
    defaults: {
      nombreNegocio: "Pollos Don Beto",
      eslogan: "Asados al carbón",
      nombrePersona: "Beto Ramírez",
      cargo: "Dueño",
      telefono: "81 3333 4444",
      direccion: "Av. Lincoln 900, Monterrey",
      instagram: "@pollosdonbeto",
      horario: week(ALL, ["11:00", "18:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("domicilio", "Domicilio"), link("ubicacion", "Llegar")],
      ctaTexto: "Apartar mi pollo",
      ctaMensaje: "Hola, quiero apartar un pollo",
      seccionTitulo: "Para llevar",
      seccionItems: items(["Pollo entero + tortillas", "$190"], ["Medio pollo", "$105"], ["Combo familiar (2 pollos)", "$360"], ["Orden de papas", "$45"]),
    },
  }),
  pyme({
    slug: "carniceria",
    name: "Carnicería",
    material: `PVC negro mate con tinta roja y blanca · ${SPECS} · chip NFC`,
    reference: "pymes/10-carniceria.html",
    referenceStatus: "Abierto · 8:00 a 19:00, de lunes a sábado",
    defaults: {
      nombreNegocio: "Carnes Hernández",
      eslogan: "Cortes finos y para asar",
      nombrePersona: "Julio Hernández",
      cargo: "Carnicero",
      telefono: "664 444 5555",
      direccion: "Mercado Hidalgo, local 12, Tijuana",
      instagram: "@carneshernandez",
      horario: week(MON_SAT, ["08:00", "19:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("domicilio", "Domicilio"), link("ubicacion", "Llegar")],
      ctaTexto: "Apartar pedido",
      ctaMensaje: "Hola, quiero apartar un pedido",
      seccionTitulo: "Precios por kilo",
      seccionItems: items(["Arrachera marinada", "$380"], ["Bistec de res", "$220"], ["Molida especial", "$180"], ["Costilla para asar", "$240"]),
    },
  }),
  pyme({
    slug: "panaderia",
    name: "Panadería",
    material: `Cartulina rosa con relieve · ${SPECS} · chip NFC`,
    reference: "pymes/11-panaderia.html",
    referenceStatus: "Pan caliente a las 7:00 y a las 18:00",
    defaults: {
      nombreNegocio: "La Espiga",
      eslogan: "Pan dulce recién horneado",
      nombrePersona: "Doña Carmen",
      cargo: "Panadera",
      telefono: "222 555 6666",
      direccion: "5 de Mayo 210, Puebla",
      instagram: "@panaderialaespiga",
      horario: week(ALL, ["07:00", "21:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("ubicacion", "Llegar"), link("instagram", "Instagram")],
      ctaTexto: "Encargar pan",
      ctaMensaje: "Hola, quiero encargar pan",
      seccionTitulo: "Hornadas de hoy",
      seccionTipo: "cuadricula",
      seccionItems: items(["Conchas", "$12 · 7:00 y 18:00"], ["Cuernitos", "$14 · 7:00"], ["Orejas", "$13 · 9:00"], ["Bolillo", "$3 · 7:00 y 18:00"]),
    },
  }),
  pyme({
    slug: "tortilleria",
    name: "Tortillería",
    material: `PVC amarillo maíz con tinta verde · ${SPECS} · chip NFC`,
    reference: "pymes/12-tortilleria.html",
    referenceStatus: "Abierto · 6:30 a 15:00",
    defaults: {
      nombreNegocio: "Tortillería La Güera",
      eslogan: "Nixtamal del día",
      nombrePersona: "Rosa Martínez",
      cargo: "Encargada",
      telefono: "449 666 7777",
      direccion: "Av. Madero 77, Aguascalientes",
      leyendaReverso: "Reparto a domicilio",
      horario: week(ALL, ["06:30", "15:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("ubicacion", "Llegar"), link("horario", "Horario")],
      ctaTexto: "Pedir a domicilio",
      ctaMensaje: "Hola, quiero un pedido a domicilio",
      seccionTitulo: "Precios",
      seccionItems: items(["Tortilla de maíz (kg)", "$24"], ["Masa (kg)", "$18"], ["Totopos (bolsa)", "$30"], ["Tortilla de harina (paquete)", "$35"]),
    },
  }),
  pyme({
    slug: "fruteria",
    name: "Frutería",
    material: `PVC blanco con impresión a color · ${SPECS} · chip NFC`,
    reference: "pymes/13-fruteria.html",
    referenceStatus: "Abierto · 7:00 a 17:00",
    defaults: {
      nombreNegocio: "Frutas La Huerta",
      eslogan: "Fruta y verdura fresca",
      nombrePersona: "Memo Torres",
      cargo: "Dueño",
      telefono: "999 777 8888",
      direccion: "Mercado Lucas de Gálvez, Mérida",
      instagram: "@frutaslahuerta",
      leyendaReverso: "Pedidos por WhatsApp",
      horario: week(ALL, ["07:00", "17:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("ubicacion", "Llegar"), link("instagram", "Instagram")],
      ctaTexto: "Arma tu pedido",
      seccionTitulo: "Ofertas de hoy",
      seccionTipo: "cuadricula",
      seccionItems: items(["Mango ataulfo", "$29 el kilo"], ["Aguacate Hass", "$55 el kilo"], ["Sandía entera", "$45 la pieza"], ["Canasta de jugo", "$120 · 5 kg"]),
    },
  }),
  pyme({
    slug: "ferreteria",
    name: "Ferretería",
    material: `PVC gris oxford con tinta amarilla · ${SPECS} · chip NFC`,
    reference: "pymes/14-ferreteria.html",
    referenceStatus: "Abierto · 8:00 a 19:00 · sáb. hasta 15:00",
    defaults: {
      nombreNegocio: "Ferretería El Tornillo",
      eslogan: "Material y herramienta",
      nombrePersona: "Ing. Pedro Salas",
      cargo: "Gerente",
      telefono: "477 888 9999",
      correo: "factura@eltornillo.mx",
      direccion: "Blvd. López Mateos 300, León",
      leyendaReverso: "Facturamos",
      horario: [...week(MON_FRI, ["08:00", "19:00"]).slice(0, 5), [{ abre: "08:00", cierra: "15:00" }], []],
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("factura", "Factura"), link("ubicacion", "Llegar")],
      ctaTexto: "Cotizar por WhatsApp",
      ctaMensaje: "Hola, quiero cotizar este material:",
      seccionTitulo: "Departamentos",
      seccionTipo: "etiquetas",
      seccionItems: items("Plomería", "Eléctrico", "Pintura", "Herramienta", "Tornillería", "Jardín"),
      seccionNota: "Manda tu lista por WhatsApp y te cotizamos en minutos. Entregamos en obra y emitimos factura.",
    },
  }),
  pyme({
    slug: "papeleria",
    name: "Papelería",
    material: `Cartulina blanca con renglones azules · ${SPECS} · chip NFC`,
    reference: "pymes/15-papeleria.html",
    referenceStatus: "Abierto · 8:00 a 20:00",
    defaults: {
      nombreNegocio: "Papelería El Lápiz",
      eslogan: "Copias, impresiones y más",
      nombrePersona: "Sofía Ramos",
      cargo: "Encargada",
      telefono: "442 999 0000",
      correo: "impresiones@ellapiz.mx",
      direccion: "Av. Universidad 55, Querétaro",
      leyendaReverso: "Manda tu archivo por WhatsApp",
      horario: week(MON_SAT, ["08:00", "20:00"]),
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("correo", "Correo"), link("ubicacion", "Llegar")],
      ctaTexto: "Mandar archivo",
      ctaMensaje: "Hola, quiero imprimir este archivo:",
      seccionTitulo: "Servicios",
      seccionTipo: "cuadricula",
      seccionItems: items(["Copias", "$1 blanco y negro"], ["Impresión a color", "$5 la hoja"], ["Engargolado", "desde $25"], ["Listas escolares", "te las surtimos"]),
    },
  }),
  pyme({
    slug: "taller-mecanico",
    name: "Taller mecánico",
    material: `PVC negro con tinta roja y plata · ${SPECS} · chip NFC`,
    reference: "pymes/16-taller-mecanico.html",
    referenceStatus: "Abierto · 9:00 a 19:00 · Grúa 24 h",
    defaults: {
      nombreNegocio: "Taller Turbo",
      eslogan: "Mecánica y diagnóstico",
      nombrePersona: "Luis Ortega",
      cargo: "Mecánico en jefe",
      telefono: "614 000 1111",
      direccion: "Av. Tecnológico 1200, Chihuahua",
      leyendaReverso: "Grúa 24 horas",
      horario: week(MON_SAT, ["09:00", "19:00"]),
      notaHorario: "Grúa 24 h",
      accesos: [link("llamar", "Llamar"), link("whatsapp", "WhatsApp"), link("grua", "Grúa"), link("ubicacion", "Llegar")],
      ctaTexto: "Agendar servicio",
      ctaMensaje: "Hola, quiero agendar un servicio",
      seccionTitulo: "Servicios",
      seccionItems: items(["Afinación mayor", "desde $1,800"], ["Frenos (balatas)", "desde $900"], ["Suspensión", "a cotizar"], ["Diagnóstico por computadora", "$450"]),
    },
  }),
];

export const CARD_DESIGNS: CardDesignInfo[] = [...DEFINITIONS.map((d): CardDefinition => ({ ...d, nivel: "estandar" })), ...PREMIUM_DEFINITIONS].map((d) => ({
  ...d,
  defaults: { ...EMPTY, ...d.defaults },
}));

const BY_SLUG = new Map<string, CardDesignInfo>(CARD_DESIGNS.map((d) => [d.slug, d]));

/** Diseño que dibuja el sitio, o null si es uno de los de siempre. */
export function getCardDesign(slug: string | null | undefined): CardDesignInfo | null {
  return slug ? (BY_SLUG.get(slug) ?? null) : null;
}

/** Para quién suele ser: los corporativos y profesionales son de una persona; el resto, de un negocio. */
export const defaultAudience = (design: CardDesignInfo): "person" | "business" => (design.category === "profesionales" || design.category === "corporativo" ? "person" : "business");

/** Versión Premium de un giro estándar, o null si no la tiene. */
export function premiumOf(slug: string): CardDesignInfo | null {
  return CARD_DESIGNS.find((d) => d.estandar === slug) ?? null;
}

/** Contenido completo a partir de lo guardado: las claves que falten quedan vacías. */
export function completeContent(saved: Partial<CardContent> | null | undefined): CardContent {
  return { ...EMPTY, ...(saved ?? {}) };
}

export const thumbnailPath = (slug: CardSlug): string => `/tarjetas-nfc/miniaturas/${slug}.webp`;
export const demoPath = (slug: CardSlug): string => `/tarjetas-nfc/demo/${slug}`;
