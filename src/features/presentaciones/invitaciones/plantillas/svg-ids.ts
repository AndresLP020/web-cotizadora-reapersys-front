import { useId } from "react";

/** IDs únicos para los <defs> de un SVG (varias invitaciones en la misma página no deben compartir id). */
export function useSvgIds<T extends string>(...names: T[]): Record<T, string> {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return Object.fromEntries(names.map((n) => [n, `${n}-${base}`])) as Record<T, string>;
}
