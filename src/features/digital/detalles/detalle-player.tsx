"use client";

import dynamic from "next/dynamic";
import { type ComponentType, useEffect, useRef } from "react";
import type { DetalleSlug } from "./registry";
import type { DetalleContent, DetalleProps } from "./runtime";
import { DetalleStage } from "./stage";

/** Componentes generados (disenos/): cada uno se descarga solo cuando se muestra. */
const DESIGNS: Record<DetalleSlug, ComponentType<DetalleProps>> = {
  "jardin-de-luz": dynamic(() => import("./disenos/jardin-de-luz")),
  "ramo-que-se-arma": dynamic(() => import("./disenos/ramo-que-se-arma")),
  "codigo-que-florece": dynamic(() => import("./disenos/codigo-que-florece")),
  "universo-de-frases": dynamic(() => import("./disenos/universo-de-frases")),
  "corazon-de-estrellas": dynamic(() => import("./disenos/corazon-de-estrellas")),
  "galaxia-de-amor": dynamic(() => import("./disenos/galaxia-de-amor")),
  "ramo-de-flores-moradas": dynamic(() => import("./disenos/ramo-de-flores-moradas")),
};

/**
 * Un detalle digital en su lienzo de 390×844, escalado al espacio disponible.
 * La canción (si la hay) empieza al abrir la sorpresa —un toque del usuario, así el navegador la deja sonar—
 * y se detiene y rebobina al volver a la portada.
 */
export function DetallePlayer({
  slug,
  content,
  sample,
  songUrl,
  className,
}: {
  slug: DetalleSlug;
  content: DetalleContent;
  sample?: boolean;
  songUrl?: string | null;
  className?: string;
}) {
  const Design = DESIGNS[slug];
  const audio = useRef<HTMLAudioElement>(null);

  // Al cambiar de canción (o desmontar), la anterior deja de sonar.
  useEffect(() => {
    const el = audio.current;
    return () => el?.pause();
  }, [songUrl]);

  const onOpen = () => {
    const el = audio.current;
    if (!el) return;
    el.currentTime = 0;
    void el.play().catch(() => undefined);
  };
  const onReset = () => {
    const el = audio.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
  };

  return (
    <>
      <DetalleStage className={className}>
        <Design content={content} sample={sample} onOpen={onOpen} onReset={onReset} />
      </DetalleStage>
      {songUrl && <audio ref={audio} src={songUrl} preload="auto" loop />}
    </>
  );
}
