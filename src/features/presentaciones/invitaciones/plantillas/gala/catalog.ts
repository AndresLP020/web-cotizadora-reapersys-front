import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { GALA_META, GALA_SAMPLES, type GalaTemplateMeta } from "./samples";
import type { GalaCategory, GalaContent, GalaTemplateProps } from "./types";
import "./gala.css";

/** Tipos de evento de las invitaciones de gala (pestañas de la galería). */
export const GALA_CATEGORIES: readonly { id: GalaCategory; label: string }[] = [
  { id: "boda", label: "Bodas" },
  { id: "xv", label: "XV años" },
  { id: "bautizo", label: "Bautizos" },
  { id: "presentacion", label: "Presentaciones" },
  { id: "cumpleanos", label: "Cumpleaños de gala" },
];

export type { GalaCategory };

/** Las 5 composiciones base sobre las que se construyen los 25 diseños. */
export type GalaComposition = "clasica" | "arco" | "ilustracion" | "editorial" | "sobre";

export const GALA_COMPOSITION_LABELS: Record<GalaComposition, string> = {
  clasica: "Clásica centrada",
  arco: "Arco",
  ilustracion: "Ilustración protagonista",
  editorial: "Editorial",
  sobre: "Sobre que se abre",
};

export interface GalaTemplate {
  slug: string;
  category: GalaCategory;
  name: string;
  composition: GalaComposition;
  /** Color de acento del diseño (--acc). */
  accent: string;
  /** El diseño trae cuenta regresiva en vivo. */
  countdown: boolean;
  /** Se carga por separado (cada diseño trae su propia decoración). */
  Component: ComponentType<GalaTemplateProps>;
  /** Textos del diseño original (ejemplo de la galería y punto de partida del editor). */
  sample: GalaContent;
  /** Campos que muestra el diseño. */
  meta: GalaTemplateMeta;
}

/**
 * Las 25 invitaciones de gala, idénticas a los archivos de referencia (disenos/, del paquete del diseñador).
 * Los componentes se generaron a partir del HTML aprobado; sus textos son editables (ver samples.ts).
 */
