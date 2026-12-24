'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState, type FormEvent } from 'react';
import { Icono } from '@/features/marfil/piezas';
import { mensajeDe, type CategoriaPanel } from './api';
import { useCambio, usePanel } from './contexto';
import { Cargando, Encabezado, Falla } from './Encabezado';

export function Categorias() {
  const { api } = usePanel();
  const consultas = useQueryClient();
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['categorias'], queryFn: api.categorias });
  const [creando, setCreando] = useState(false);
  const [renombrando, setRenombrando] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [encima, setEncima] = useState<number | null>(null);
  const [arrastrada, setArrastrada] = useState<number | null>(null);
  const anuncio = useRef<HTMLParagraphElement>(null);
  const poner = (l: CategoriaPanel[]) => consultas.setQueryData(['categorias'], l);

  const crear = useCambio({ mutationFn: api.crearCategoria, onSuccess: (l) => { poner(l); setCreando(false); }, exito: 'Categoría agregada' });
  const renombrar = useCambio({ mutationFn: ({ actual, nombre }: { actual: string; nombre: string }) => api.renombrarCategoria(actual, nombre), onSuccess: (l) => { poner(l); setRenombrando(null); }, exito: 'Categoría renombrada' });
  const eliminar = useCambio({ mutationFn: api.eliminarCategoria, onSuccess: poner, exito: 'Categoría eliminada' });
  const ordenar = useCambio({ mutationFn: api.ordenarCategorias, exito: 'Orden guardado' });

  const lista = data ?? [];
  const mover = (de: number, a: number) => {
    if (de === a || a < 0 || a >= lista.length) return;
    const l = [...lista];
    const [x] = l.splice(de, 1);
    l.splice(a, 0, x!);
    poner(l);
    if (anuncio.current) anuncio.current.textContent = `${x!.nombre}, posición ${a + 1} de ${l.length}`;
    ordenar.mutate(l.map((c) => c.nombre));
  };
  const enviar = (e: FormEvent, fn: () => void) => {
    e.preventDefault();
    if (texto.trim()) fn();
  };

  return (
    <div className="m-entra max-w-[820px]">
      <Encabezado ante="Catálogo" titulo="Categorías" texto="Arrastra para cambiar el orden de las pestañas de tu tienda.">
        <button type="button" className="m-boton m-negro" onClick={() => { setTexto(''); setRenombrando(null); setCreando(true); }}>Nueva categoría</button>
      </Encabezado>
      {error ? <Falla mensaje={mensajeDe(error)} reintentar={() => void refetch()} /> : isPending && <Cargando />}
      <p ref={anuncio} aria-live="polite" className="sr-only" />
      <ul className="mt-[22px] flex flex-col gap-2.5">
        {lista.map((c, i) => (
          <li
            key={c.nombre}
            className="p-categoria"
            draggable={renombrando === null}
            data-arrastrando={arrastrada === i || undefined}
            data-encima={(encima === i && arrastrada !== i) || undefined}
            onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.nombre); setArrastrada(i); }}
            onDragEnter={(e) => e.preventDefault()}
            onDragOver={(e) => { e.preventDefault(); setEncima(i); }}
            onDragEnd={() => { setArrastrada(null); setEncima(null); }}
            onDrop={(e) => { e.preventDefault(); if (arrastrada !== null) mover(arrastrada, i); setArrastrada(null); setEncima(null); }}
          >
            {renombrando === c.nombre ? (
              <form className="flex flex-1 flex-wrap gap-2.5" onSubmit={(e) => enviar(e, () => renombrar.mutate({ actual: c.nombre, nombre: texto.trim() }))}>
                <input value={texto} autoFocus maxLength={80} aria-label={`Nuevo nombre de ${c.nombre}`} className="!w-auto flex-[1_1_220px]" onChange={(e) => setTexto(e.target.value)} />
                <button type="button" className="m-boton" onClick={() => setRenombrando(null)}>Cancelar</button>
                <button type="submit" className="m-boton m-negro" disabled={!texto.trim() || renombrar.isPending}>Guardar</button>
              </form>
            ) : (
              <>
                <span aria-hidden className="p-agarre max-[860px]:hidden">⋮⋮</span>
                <span className="flex flex-col">
                  <button type="button" className="flex h-6 w-8 items-center justify-center text-[#5D6168] disabled:opacity-30" aria-label={`Subir ${c.nombre}`} disabled={i === 0} onClick={() => mover(i, i - 1)}><Icono d="M6 15l6-6 6 6" tamano={16} grosor={2} /></button>
                  <button type="button" className="flex h-6 w-8 items-center justify-center text-[#5D6168] disabled:opacity-30" aria-label={`Bajar ${c.nombre}`} disabled={i === lista.length - 1} onClick={() => mover(i, i + 1)}><Icono d="M6 9l6 6 6-6" tamano={16} grosor={2} /></button>
                </span>
                <span aria-hidden className="p-foto !h-12 !w-12 !rounded-xl !text-2xl">{c.nombre.charAt(0).toUpperCase()}</span>
                <span className="min-w-0 flex-[1_1_90px]"><span className="m-serif block text-[22px] leading-[1.1] [overflow-wrap:anywhere]">{c.nombre}</span><span className="m-tenue mt-0.5 block text-xs">{c.productos} {c.productos === 1 ? 'producto' : 'productos'}</span></span>
                <span className="flex items-center gap-3">
                  {c.productos === 0 && <button type="button" className="m-peligro" disabled={eliminar.isPending} onClick={() => eliminar.mutate(c.nombre)}>Eliminar<span className="sr-only"> {c.nombre}</span></button>}
                  <button type="button" className="m-boton m-chico" onClick={() => { setCreando(false); setTexto(c.nombre); setRenombrando(c.nombre); }}>Renombrar<span className="sr-only"> {c.nombre}</span></button>
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
      {data && lista.length === 0 && !creando && <p className="m-tarjeta m-tenue !py-10 text-center">Aún no tienes categorías. Crea la primera para organizar tu catálogo.</p>}
      {creando && (
        <form className="mt-2.5 flex flex-wrap items-center gap-2.5 rounded-[18px] border-[1.5px] border-dashed border-[#B08D57] bg-white px-4 py-3.5" onSubmit={(e) => enviar(e, () => crear.mutate(texto.trim()))}>
          <input value={texto} autoFocus maxLength={80} placeholder="Nombre de la categoría, por ejemplo Accesorios" aria-label="Nombre de la nueva categoría" className="!w-auto flex-[1_1_240px]" onChange={(e) => setTexto(e.target.value)} />
          <button type="button" className="m-boton" onClick={() => setCreando(false)}>Cancelar</button>
          <button type="submit" className="m-boton m-negro" disabled={!texto.trim() || crear.isPending}>Agregar</button>
        </form>
      )}
      <p className="m-tenue mt-3.5 text-[13px]">En tu tienda solo aparecen las categorías con productos visibles. Una categoría se puede eliminar cuando está vacía.</p>
    </div>
  );
}
