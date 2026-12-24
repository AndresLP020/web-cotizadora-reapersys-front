'use client';

import { createContext, useContext } from 'react';
import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';
import { mensajeDe, type ClientePanel } from './api';

export type Seccion = 'inicio' | 'productos' | 'categorias' | 'apariencia' | 'negocio';

type Contexto = {
  slug: string;
  api: ClientePanel;
  avisar: (texto: string) => void;
  fallar: (texto: string) => void;
  /** Marca que una sección tiene cambios sin guardar: se avisa antes de salir de ella. */
  marcarPendiente: (pendiente: boolean) => void;
};
export const ContextoPanel = createContext<Contexto | null>(null);
export const usePanel = () => {
  const c = useContext(ContextoPanel);
  if (!c) throw new Error('usePanel fuera del panel de la tienda');
  return c;
};

/** Cambio en la tienda: al terminar se vuelven a leer los datos y se avisa el resultado. */
export function useCambio<T, V>({ exito, ...opciones }: UseMutationOptions<T, unknown, V> & { exito?: string | ((r: T, v: V) => string) }) {
  const { avisar, fallar } = usePanel();
  const consultas = useQueryClient();
  return useMutation<T, unknown, V>({
    ...opciones,
    onSuccess: (r, v, ...resto) => {
      if (exito) avisar(typeof exito === 'string' ? exito : exito(r, v));
      return opciones.onSuccess?.(r, v, ...resto);
    },
    onError: (err, ...resto) => {
      fallar(mensajeDe(err));
      return opciones.onError?.(err, ...resto);
    },
    onSettled: (...args) => {
      void consultas.invalidateQueries();
      return opciones.onSettled?.(...args);
    },
  });
}
