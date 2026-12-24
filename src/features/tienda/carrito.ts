'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorTienda, leerProducto, type Origen } from './api';
import { extraDe, maximo, redondear, type Elegidas } from './formato';
import type { ProductoPublico } from './tipos';

type Linea = { producto: ProductoPublico; elegidas: Elegidas; cantidad: number };
export type LineaCarrito = Linea & { clave: string; precio: number; importe: number };

const claveDe = (p: ProductoPublico, elegidas: Elegidas) => [p.id, ...p.opciones.map((g) => elegidas[g.etiqueta] ?? '')].join('|');

/** Carrito guardado en este navegador, por tienda. En la vista previa vive solo en memoria. */
export function useCarrito(origen: Origen) {
  const { slug, preview } = origen;
  const almacen = `tienda-carrito:${slug}`;
  const [lineas, setLineas] = useState<Record<string, Linea>>({});
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!preview) {
      try {
        const guardado = JSON.parse(localStorage.getItem(almacen) ?? '{}');
        if (guardado && typeof guardado === 'object') setLineas(guardado);
      } catch {}
    }
    setListo(true);
  }, [almacen, preview]);

  useEffect(() => {
    if (!listo || preview) return;
    try {
      localStorage.setItem(almacen, JSON.stringify(lineas));
    } catch {}
  }, [almacen, lineas, listo, preview]);

  const fijar = useCallback((producto: ProductoPublico, elegidas: Elegidas, cantidad: number) => {
    const clave = claveDe(producto, elegidas);
    setLineas((prev) => {
      // El tope es por producto: las variantes comparten la misma existencia.
      const otras = Object.entries(prev).reduce((s, [k, l]) => (k !== clave && l.producto.id === producto.id ? s + l.cantidad : s), 0);
      const permitida = redondear(Math.min(cantidad, maximo(producto) - otras));
      const { [clave]: actual, ...resto } = prev;
      if (permitida <= 0) return cantidad > 0 && actual ? prev : resto;
      return { ...prev, [clave]: { producto, elegidas, cantidad: permitida } };
    });
  }, []);

  const cantidadDe = useCallback((p: ProductoPublico, elegidas: Elegidas = {}) => lineas[claveDe(p, elegidas)]?.cantidad ?? 0, [lineas]);
  const vaciar = useCallback(() => setLineas({}), []);

  /** Trae precios y existencias al día. Devuelve los nombres de lo que ya no se puede pedir. */
  const actualizar = useCallback(async (): Promise<string[]> => {
    const ids = [...new Set(Object.values(lineas).map((l) => l.producto.id))];
    const frescos = new Map<number, ProductoPublico | null>();
    await Promise.all(
      ids.map((id) =>
        leerProducto({ slug, preview }, id).then(
          (p) => frescos.set(id, p),
          (err) => {
            if (err instanceof ErrorTienda && err.status === 404) frescos.set(id, null);
          }
        )
      )
    );
    const quitados: string[] = [];
    const usados = new Map<number, number>();
    const nuevas: Record<string, Linea> = {};
    for (const [clave, l] of Object.entries(lineas)) {
      const p = frescos.get(l.producto.id);
      if (p === undefined) {
        nuevas[clave] = l;
        continue;
      }
      const validas = p && p.opciones.every((g) => (l.elegidas[g.etiqueta] ? g.opciones.some((o) => o.etiqueta === l.elegidas[g.etiqueta]) : !g.obligatorio));
      const usado = usados.get(l.producto.id) ?? 0;
      const cantidad = p && validas ? redondear(Math.min(l.cantidad, maximo(p) - usado)) : 0;
      if (!p || cantidad <= 0) quitados.push(l.producto.nombre);
      else {
        nuevas[clave] = { ...l, producto: p, cantidad };
        usados.set(p.id, usado + cantidad);
      }
    }
    setLineas(nuevas);
    return quitados;
  }, [lineas, slug, preview]);

  const lista = useMemo<LineaCarrito[]>(
    () =>
      Object.entries(lineas).map(([clave, l]) => {
        const precio = redondear((l.producto.precio ?? 0) + extraDe(l.producto, l.elegidas), 2);
        return { ...l, clave, precio, importe: precio * l.cantidad };
      }),
    [lineas]
  );
  const subtotal = redondear(lista.reduce((s, l) => s + l.importe, 0), 2);
  return { lineas: lista, subtotal, fijar, cantidadDe, vaciar, actualizar };
}
export type Carrito = ReturnType<typeof useCarrito>;
