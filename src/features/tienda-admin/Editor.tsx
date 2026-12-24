'use client';

/* eslint-disable @next/next/no-img-element -- las fotos las sirve la API ya reducidas */
import { useRef, useState, type FormEvent } from 'react';
import { preparePhoto } from '@/features/digital/tarjetas/photos';
import { Campo, Icono, ICONOS, Interruptor } from '@/features/marfil/piezas';
import { Ventana } from '@/features/tienda/Ventana';
import { mensajeDe, urlFoto, type EtiquetaProducto, type FotoProducto, type ProductoPanel } from './api';
import { useCambio, usePanel } from './contexto';

const MAX_FOTOS = 6;
const TALLAS_SUGERIDAS = ['CH', 'M', 'G', 'XG', '22', '23', '24', '25', '26', '27', '28', '29'];
const NUEVA = '__nueva__';
const VACIO = { nombre: '', descripcion: '', categoria: '', precio: '', precioAnterior: '', etiqueta: '' as EtiquetaProducto, visible: true, destacado: false, imagenes: [] as FotoProducto[], tallas: [] as string[], colores: [] as ProductoPanel['colores'] };

/** Acepta lo que se suele escribir: "$1,650.00", "1650", "1 650". */
const numeroDe = (t: string) => (t.trim() ? Number(t.replace(/[$,\s]/g, '')) : null);
const ordenTallas = (a: string, b: string) => {
  const [i, j] = [TALLAS_SUGERIDAS.indexOf(a), TALLAS_SUGERIDAS.indexOf(b)];
  return i >= 0 && j >= 0 ? i - j : a.localeCompare(b, 'es', { numeric: true });
};

type Props = { producto: ProductoPanel | null; categorias: string[]; tallasUsadas: string[]; onCerrar: () => void };

