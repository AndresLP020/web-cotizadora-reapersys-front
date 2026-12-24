'use client';

import { useEffect, useMemo, useState } from 'react';
import { filtrosDeConsulta, leerProducto, leerProductos, leerTienda } from './api';
import { TiendaView } from './TiendaView';
import type { PaginaProductos, ProductoPublico, Tienda } from './tipos';
import { conBorrador, MENSAJE_BORRADOR, MENSAJE_LISTA, type MensajeBorrador } from './vista-previa';

const FILTROS = filtrosDeConsulta({});

/** Tienda real con el borrador del panel, que llega por postMessage: cada cambio se ve sin recargar ni publicar. */
export function VistaPrevia() {
  const [borrador, setBorrador] = useState<MensajeBorrador | null>(null);
  const [datos, setDatos] = useState<{ tienda: Tienda; pagina: PaginaProductos } | null>(null);
  const [destacado, setDestacado] = useState<ProductoPublico | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const recibir = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === window.parent && e.data?.tipo === MENSAJE_BORRADOR) setBorrador(e.data as MensajeBorrador);
    };
    window.addEventListener('message', recibir);
    window.parent.postMessage({ tipo: MENSAJE_LISTA }, window.location.origin);
    return () => window.removeEventListener('message', recibir);
  }, []);

  const token = borrador?.token;
  const origen = useMemo(() => ({ slug: 'vista-previa', preview: token }), [token]);
  useEffect(() => {
    if (!token) return;
    const o = { slug: 'vista-previa', preview: token };
    Promise.all([leerTienda(o), leerProductos(o, FILTROS)]).then(
      ([tienda, pagina]) => {
        setDatos({ tienda, pagina });
        setError('');
      },
      (err) => setError(err instanceof Error ? err.message : 'No se pudo cargar la vista previa.')
    );
  }, [token]);

  const productoId = borrador?.config.portada?.productoId ?? null;
  useEffect(() => {
    if (!token || productoId === null) return;
    let vigente = true;
    leerProducto({ slug: 'vista-previa', preview: token }, productoId).then((p) => vigente && setDestacado(p), () => undefined);
    return () => {
      vigente = false;
    };
  }, [token, productoId]);

  if (error) return <p className="p-6 text-sm">{error}</p>;
  if (!borrador || !datos) return <p className="p-6 text-sm">Cargando vista previa…</p>;
  const elegido = productoId !== null && destacado?.id === productoId ? destacado : datos.tienda.destacado;
  return <TiendaView origen={origen} tienda={conBorrador(datos.tienda, borrador.config, borrador.negocioId, elegido)} filtrosIniciales={FILTROS} paginaInicial={datos.pagina} />;
}
