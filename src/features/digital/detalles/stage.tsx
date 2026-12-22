"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import "./detalles.css";

/** Tamaño del diseño: pantalla de celular. */
export const STAGE_W = 390;
export const STAGE_H = 844;

/**
 * Lienzo de 390×844 escalado completo (transform: scale) para caber en el espacio disponible, centrado y sin
 * redistribuir el diseño: el mismo comportamiento que la función fit() de cada archivo, pero medido sobre su
 * contenedor (pantalla completa en el enlace público, el celular de muestra en el editor).
 */
export function DetalleStage({ children, className }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ scale: number; left: number; top: number } | null>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const s = Math.min(width / STAGE_W, height / STAGE_H);
      setBox(s > 0 ? { scale: s, left: (width - STAGE_W * s) / 2, top: (height - STAGE_H * s) / 2 } : null);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    return () => resize.disconnect();
  }, []);

  return (
    <div ref={frame} className={["ddt-frame", className ?? ""].join(" ")}>
      {box && (
        <div className="ddt-stage" style={{ left: box.left, top: box.top, transform: `scale(${box.scale})` }}>
          {children}
        </div>
      )}
    </div>
  );
}
