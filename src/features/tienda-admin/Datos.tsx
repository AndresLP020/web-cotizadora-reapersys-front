'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { preparePhoto } from '@/features/digital/tarjetas/photos';
import { Campo, Sello, sinProtocolo, useCopiar } from '@/features/marfil/piezas';
import { mensajeDe, urlFoto, type DatosPanel } from './api';
import { useCambio, usePanel } from './contexto';
import { Cargando, Encabezado, Falla } from './Encabezado';

export function Datos() {
  const { api } = usePanel();
  const { data, error, refetch } = useQuery({ queryKey: ['datos'], queryFn: api.datos, staleTime: Infinity });
  if (error) return <Falla mensaje={mensajeDe(error)} reintentar={() => void refetch()} />;
  return data ? <Formulario inicial={data} /> : <Cargando />;
}

function Formulario({ inicial }: { inicial: DatosPanel }) {
  const { api, fallar, marcarPendiente } = usePanel();
  const consultas = useQueryClient();
  const productos = useQuery({ queryKey: ['productos'], queryFn: api.productos });
  const { copiado, copiar } = useCopiar();
  const [d, setD] = useState(inicial);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (cambios: Partial<DatosPanel>) => {
    setD((v) => ({ ...v, ...cambios }));
    marcarPendiente(true);
  };
  const marca = (c: Partial<DatosPanel['marca']>) => cambiar({ marca: { ...d.marca, ...c } });
  const portada = (c: Partial<DatosPanel['portada']>) => cambiar({ portada: { ...d.portada, ...c } });
  const contacto = (c: Partial<DatosPanel['contacto']>) => cambiar({ contacto: { ...d.contacto, ...c } });
  useEffect(() => () => marcarPendiente(false), [marcarPendiente]);

  const guardar = useCambio({
    mutationFn: () => api.guardarDatos(d),
    onSuccess: (r) => {
      setD(r);
      setError('');
      marcarPendiente(false);
      consultas.setQueryData(['datos'], r);
    },
    onError: (err) => setError(mensajeDe(err)),
    exito: 'Datos del negocio guardados',
  });
  const subirLogo = async (archivo: File | undefined) => {
    if (!archivo) return;
    setSubiendo(true);
    try {
      const { id, url } = await api.subirImagen(await preparePhoto(archivo, { maxSide: 400, transparent: true }));
      marca({ logo: id, logoUrl: url });
    } catch (err) {
      fallar(mensajeDe(err));
    } finally {
      setSubiendo(false);
    }
  };
  const rejilla = 'grid gap-3.5 sm:grid-cols-2';

  return (
    <form
      className="m-entra max-w-[920px]"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        guardar.mutate(undefined);
      }}
    >
      <Encabezado ante="Tu marca" titulo="Datos del negocio" texto="Lo que aparece en el encabezado, la portada y el pie de tu tienda." />
      <div className="mt-[22px] flex flex-col gap-4">
        <section className="m-tarjeta">
          <h2 className="mb-4">Identidad</h2>
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center gap-2.5">
              <Sello nombre={d.marca.nombre || '·'} logo={d.marca.logoUrl && urlFoto(d.marca.logoUrl)} tamano={104} />
              <label className="m-boton m-mini !h-[34px]">
                <span aria-live="polite">{subiendo ? 'Subiendo…' : d.marca.logo ? 'Cambiar logo' : 'Subir logo'}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={subiendo} onChange={(e) => { void subirLogo(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {d.marca.logo && <button type="button" className="text-xs font-semibold text-[#B42318] underline" onClick={() => marca({ logo: '', logoUrl: null })}>Quitar logo</button>}
            </div>
            <div className={`min-w-0 flex-1 content-start ${rejilla}`}>
              <Campo etiqueta="Nombre de la tienda" valor={d.marca.nombre} required minLength={2} maxLength={60} onCambio={(nombre) => marca({ nombre })} />
              <Campo etiqueta="Lema" valor={d.marca.lema} maxLength={80} placeholder="Calzado de autor · Monterrey" onCambio={(lema) => marca({ lema })} />
              <Campo className="sm:col-span-2" etiqueta="Mensaje de la barra superior" valor={d.anuncio} maxLength={90} placeholder="Envíos a todo México" onCambio={(anuncio) => cambiar({ anuncio })} />
            </div>
          </div>
        </section>
        <section className="m-tarjeta">
          <h2 className="mb-4">Portada</h2>
          <div className={rejilla}>
            <Campo etiqueta="Título" valor={d.portada.titulo} maxLength={90} onCambio={(titulo) => portada({ titulo })} />
            <label>
              <span className="m-lbl">Producto destacado</span>
              <select value={d.portada.productoId ?? ''} onChange={(e) => portada({ productoId: e.target.value ? Number(e.target.value) : null })}>
                <option value="">Automático (el primero de tu catálogo)</option>
                {(productos.data ?? []).filter((p) => p.visible || p.id === d.portada.productoId).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </label>
            <label className="sm:col-span-2"><span className="m-lbl">Texto</span><textarea rows={2} maxLength={200} value={d.portada.subtitulo} placeholder="Cuenta en una o dos frases qué hace especial a tu negocio." onChange={(e) => portada({ subtitulo: e.target.value })} /></label>
          </div>
        </section>
        <section className="m-tarjeta">
          <h2 className="mb-4">Contacto</h2>
          <div className={rejilla}>
            <Campo etiqueta="WhatsApp para consultas" type="tel" required valor={d.contacto.whatsapp} maxLength={20} placeholder="81 0000 0000" ayuda="Obligatorio. Aquí llegan los mensajes de “Consultar por WhatsApp”." onCambio={(whatsapp) => contacto({ whatsapp })} />
            <Campo etiqueta="Correo" type="email" valor={d.contacto.correo} maxLength={120} placeholder="hola@tu-negocio.mx" onCambio={(correo) => contacto({ correo })} />
            <Campo etiqueta="Dirección" valor={d.contacto.direccion} maxLength={160} onCambio={(direccion) => contacto({ direccion })} />
            <Campo etiqueta="Horario" valor={d.contacto.horario} maxLength={120} placeholder="Lun a sáb, 10:00 a 20:00" onCambio={(horario) => contacto({ horario })} />
            <Campo etiqueta="Instagram" valor={d.contacto.instagram} maxLength={200} placeholder="@tu-negocio" onCambio={(instagram) => contacto({ instagram })} />
            <Campo etiqueta="Facebook" valor={d.contacto.facebook} maxLength={200} placeholder="facebook.com/tu-negocio" onCambio={(facebook) => contacto({ facebook })} />
          </div>
        </section>
        <section className="m-tarjeta flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0"><h2 className="m-h2">Dirección de tu tienda</h2><p className="m-mono mt-1 text-[#3F434A] [overflow-wrap:anywhere]">{sinProtocolo(d.url)}</p><p className="m-ayuda !mt-1">Para cambiarla, contacta a ReaperSys.</p></div>
          <button type="button" className="m-boton m-chico" onClick={() => void copiar('url', d.url)}><span aria-live="polite">{copiado ? 'Copiado' : 'Copiar enlace'}</span></button>
        </section>
        {error && <p role="alert" className="m-aviso m-error">{error}</p>}
        <div className="flex justify-end"><button type="submit" className="m-boton m-negro !h-12 !px-[26px]" disabled={guardar.isPending || subiendo}>{guardar.isPending ? 'Guardando…' : 'Guardar cambios'}</button></div>
      </div>
    </form>
  );
}