export function Editor({ producto, categorias, tallasUsadas, onCerrar }: Props) {
  const { api } = usePanel();
  const [inicial] = useState(() => (producto ? { ...producto, precio: String(producto.precio), precioAnterior: producto.precioAnterior ? String(producto.precioAnterior) : '' } : { ...VACIO, categoria: categorias[0] ?? '' }));
  const [f, setF] = useState(inicial);
  const [nuevaCategoria, setNuevaCategoria] = useState(categorias.length === 0);
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState('');
  const [borrando, setBorrando] = useState(false);
  const [talla, setTalla] = useState('');
  const [color, setColor] = useState<{ nombre: string; hex: string } | null>(null);
  const [encima, setEncima] = useState<number | null>(null);
  const arrastrada = useRef<number | null>(null);
  const archivos = useRef<HTMLInputElement>(null);
  const [disponibles, setDisponibles] = useState(() => [...new Set([...(tallasUsadas.length ? tallasUsadas : TALLAS_SUGERIDAS), ...inicial.tallas])].sort(ordenTallas));
  const poner = (cambios: Partial<typeof inicial>) => {
    setF((v) => ({ ...v, ...cambios }));
    setError('');
  };

  const guardar = useCambio({
    mutationFn: () => {
      const cuerpo = {
        nombre: f.nombre.trim(),
        descripcion: f.descripcion.trim(),
        categoria: f.categoria.trim(),
        precio: numeroDe(f.precio) ?? NaN,
        precioAnterior: numeroDe(f.precioAnterior),
        etiqueta: f.etiqueta,
        visible: f.visible,
        destacado: f.destacado,
        imagenes: f.imagenes.map(({ detalle, miniatura }) => ({ detalle, miniatura })),
        tallas: f.tallas,
        colores: f.colores,
      };
      return producto ? api.editarProducto(producto.id, cuerpo) : api.crearProducto(cuerpo);
    },
    onSuccess: onCerrar,
    onError: (err) => setError(mensajeDe(err)),
    exito: producto ? 'Cambios guardados' : 'Producto agregado al catálogo',
  });
  const eliminar = useCambio({ mutationFn: () => api.eliminarProducto(producto!.id), onSuccess: onCerrar, onError: (err) => setError(mensajeDe(err)), exito: 'Producto eliminado' });

  const cerrar = () => {
    if (guardar.isPending || (JSON.stringify(f) !== JSON.stringify(inicial) && !window.confirm('Tienes cambios sin guardar. ¿Cerrar de todas formas?'))) return;
    onCerrar();
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const [precio, antes] = [numeroDe(f.precio), numeroDe(f.precioAnterior)];
    if (precio === null || !(precio >= 0)) return setError('Escribe un precio válido.');
    if (antes !== null && !(antes > precio)) return setError('El precio anterior debe ser mayor que el precio actual.');
    setError('');
    guardar.mutate(undefined);
  };

  const subirFotos = async (elegidas: File[]) => {
    const lista = elegidas.slice(0, MAX_FOTOS - f.imagenes.length);
    if (lista.length === 0) return;
    setError(elegidas.length > lista.length ? `Solo caben ${MAX_FOTOS} fotos por producto.` : '');
    setSubiendo(lista.length);
    try {
      for (const archivo of lista) {
        const [grande, chica] = await Promise.all([preparePhoto(archivo), preparePhoto(archivo, { maxSide: 520 })]);
        const [d, m] = await Promise.all([api.subirImagen(grande), api.subirImagen(chica)]);
        setF((v) => ({ ...v, imagenes: [...v.imagenes, { detalle: d.id, miniatura: m.id, url: m.url }] }));
        setSubiendo((n) => n - 1);
      }
    } catch (err) {
      setError(mensajeDe(err));
    } finally {
      setSubiendo(0);
      if (archivos.current) archivos.current.value = '';
    }
  };
  const moverFoto = (de: number, a: number) => {
    const imagenes = [...f.imagenes];
    const [x] = imagenes.splice(de, 1);
    imagenes.splice(a, 0, x!);
    poner({ imagenes });
  };

  const agregarTalla = () => {
    const t = talla.trim();
    if (!t) return;
    setDisponibles((l) => (l.includes(t) ? l : [...l, t].sort(ordenTallas)));
    if (!f.tallas.includes(t)) poner({ tallas: [...f.tallas, t].sort(ordenTallas) });
    setTalla('');
  };
  const agregarColor = () => {
    const nombre = color?.nombre.trim();
    if (!color || !nombre) return;
    poner({ colores: [...f.colores.filter((c) => c.nombre.toLowerCase() !== nombre.toLowerCase()), { nombre, hex: color.hex }] });
    setColor(null);
  };

  const titulo = producto ? 'Editar producto' : 'Nuevo producto';
  return (
    <Ventana titulo={titulo} className="p-cajon" onCerrar={cerrar}>
      <form onSubmit={enviar} noValidate>
        <div className="flex items-start justify-between gap-3 border-b border-[#ECE8E0] px-6 pt-[22px] pb-4">
          <div className="min-w-0"><p className="m-ante truncate">{producto?.categoria ?? 'Catálogo'}</p><h2 className="m-serif mt-1.5 text-[32px] leading-none">{titulo}</h2></div>
          <button type="button" className="m-circulo" aria-label="Cerrar" onClick={cerrar}><Icono d={ICONOS.cerrar} tamano={15} grosor={2} /></button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-6 py-5">
          <div>
            <p className="m-lbl">Fotos <small>· la primera es la portada</small></p>
            <div className="p-fotos">
              {f.imagenes.map((img, i) => (
                <div
                  key={img.detalle}
                  className="p-foto"
                  draggable
                  data-encima={encima === i || undefined}
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', ''); arrastrada.current = i; }}
                  onDragEnter={(e) => e.preventDefault()}
                  onDragOver={(e) => { e.preventDefault(); setEncima(i); }}
                  onDragEnd={() => setEncima(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (arrastrada.current !== null && arrastrada.current !== i) moverFoto(arrastrada.current, i);
                    arrastrada.current = null;
                    setEncima(null);
                  }}
                >
                  <img src={urlFoto(img.url)} alt={`Foto ${i + 1}`} draggable={false} />
                  {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-black/65 px-2 py-[3px] font-sans text-[10px] font-semibold tracking-[.1em] text-white">PORTADA</span>}
                  <span className="p-foto-botones">
                    <button type="button" aria-label={`Mover la foto ${i + 1} antes`} disabled={i === 0} onClick={() => moverFoto(i, i - 1)}><Icono d="M15 5l-7 7 7 7" tamano={12} grosor={2.4} /></button>
                    <button type="button" aria-label={`Quitar la foto ${i + 1}`} onClick={() => poner({ imagenes: f.imagenes.filter((_, j) => j !== i) })}><Icono d={ICONOS.cerrar} tamano={12} grosor={2.4} /></button>
                    <button type="button" aria-label={`Mover la foto ${i + 1} después`} disabled={i === f.imagenes.length - 1} onClick={() => moverFoto(i, i + 1)}><Icono d="M9 5l7 7-7 7" tamano={12} grosor={2.4} /></button>
                  </span>
                </div>
              ))}
              {f.imagenes.length < MAX_FOTOS && (
                <button type="button" className="p-subir" disabled={subiendo > 0} onClick={() => archivos.current?.click()}><Icono d={ICONOS.mas} tamano={20} grosor={2} color="#8A6B3A" /><span aria-live="polite">{subiendo ? 'Subiendo…' : f.imagenes.length ? 'Agregar' : 'Subir fotos'}</span></button>
              )}
            </div>
            <input ref={archivos} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => void subirFotos([...(e.target.files ?? [])])} />
            <p className="m-ayuda !mt-2">Hasta 6 fotos JPG o PNG. Las optimizamos para que carguen rápido.</p>
          </div>
          <Campo etiqueta="Nombre" valor={f.nombre} required maxLength={200} placeholder="Por ejemplo, Tenis urbano de piel" onCambio={(nombre) => poner({ nombre })} />
          <div className="grid grid-cols-2 gap-3">
            {nuevaCategoria ? (
              <Campo etiqueta="Categoría" valor={f.categoria} maxLength={80} placeholder="Por ejemplo, Tenis" onCambio={(categoria) => poner({ categoria })} />
            ) : (
              <label>
                <span className="m-lbl">Categoría</span>
                <select value={f.categoria} onChange={(e) => (e.target.value === NUEVA ? (setNuevaCategoria(true), poner({ categoria: '' })) : poner({ categoria: e.target.value }))}>
                  {categorias.map((c) => <option key={c}>{c}</option>)}
                  <option value={NUEVA}>Nueva categoría…</option>
                </select>
              </label>
            )}
            <label>
              <span className="m-lbl">Etiqueta</span>
              <select value={f.etiqueta} onChange={(e) => poner({ etiqueta: e.target.value as EtiquetaProducto })}><option value="">Ninguna</option><option>Nuevo</option><option>Oferta</option><option>Más vendido</option></select>
            </label>
            <Campo etiqueta="Precio" valor={f.precio} required inputMode="decimal" maxLength={16} placeholder="$0.00" onCambio={(precio) => poner({ precio })} />
            <Campo etiqueta={<>Precio anterior <small>(opcional)</small></>} valor={f.precioAnterior} inputMode="decimal" maxLength={16} placeholder="Se muestra tachado" onCambio={(precioAnterior) => poner({ precioAnterior })} />
          </div>
          <label><span className="m-lbl">Descripción</span><textarea rows={3} maxLength={600} value={f.descripcion} placeholder="Material, medidas, cuidados…" onChange={(e) => poner({ descripcion: e.target.value })} /></label>
          <div>
            <p className="m-lbl">Tallas disponibles <small>(solo informativo)</small></p>
            <div role="group" aria-label="Tallas disponibles" className="flex flex-wrap gap-2">
              {disponibles.map((t) => <button key={t} type="button" className="p-talla" aria-pressed={f.tallas.includes(t)} onClick={() => poner({ tallas: f.tallas.includes(t) ? f.tallas.filter((x) => x !== t) : [...f.tallas, t].sort(ordenTallas) })}>{t}</button>)}
              <span className="flex gap-1.5">
                <input value={talla} maxLength={40} aria-label="Otra talla" placeholder="Otra" className="!h-10 !w-[92px] !rounded-full" onChange={(e) => setTalla(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarTalla(); } }} />
                {talla.trim() && <button type="button" className="m-boton m-chico !h-10" onClick={agregarTalla}>Agregar</button>}
              </span>
            </div>
          </div>
          <div>
            <p className="m-lbl">Colores</p>
            <div className="flex flex-wrap items-center gap-2">
              {f.colores.map((c) => (
                <span key={c.nombre} className="p-color"><span style={{ background: c.hex }} />{c.nombre}<button type="button" aria-label={`Quitar ${c.nombre}`} className="flex h-7 w-7 items-center justify-center rounded-full text-[#5D6168]" onClick={() => poner({ colores: f.colores.filter((x) => x !== c) })}><Icono d={ICONOS.cerrar} tamano={12} grosor={2} /></button></span>
              ))}
              {color ? (
                <span className="flex flex-wrap gap-1.5">
                  <input type="color" value={color.hex} aria-label="Muestra del color" className="h-10 w-11 rounded-xl border border-[#D9D4C9] bg-white p-1" onChange={(e) => setColor({ ...color, hex: e.target.value })} />
                  <input value={color.nombre} maxLength={40} autoFocus aria-label="Nombre del color" placeholder="Negro" className="!h-10 !w-[130px] !rounded-full" onChange={(e) => setColor({ ...color, nombre: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarColor(); } }} />
                  <button type="button" className="m-boton m-chico !h-10" disabled={!color.nombre.trim()} onClick={agregarColor}>Agregar</button>
                </span>
              ) : (
                <button type="button" className="h-10 rounded-full border-[1.5px] border-dashed border-[#A39D8F] px-3.5 text-[13px] font-semibold text-[#5D6168]" onClick={() => setColor({ nombre: '', hex: '#1F1F1F' })}>+ Color</button>
              )}
            </div>
          </div>
          <div className="flex flex-col divide-y divide-[#F1EEE8] rounded-2xl border border-[#E7E3DA] bg-white px-4 [&>*]:py-3">
            <Interruptor titulo="Visible en la tienda" ayuda="Apágalo para ocultarlo sin borrarlo." valor={f.visible} onCambio={(visible) => poner({ visible })} />
            <Interruptor titulo="Destacar en la tienda" ayuda="Aparece primero y más grande." valor={f.destacado} onCambio={(destacado) => poner({ destacado })} />
          </div>
        </div>
        <div className="border-t border-[#ECE8E0] px-6 py-4">
          {error && <p role="alert" className="m-aviso m-error mb-3">{error}</p>}
          {borrando ? (
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <p className="mr-auto text-[13px] font-semibold">¿Eliminar este producto y sus fotos? No se puede deshacer.</p>
              <button type="button" className="m-boton" autoFocus onClick={() => setBorrando(false)}>Conservar</button>
              <button type="button" className="m-boton !border-[#B42318] !bg-[#B42318] !text-white" disabled={eliminar.isPending} onClick={() => eliminar.mutate(undefined)}>{eliminar.isPending ? 'Eliminando…' : 'Sí, eliminar'}</button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              {producto && <button type="button" className="m-peligro" onClick={() => setBorrando(true)}>Eliminar producto</button>}
              <span className="flex-1" />
              <button type="button" className="m-boton" onClick={cerrar}>Cancelar</button>
              <button type="submit" className="m-boton m-negro" disabled={guardar.isPending || subiendo > 0}>{guardar.isPending ? 'Guardando…' : producto ? 'Guardar cambios' : 'Agregar al catálogo'}</button>
            </div>
          )}
        </div>
      </form>
    </Ventana>
  );
}
