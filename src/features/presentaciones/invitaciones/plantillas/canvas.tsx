"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import "./base.css";

/** Tamaño del diseño: formato vertical de celular. */
export const CANVAS_W = 540;
export const CANVAS_H = 960;

/**
 * Lienzo de 540×960 que se escala (transform: scale) para caber completo en el espacio disponible,
 * conservando la proporción y sin redistribuir el diseño.
 *
 * - La invitación se monta cuando aparece en pantalla: así sus animaciones de entrada arrancan al verla.
 * - Fuera de pantalla se pausan sus animaciones (rendimiento en celulares de gama media).
 * - `fit="contain"` además la limita por alto (pantalla completa).
 */
export function InvitationCanvas({
  children,
  label,
  fit = "width",
  className,
}: {
  children: ReactNode;
  /** Descripción para lectores de pantalla cuando la invitación es solo una imagen (galería). Sin ella, el contenido es interactivo. */
  label?: string;
  fit?: "width" | "contain";
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [fitBox, setFitBox] = useState<{ scale: number; left: number; top: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const s = fit === "contain" ? Math.min(width / CANVAS_W, height / CANVAS_H) : width / CANVAS_W;
      // En «contain» el lienzo se centra en el espacio que sobre.
      setFitBox(s > 0 ? { scale: s, left: fit === "contain" ? (width - CANVAS_W * s) / 2 : 0, top: fit === "contain" ? (height - CANVAS_H * s) / 2 : 0 } : null);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const io = new IntersectionObserver(
      ([entry]) => {
        const isIn = Boolean(entry?.isIntersecting);
        setVisible(isIn);
        if (isIn) setMounted(true);
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      resize.disconnect();
      io.disconnect();
    };
  }, [fit]);

  return (
    <div
      ref={frame}
      {...(label ? { role: "img", "aria-label": label } : {})}
      className={["ivt-frame", fit === "contain" ? "ivt-frame--contain" : "", className ?? ""].join(" ")}
    >
      {mounted && fitBox !== null && (
        <div
          className={["ivt-stage", visible ? "" : "ivt-paused"].join(" ")}
          style={{ width: CANVAS_W, height: CANVAS_H, left: fitBox.left, top: fitBox.top, transform: `scale(${fitBox.scale})` }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
