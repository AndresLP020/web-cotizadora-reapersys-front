'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { TRAZOS, Trazo } from './Arte';

/** <dialog> modal: el navegador atrapa el foco, cierra con Escape y lo devuelve al botón que la abrió. */
export function Ventana({ titulo, className, onCerrar, children }: { titulo: string; className: string; onCerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  // Layout effect: al cerrar, close() debe correr antes de quitar el <dialog> del documento o el foco se pierde.
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = antes;
      d.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      className={className}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      // El fondo pertenece al propio <dialog>: un clic directo en él es un clic fuera del contenido.
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onCerrar();
      }}
    >
      {children}
    </dialog>
  );
}

export function BotonCerrar({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="t-redondo" aria-label="Cerrar" onClick={onClick}>
      <Trazo d={TRAZOS.cerrar} tamano={15} />
    </button>
  );
}