export const GALA_TEMPLATES: GalaTemplate[] = [
  {
    slug: "boda-clasica-cuenta-regresiva",
    category: "boda",
    name: "Clásica con cuenta regresiva",
    composition: "clasica",
    accent: "#9C7630",
    countdown: true,
    Component: dynamic(() => import("./1-1-clasica-cuenta-regresiva"), { loading: () => null }),
    sample: GALA_SAMPLES["boda-clasica-cuenta-regresiva"]!,
    meta: GALA_META["boda-clasica-cuenta-regresiva"]!,
  },
  {
    slug: "boda-sobre-que-se-abre",
    category: "boda",
    name: "Sobre que se abre",
    composition: "sobre",
    accent: "#7A2E3A",
    countdown: false,
    Component: dynamic(() => import("./1-2-sobre-que-se-abre"), { loading: () => null }),
    sample: GALA_SAMPLES["boda-sobre-que-se-abre"]!,
    meta: GALA_META["boda-sobre-que-se-abre"]!,
  },
  {
    slug: "boda-esmeralda-y-oro",
    category: "boda",
    name: "Esmeralda y oro",
    composition: "ilustracion",
    accent: "#D9B970",
    countdown: true,
    Component: dynamic(() => import("./1-3-esmeralda-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["boda-esmeralda-y-oro"]!,
    meta: GALA_META["boda-esmeralda-y-oro"]!,
  },
  {
    slug: "boda-arco-floral-azul",
    category: "boda",
    name: "Arco floral azul",
    composition: "arco",
    accent: "#3E5677",
    countdown: false,
    Component: dynamic(() => import("./1-4-arco-floral-azul"), { loading: () => null }),
    sample: GALA_SAMPLES["boda-arco-floral-azul"]!,
    meta: GALA_META["boda-arco-floral-azul"]!,
  },
  {
    slug: "boda-editorial-velas",
    category: "boda",
    name: "Editorial a la luz de las velas",
    composition: "editorial",
    accent: "#D8C3A0",
    countdown: false,
    Component: dynamic(() => import("./1-5-editorial-velas"), { loading: () => null }),
    sample: GALA_SAMPLES["boda-editorial-velas"]!,
    meta: GALA_META["boda-editorial-velas"]!,
  },
  {
    slug: "xv-princesa-rosa-tiara",
    category: "xv",
    name: "Princesa rosa con tiara",
    composition: "ilustracion",
    accent: "#B85C6C",
    countdown: true,
    Component: dynamic(() => import("./2-1-princesa-rosa-tiara"), { loading: () => null }),
    sample: GALA_SAMPLES["xv-princesa-rosa-tiara"]!,
    meta: GALA_META["xv-princesa-rosa-tiara"]!,
  },
  {
    slug: "xv-noche-estrellada",
    category: "xv",
    name: "Noche estrellada",
    composition: "clasica",
    accent: "#C9D1DE",
    countdown: true,
    Component: dynamic(() => import("./2-2-noche-estrellada"), { loading: () => null }),
    sample: GALA_SAMPLES["xv-noche-estrellada"]!,
    meta: GALA_META["xv-noche-estrellada"]!,
  },
  {
    slug: "xv-arco-lavanda-mariposas",
    category: "xv",
    name: "Arco lavanda con mariposas",
    composition: "arco",
    accent: "#7E66A8",
    countdown: true,
    Component: dynamic(() => import("./2-3-arco-lavanda-mariposas"), { loading: () => null }),
    sample: GALA_SAMPLES["xv-arco-lavanda-mariposas"]!,
    meta: GALA_META["xv-arco-lavanda-mariposas"]!,
  },
  {
    slug: "xv-editorial-vino-y-oro",
    category: "xv",
    name: "Editorial vino y oro",
    composition: "editorial",
    accent: "#E2BF7A",
    countdown: false,
    Component: dynamic(() => import("./2-4-editorial-vino-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["xv-editorial-vino-y-oro"]!,
    meta: GALA_META["xv-editorial-vino-y-oro"]!,
  },
  {
    slug: "xv-sobre-oro-rosa",
    category: "xv",
    name: "Sobre oro rosa",
    composition: "sobre",
    accent: "#B0705F",
    countdown: false,
    Component: dynamic(() => import("./2-5-sobre-oro-rosa"), { loading: () => null }),
    sample: GALA_SAMPLES["xv-sobre-oro-rosa"]!,
    meta: GALA_META["xv-sobre-oro-rosa"]!,
  },
  {
    slug: "bautizo-paloma-y-luz",
    category: "bautizo",
    name: "Paloma y luz",
    composition: "ilustracion",
    accent: "#4F7DA8",
    countdown: false,
    Component: dynamic(() => import("./3-1-paloma-y-luz"), { loading: () => null }),
    sample: GALA_SAMPLES["bautizo-paloma-y-luz"]!,
    meta: GALA_META["bautizo-paloma-y-luz"]!,
  },
  {
    slug: "bautizo-arco-de-olivo",
    category: "bautizo",
    name: "Arco de olivo",
    composition: "arco",
    accent: "#5A6B3C",
    countdown: false,
    Component: dynamic(() => import("./3-2-arco-de-olivo"), { loading: () => null }),
    sample: GALA_SAMPLES["bautizo-arco-de-olivo"]!,
    meta: GALA_META["bautizo-arco-de-olivo"]!,
  },
  {
    slug: "bautizo-clasico-rosa-y-oro",
    category: "bautizo",
    name: "Clásico rosa y oro",
    composition: "clasica",
    accent: "#B06E78",
    countdown: false,
    Component: dynamic(() => import("./3-3-clasico-rosa-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["bautizo-clasico-rosa-y-oro"]!,
    meta: GALA_META["bautizo-clasico-rosa-y-oro"]!,
  },
  {
    slug: "bautizo-editorial-azul-marino",
    category: "bautizo",
    name: "Editorial azul marino",
    composition: "editorial",
    accent: "#14213D",
    countdown: false,
    Component: dynamic(() => import("./3-4-editorial-azul-marino"), { loading: () => null }),
    sample: GALA_SAMPLES["bautizo-editorial-azul-marino"]!,
    meta: GALA_META["bautizo-editorial-azul-marino"]!,
  },
  {
    slug: "bautizo-sobre-con-lacre-de-olivo",
    category: "bautizo",
    name: "Sobre con lacre de olivo",
    composition: "sobre",
    accent: "#5A6B3C",
    countdown: false,
    Component: dynamic(() => import("./3-5-sobre-con-lacre-de-olivo"), { loading: () => null }),
    sample: GALA_SAMPLES["bautizo-sobre-con-lacre-de-olivo"]!,
    meta: GALA_META["bautizo-sobre-con-lacre-de-olivo"]!,
  },
  {
    slug: "presentacion-arco-con-alas-de-angel",
    category: "presentacion",
    name: "Arco con alas de ángel",
    composition: "arco",
    accent: "#B8754A",
    countdown: false,
    Component: dynamic(() => import("./4-1-arco-con-alas-de-angel"), { loading: () => null }),
    sample: GALA_SAMPLES["presentacion-arco-con-alas-de-angel"]!,
    meta: GALA_META["presentacion-arco-con-alas-de-angel"]!,
  },
  {
    slug: "presentacion-luz-y-rosas-lavanda",
    category: "presentacion",
    name: "Luz y rosas lavanda",
    composition: "ilustracion",
    accent: "#7A5BB0",
    countdown: false,
    Component: dynamic(() => import("./4-2-luz-y-rosas-lavanda"), { loading: () => null }),
    sample: GALA_SAMPLES["presentacion-luz-y-rosas-lavanda"]!,
    meta: GALA_META["presentacion-luz-y-rosas-lavanda"]!,
  },
  {
    slug: "presentacion-clasico-menta-y-oro",
    category: "presentacion",
    name: "Clásico menta y oro",
    composition: "clasica",
    accent: "#2F7560",
    countdown: false,
    Component: dynamic(() => import("./4-3-clasico-menta-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["presentacion-clasico-menta-y-oro"]!,
    meta: GALA_META["presentacion-clasico-menta-y-oro"]!,
  },
  {
    slug: "presentacion-sobre-rosa-y-oro",
    category: "presentacion",
    name: "Sobre rosa y oro",
    composition: "sobre",
    accent: "#B06E78",
    countdown: false,
    Component: dynamic(() => import("./4-4-sobre-rosa-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["presentacion-sobre-rosa-y-oro"]!,
    meta: GALA_META["presentacion-sobre-rosa-y-oro"]!,
  },
  {
    slug: "presentacion-editorial-terracota",
    category: "presentacion",
    name: "Editorial terracota",
    composition: "editorial",
    accent: "#A8552F",
    countdown: false,
    Component: dynamic(() => import("./4-5-editorial-terracota"), { loading: () => null }),
    sample: GALA_SAMPLES["presentacion-editorial-terracota"]!,
    meta: GALA_META["presentacion-editorial-terracota"]!,
  },
  {
    slug: "cumpleanos-art-deco-negro-y-oro",
    category: "cumpleanos",
    name: "Art déco negro y oro",
    composition: "editorial",
    accent: "#D4AF5A",
    countdown: false,
    Component: dynamic(() => import("./5-1-art-deco-negro-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["cumpleanos-art-deco-negro-y-oro"]!,
    meta: GALA_META["cumpleanos-art-deco-negro-y-oro"]!,
  },
  {
    slug: "cumpleanos-brindis-azul-y-oro",
    category: "cumpleanos",
    name: "Brindis azul y oro",
    composition: "ilustracion",
    accent: "#E2C37A",
    countdown: true,
    Component: dynamic(() => import("./5-2-brindis-azul-y-oro"), { loading: () => null }),
    sample: GALA_SAMPLES["cumpleanos-brindis-azul-y-oro"]!,
    meta: GALA_META["cumpleanos-brindis-azul-y-oro"]!,
  },
  {
    slug: "cumpleanos-globos-dorados",
    category: "cumpleanos",
    name: "Globos dorados",
    composition: "clasica",
    accent: "#E8C77E",
    countdown: false,
    Component: dynamic(() => import("./5-3-globos-dorados"), { loading: () => null }),
    sample: GALA_SAMPLES["cumpleanos-globos-dorados"]!,
    meta: GALA_META["cumpleanos-globos-dorados"]!,
  },
  {
    slug: "cumpleanos-arco-esmeralda-pastel",
    category: "cumpleanos",
    name: "Arco esmeralda pastel",
    composition: "arco",
    accent: "#1E6B52",
    countdown: true,
    Component: dynamic(() => import("./5-4-arco-esmeralda-pastel"), { loading: () => null }),
    sample: GALA_SAMPLES["cumpleanos-arco-esmeralda-pastel"]!,
    meta: GALA_META["cumpleanos-arco-esmeralda-pastel"]!,
  },
  {
    slug: "cumpleanos-sobre-negro-y-plata",
    category: "cumpleanos",
    name: "Sobre negro y plata",
    composition: "sobre",
    accent: "#D5DAE3",
    countdown: false,
    Component: dynamic(() => import("./5-5-sobre-negro-y-plata"), { loading: () => null }),
    sample: GALA_SAMPLES["cumpleanos-sobre-negro-y-plata"]!,
    meta: GALA_META["cumpleanos-sobre-negro-y-plata"]!,
  },
];

export function getGalaTemplate(slug: string): GalaTemplate | undefined {
  return GALA_TEMPLATES.find((t) => t.slug === slug);
}
