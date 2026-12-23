import type { LinkType, QuickLink, SectionItem } from "./types";

export const MON_FRI = [0, 1, 2, 3, 4];
export const MON_SAT = [0, 1, 2, 3, 4, 5];
export const ALL = [0, 1, 2, 3, 4, 5, 6];

export const link = (tipo: LinkType, etiqueta: string, destino = ""): QuickLink => ({ tipo, etiqueta, destino });
export const items = (...list: ([string, string] | string)[]): SectionItem[] => list.map((i) => (typeof i === "string" ? { nombre: i, detalle: "" } : { nombre: i[0], detalle: i[1] }));
