'use client';

/* eslint-disable @next/next/no-img-element -- las fotos las sirve la API ya reducidas */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Icono, ICONOS } from '@/features/marfil/piezas';
import { dinero } from '@/features/tienda/formato';
import { mensajeDe, urlFoto, type CambiosProducto, type ProductoPanel } from './api';
import { useCambio, usePanel } from './contexto';
import { Editor } from './Editor';
import { Cargando, Encabezado, Falla } from './Encabezado';
import { Importar } from './Importar';

const COLOR_ETIQUETA = { '': '', Nuevo: 'bg-[#EEF2FF] text-[#3730A3]', Oferta: 'bg-[#FEF2F2] text-[#B42318]', 'Más vendido': 'bg-[#F6EEDF] text-[#7A5A28]' };
const ESTRELLA = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
const LUPA = 'M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M20 20l-4-4';
const sinAcentos = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function Productos() {
  const { api } = usePanel();
  const consultas = useQueryClient();
  const productos = useQuery({ queryKey: ['productos'], queryFn: api.productos });
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: api.categorias });
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [editando, setEditando] = useState<ProductoPanel | 'nuevo' | null>(null);
  const [importando, setImportando] = useState(false);

  const cambiar = useCambio({
    mutationFn: ({ id, cambios }: { id: number; cambios: CambiosProducto; aviso: string }) => api.editarProducto(id, cambios),
    // El interruptor responde de inmediato; si falla, la lista se vuelve a leer.
    onMutate: async ({ id, cambios }) => {
      await consultas.cancelQueries({ queryKey: ['productos'] });
      consultas.setQueryData<ProductoPanel[]>(['productos'], (l) => l?.map((p) => (p.id === id ? { ...p, ...(cambios as Partial<ProductoPanel>) } : p)));
    },
    exito: (_, v) => v.aviso,
  });

  const lista = useMemo(() => {
    const palabras = sinAcentos(texto).split(/\s+/).filter(Boolean);
    return (productos.data ?? []).filter((p) => (!categoria || p.categoria === categoria) && palabras.every((w) => sinAcentos(`${p.nombre} ${p.categoria} ${p.descripcion}`).includes(w)));
  }, [productos.data, texto, categoria]);

  const todos = productos.data ?? [];
  const visibles = todos.filter((p) => p.visible).length;
  const chips = (categorias.data ?? []).filter((c) => c.productos > 0).map((c) => c.nombre);

  return (
    <div className="m-entra">
      <Encabezado ante="Catálogo" titulo="Productos" texto={`${visibles} ${visibles === 1 ? 'visible' : 'visibles'} en tu tienda · ${todos.length - visibles} ${todos.length - visibles === 1 ? 'oculto' : 'ocultos'}`}>
        <button type="button" className="m-boton max-[860px]:hidden" onClick={() => setImportando(true)}><Icono d="M12 15V3M7 8l5-5 5 5M4 15v5h16v-5" tamano={16} />Importar desde Excel</button>
        <button type="button" className="m-boton m-negro" onClick={() => setEditando('nuevo')}><Icono d={ICONOS.mas} tamano={16} grosor={2.2} color="#E6CC98" />Agregar producto</button>
      </Encabezado>

      {productos.error ? (
        <Falla mensaje={mensajeDe(productos.error)} reintentar={() => void productos.refetch()} />
      ) : productos.isPending ? (
        <Cargando />
      ) : todos.length === 0 ? (
        <div className="m-tarjeta mt-6 flex flex-col items-center !py-16 text-center">
          <p className="m-serif text-[34px] leading-none">Tu catálogo está listo para empezar</p>
          <p className="m-sub max-w-md">Agrega tu primer producto con fotos y precio. Mientras tanto, tus clientes ven «Muy pronto» en tu tienda.</p>
          <button type="button" className="m-boton m-negro mt-6" onClick={() => setEditando('nuevo')}>Agregar el primer producto</button>
        </div>
      ) : (
        <>
          <div className="mt-[22px] flex flex-wrap items-center gap-3">
            <label className="relative max-w-[380px] flex-[1_1_260px]">
              <span className="absolute top-[14px] left-3.5 text-[#5D6168]"><Icono d={LUPA} tamano={17} grosor={2} /></span>
              <input type="search" value={texto} placeholder="Buscar producto" aria-label="Buscar producto" className="!rounded-full !pl-[42px]" onChange={(e) => setTexto(e.target.value)} />
            </label>
            <div role="group" aria-label="Filtrar por categoría" className="flex max-w-full gap-1.5 overflow-x-auto p-1 [scrollbar-width:none]">
              {['', ...chips].map((c) => <button key={c} type="button" className="m-chip" aria-pressed={c === categoria} onClick={() => setCategoria(c)}>{c || 'Todas'}</button>)}
            </div>
          </div>
          <p className="sr-only" role="status">{lista.length} productos</p>
          <div className="p-tabla">
            <div aria-hidden className="p-fila p-cabeza"><span>FOTO</span><span>PRODUCTO</span><span className="p-cat">CATEGORÍA</span><span className="text-right">PRECIO</span><span>VISIBLE</span><span>DEST.</span><span /></div>
            {lista.length === 0 && <p className="m-tenue px-5 py-10 text-center">No hay productos con esa búsqueda.</p>}
            <ul>
              {lista.map((p) => (
                <li key={p.id} className={`p-fila ${p.visible ? '' : 'p-oculto'}`}>
                  <span className="p-foto">
                    {p.imagenes[0] ? <img src={urlFoto(p.imagenes[0].url)} alt="" loading="lazy" /> : <span aria-hidden>{p.nombre.charAt(0).toUpperCase()}</span>}
                    {p.imagenes.length > 0 && <small>{p.imagenes.length}<span className="sr-only"> fotos</span></small>}
                  </span>
                  <span className="p-nombre min-w-0">
                    <span className="flex min-w-0 items-center gap-2"><strong>{p.nombre}</strong>{p.etiqueta && <span className={`p-etiqueta ${COLOR_ETIQUETA[p.etiqueta]}`}>{p.etiqueta}</span>}</span>
                    <span className="p-corto">{p.descripcion || (p.visible ? 'Sin descripción' : 'Oculto en la tienda')}</span>
                  </span>
                  <span className="p-cat text-[13px] [overflow-wrap:anywhere]">{p.categoria}</span>
                  <span className="p-precio text-right"><span className="block text-[15px] font-semibold">{dinero(p.precio)}</span>{p.precioAnterior && <s className="m-tenue block text-xs"><span className="sr-only">Antes </span>{dinero(p.precioAnterior)}</s>}</span>
                  <span className="p-visible">
                    <button type="button" role="switch" className="m-switch" aria-checked={p.visible} aria-label={`Visible en la tienda: ${p.nombre}`} onClick={() => cambiar.mutate({ id: p.id, cambios: { visible: !p.visible }, aviso: p.visible ? 'Producto oculto de la tienda' : 'Producto visible en la tienda' })}><span /></button>
                  </span>
                  <span className="p-destacar">
                    <button type="button" className="p-estrella" aria-pressed={p.destacado} aria-label={`Destacar ${p.nombre}`} onClick={() => cambiar.mutate({ id: p.id, cambios: { destacado: !p.destacado }, aviso: p.destacado ? 'Producto sin destacar' : 'Producto destacado' })}>
                      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.6" strokeLinejoin="round"><path d={ESTRELLA} /></svg>
                    </button>
                  </span>
                  <span className="p-editar"><button type="button" className="m-boton m-chico" onClick={() => setEditando(p)}>Editar<span className="sr-only"> {p.nombre}</span></button></span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      <p className="m-tenue mt-3.5 flex gap-2.5 text-[13px] leading-normal"><Icono d={ICONOS.aviso} tamano={17} grosor={2} color="#8A6B3A" />Tu tienda es un catálogo de exhibición: tus clientes ven fotos y precios y te consultan por WhatsApp. No se llevan existencias ni ventas.</p>

      {editando && <Editor key={editando === 'nuevo' ? 'nuevo' : editando.id} producto={editando === 'nuevo' ? null : editando} categorias={(categorias.data ?? []).map((c) => c.nombre)} tallasUsadas={todos.flatMap((p) => p.tallas)} onCerrar={() => setEditando(null)} />}
      {importando && <Importar onCerrar={() => setImportando(false)} />}
    </div>
  );
}
