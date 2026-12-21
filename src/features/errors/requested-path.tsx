"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Ruta que se intentó abrir (solo en el navegador; en el servidor se muestra un marcador genérico). */
export function RequestedPath() {
  const path = useSyncExternalStore(
    noop,
    () => decodeURI(window.location.pathname),
    () => "/…",
  );
  return <>{path}</>;
}
