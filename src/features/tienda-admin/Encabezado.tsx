import type { ReactNode } from 'react';

export function Encabezado({ ante, titulo, texto, children }: { ante: string; titulo: string; texto: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3.5">
      <div className="min-w-0"><p className="m-ante">{ante}</p><h1 className="m-titulo">{titulo}</h1><p className="m-sub">{texto}</p></div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

export const Cargando = () => <p role="status" className="m-tenue py-16 text-center">Cargando…</p>;
export function Falla({ mensaje, reintentar }: { mensaje: string; reintentar: () => void }) {
  return <div className="m-aviso m-error m-fila mt-6"><span role="alert">{mensaje}</span><button type="button" className="m-boton m-mini" onClick={reintentar}>Reintentar</button></div>;
}
