"use client";

import { Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Comparte la página con la hoja nativa; si no existe, copia el enlace y muestra un aviso. */
export function ShareButton({ title }: { title: string }) {
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(message: string) {
    setNotice(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 2600);
  }

  async function share() {
    const current = new URL(window.location.href);
    current.hash = "";
    const url = current.toString();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // El usuario cerró la hoja: no hacer nada.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      show("Enlace copiado");
    } catch {
      show("No se pudo copiar el enlace");
    }
  }

  return (
    <>
      <button type="button" className="np-share" onClick={share} aria-label="Compartir esta tarjeta">
        <Share2 aria-hidden size={20} strokeWidth={2} />
      </button>
      <p className="np-toast" role="status" aria-live="polite" data-visible={notice ? "true" : "false"}>
        {notice}
      </p>
    </>
  );
}
