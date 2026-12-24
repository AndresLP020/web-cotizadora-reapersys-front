'use client';

import { useRef, useState } from 'react';
import { preparePhoto } from '@/features/digital/tarjetas/photos';
import { subirImagenProducto, urlImagenTienda } from '@/features/pos/lib/api';
import type { FormTienda } from './campos-producto';

const MAX_IMAGENES = 8;
const campo = 'w-full rounded-xl bg-slate-700 border border-slate-600 px-4 py-2.5 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 outline-hidden';
const etiqueta = 'block text-slate-400 text-sm font-medium mb-1';
const botonIcono = 'w-8 h-8 rounded-lg bg-slate-900/80 text-white text-sm disabled:opacity-30 hover:bg-slate-900';

type Props = { value: FormTienda; esGranel: boolean; onChange: (cambios: Partial<FormTienda>) => void; onSubiendo: (subiendo: boolean) => void };

/** Sección "Tienda en línea" del formulario de producto. */
export function CamposTiendaProducto({ value, esGranel, onChange, onSubiendo }: Props) {
  const inputFotos = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState('');

  const subirFotos = async (archivos: File[]) => {
    const lista = archivos.slice(0, MAX_IMAGENES - value.imagenes.length);
    if (lista.length === 0) return;
    setError(archivos.length > lista.length ? `Solo se permiten ${MAX_IMAGENES} imágenes por producto.` : '');
    onSubiendo(true);
    setSubiendo(lista.length);
    const imagenes = [...value.imagenes];
    try {
      for (const archivo of lista) {
        const [detalle, miniatura] = await Promise.all([preparePhoto(archivo), preparePhoto(archivo, { maxSide: 520 })]);
        const [d, m] = await Promise.all([subirImagenProducto(detalle), subirImagenProducto(miniatura)]);
        imagenes.push({ detalle: d.id, miniatura: m.id });
        onChange({ imagenes: [...imagenes] });
        setSubiendo((n) => n - 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo subir la imagen');
    } finally {
      setSubiendo(0);
      onSubiendo(false);
      if (inputFotos.current) inputFotos.current.value = '';
    }
  };

  const mover = (i: number, a: number) => {
    const imagenes = [...value.imagenes];
    const [x] = imagenes.splice(i, 1);
    imagenes.splice(a, 0, x!);
    onChange({ imagenes });
  };

  const cambiarGrupo = (i: number, cambios: Partial<FormTienda['opciones'][number]>) => onChange({ opciones: value.opciones.map((g, j) => (j === i ? { ...g, ...cambios } : g)) });
  const cambiarOpcion = (i: number, k: number, cambios: Partial<FormTienda['opciones'][number]['opciones'][number]>) =>
    cambiarGrupo(i, { opciones: value.opciones[i]!.opciones.map((o, j) => (j === k ? { ...o, ...cambios } : o)) });

  const casilla = (clave: 'visibleEnTienda' | 'destacado' | 'requiereReceta' | 'permitirBajoPedido', titulo: string, ayuda: string) => (
    <label className="flex items-start gap-2 cursor-pointer">
      <input type="checkbox" checked={value[clave]} onChange={(e) => onChange({ [clave]: e.target.checked })} className="mt-1 rounded border-slate-500 text-emerald-500 focus:ring-emerald-500" />
      <span>
        <span className="block text-slate-300 text-sm font-medium">{titulo}</span>
        <span className="block text-slate-500 text-xs">{ayuda}</span>
      </span>
    </label>
  );

  return (
    <fieldset className="space-y-4 border-t border-slate-700 pt-4">
      <legend className="pr-3 text-sm font-semibold text-orange-300">Tienda en línea</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {casilla('visibleEnTienda', 'Mostrar en la tienda', 'Apágalo para venderlo solo en mostrador.')}
        {casilla('destacado', 'Destacado', 'Aparece primero en el catálogo.')}
        {casilla('permitirBajoPedido', 'Permitir bajo pedido', 'Sin existencia se puede encargar.')}
        {casilla('requiereReceta', 'Requiere receta', 'El cliente sube su receta médica.')}
      </div>

      <div>
        <p className={etiqueta}>Imágenes</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {value.imagenes.map((img, i) => (
            <div key={img.detalle} className="relative aspect-square overflow-hidden rounded-xl border border-slate-600 bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element -- la sirve la API ya reducida */}
              <img src={urlImagenTienda(img.miniatura)} alt={`Imagen ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1 top-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">Portada</span>}
              <div className="absolute inset-x-1 bottom-1 flex justify-between">
                <button type="button" className={botonIcono} disabled={i === 0} onClick={() => mover(i, i - 1)} aria-label={`Mover la imagen ${i + 1} antes`}>←</button>
                <button type="button" className={botonIcono} onClick={() => onChange({ imagenes: value.imagenes.filter((_, j) => j !== i) })} aria-label={`Quitar la imagen ${i + 1}`}>✕</button>
                <button type="button" className={botonIcono} disabled={i === value.imagenes.length - 1} onClick={() => mover(i, i + 1)} aria-label={`Mover la imagen ${i + 1} después`}>→</button>
              </div>
            </div>
          ))}
          {value.imagenes.length < MAX_IMAGENES && (
            <button type="button" disabled={subiendo > 0} onClick={() => inputFotos.current?.click()} className="aspect-square rounded-xl border border-dashed border-slate-500 text-sm text-slate-300 hover:border-emerald-500 disabled:opacity-60">
              {subiendo > 0 ? 'Subiendo…' : '+ Agregar'}
            </button>
          )}
        </div>
        <input ref={inputFotos} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => void subirFotos([...(e.target.files ?? [])])} />
        <p className="text-slate-500 text-xs mt-1">La primera es la portada. Se reducen solas antes de subirse.</p>
        {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
      </div>

      <div>
        <label htmlFor="pt-descripcion" className={etiqueta}>Descripción corta</label>
        <textarea id="pt-descripcion" rows={3} maxLength={600} value={value.descripcion} onChange={(e) => onChange({ descripcion: e.target.value })} className={campo} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="pt-etiqueta" className={etiqueta}>Etiqueta</label>
          <select id="pt-etiqueta" value={value.etiqueta} onChange={(e) => onChange({ etiqueta: e.target.value as FormTienda['etiqueta'] })} className={campo}>
            <option value="">Ninguna</option>
            <option>Nuevo</option>
            <option>Oferta</option>
            <option>Más vendido</option>
          </select>
        </div>
        <div>
          <label htmlFor="pt-anterior" className={etiqueta}>Precio anterior (opcional)</label>
          <input id="pt-anterior" type="number" min="0" step="0.01" value={value.precioAnterior} onChange={(e) => onChange({ precioAnterior: e.target.value })} className={campo} />
          <p className="text-slate-500 text-xs mt-1">Se muestra tachado si es mayor que el precio.</p>
        </div>
      </div>

      {esGranel && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="pt-unidad" className={etiqueta}>Unidad de venta</label>
            <select id="pt-unidad" value={value.unidadVenta} onChange={(e) => onChange({ unidadVenta: e.target.value as 'kg' | 'm' })} className={campo}>
              <option value="kg">Kilogramo (kg)</option>
              <option value="m">Metro (m)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pt-paso" className={etiqueta}>Se pide de</label>
            <input id="pt-paso" type="number" min="0.05" step="0.05" value={value.pasoVenta} onChange={(e) => onChange({ pasoVenta: e.target.value })} className={campo} />
            <p className="text-slate-500 text-xs mt-1">Ej. 0.5 = de medio en medio {value.unidadVenta}.</p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <p className={etiqueta}>Opciones (talla, color, tamaño…)</p>
          <p className="text-slate-500 text-xs">La existencia se cuenta por producto, no por opción.</p>
        </div>
        {value.opciones.map((g, i) => (
          <div key={i} className="rounded-xl border border-slate-600 p-3 space-y-2">
            <div className="flex gap-2">
              <input aria-label="Nombre del grupo" placeholder="Ej. Talla" maxLength={40} value={g.etiqueta} onChange={(e) => cambiarGrupo(i, { etiqueta: e.target.value })} className={campo} />
              <button type="button" onClick={() => onChange({ opciones: value.opciones.filter((_, j) => j !== i) })} className="px-3 rounded-xl bg-red-500/20 text-red-300 text-sm hover:bg-red-500/30">Quitar</button>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={g.obligatorio} onChange={(e) => cambiarGrupo(i, { obligatorio: e.target.checked })} className="rounded border-slate-500" /> El cliente debe elegir una
            </label>
            {g.opciones.map((o, k) => (
              <div key={k} className="grid grid-cols-[1fr_84px_auto_32px] items-center gap-2">
                <input aria-label="Opción" placeholder="Ej. M" maxLength={40} value={o.etiqueta} onChange={(e) => cambiarOpcion(i, k, { etiqueta: e.target.value })} className={`${campo} px-3 py-2`} />
                <input aria-label="Precio extra" placeholder="+ $0" type="number" min="0" step="0.01" value={o.precioExtra} onChange={(e) => cambiarOpcion(i, k, { precioExtra: e.target.value })} className={`${campo} px-2 py-2`} />
                <span className="flex items-center gap-1">
                  <input aria-label="Muestra de color" type="color" value={o.color || '#888888'} onChange={(e) => cambiarOpcion(i, k, { color: e.target.value })} className={`h-9 w-9 rounded border border-slate-600 bg-slate-700 ${o.color ? '' : 'opacity-40'}`} title="Muestra de color (opcional)" />
                  {o.color && <button type="button" onClick={() => cambiarOpcion(i, k, { color: '' })} className="text-xs text-slate-400 underline">sin color</button>}
                </span>
                <button type="button" aria-label="Quitar opción" onClick={() => cambiarGrupo(i, { opciones: g.opciones.filter((_, j) => j !== k) })} className="h-8 rounded-lg text-red-300 hover:bg-red-500/20">✕</button>
              </div>
            ))}
            <button type="button" onClick={() => cambiarGrupo(i, { opciones: [...g.opciones, { etiqueta: '', precioExtra: '', color: '' }] })} className="text-sm font-medium text-emerald-400 hover:text-emerald-300">+ Agregar opción</button>
          </div>
        ))}
        {value.opciones.length < 5 && (
          <button type="button" onClick={() => onChange({ opciones: [...value.opciones, { etiqueta: '', obligatorio: true, opciones: [{ etiqueta: '', precioExtra: '', color: '' }] }] })} className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-sm font-medium text-white">
            + Agregar grupo de opciones
          </button>
        )}
      </div>
    </fieldset>
  );
}
