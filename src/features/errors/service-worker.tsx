"use client";

import { useEffect } from "react";

/**
 * Registra public/sw.js, que muestra /offline.html cuando no hay internet o el sitio no responde.
 * Solo en producción: en desarrollo se quita cualquier registro previo para no interferir con la recarga en caliente.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((reg) => void reg.unregister()));
      return;
    }
    const register = () => void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    // Después de la carga, para no competir con los recursos de la página.
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
