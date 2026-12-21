import type { CSSProperties, ReactNode } from "react";

/**
 * Botón principal de la invitación. Con `onConfirm` es un botón real (abre la confirmación);
 * sin él (galería, vista previa) es solo la imagen del botón, con el mismo estilo del diseño.
 */
export function Cta({ onConfirm, className, style, children }: { onConfirm?: () => void; className?: string; style: CSSProperties; children: ReactNode }) {
  const cls = ["ivt-cta", className ?? ""].join(" ").trim();
  if (onConfirm) {
    return (
      <button type="button" onClick={onConfirm} className={cls} style={style}>
        {children}
      </button>
    );
  }
  return (
    <span aria-hidden className={cls} style={style}>
      {children}
    </span>
  );
}
