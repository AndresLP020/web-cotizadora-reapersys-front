/* eslint-disable @next/next/no-img-element -- el logo lo sirve la API */
import type { ReactNode } from 'react';
import { urlImagen } from './api';
import { variablesTienda } from './estilo';
import type { Tienda } from './tipos';

export function Marco({ tienda, children }: { tienda: Pick<Tienda, 'theme' | 'accent'>; children: ReactNode }) {
  return <div className="tienda" style={variablesTienda(tienda)}>{children}</div>;
}

/** Monograma o logo, nombre y lema. */
export function Marca({ tienda }: { tienda: Tienda }) {
  const { nombre, logo, lema, ciudad } = tienda.marca;
  return (
    <>
      <span className="t-monograma t-serif" aria-hidden>{logo ? <img src={urlImagen(logo)} alt="" /> : nombre.charAt(0).toUpperCase()}</span>
      <span className="min-w-0">
        <span className="t-serif">{nombre}</span>
        {(lema || ciudad) && <small className="t-escritorio">{[lema, ciudad].filter(Boolean).join(' · ')}</small>}
      </span>
    </>
  );
}

/** Página completa para una dirección sin tienda, o con la tienda apagada. */
export function NoDisponible({ titulo = 'Tienda no disponible', texto }: { titulo?: string; texto: string }) {
  return (
    <Marco tienda={{ theme: 'oscuro', accent: '#B08D57' }}>
      <main className="t-no-disponible">
        <span aria-hidden className="t-pronto-sello"><span className="t-rombo" /></span>
        <p className="t-antetitulo">Tienda en línea</p>
        <h1>{titulo}</h1>
        <p className="t-tenue">{texto}</p>
        <p className="t-tenue t-firma">TIENDA EN LÍNEA POR REAPERSYS</p>
      </main>
    </Marco>
  );
}
