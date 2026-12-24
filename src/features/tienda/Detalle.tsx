'use client';

/* eslint-disable @next/next/no-img-element -- las fotos las sirve la API ya reducidas */
import { useState } from 'react';
import { urlImagen } from './api';
import { Arte, TRAZOS, Trazo } from './Arte';
import type { Carrito } from './carrito';
import { dinero, disponibilidad, enlaceWhatsApp, extraDe, maximo, mensajeConsulta, porUnidad, redondear, textoCantidad, textoUnidad, type Elegidas } from './formato';
import { PrecioAnterior } from './Tarjetas';
import type { ProductoPublico, Tienda } from './tipos';
import { BotonCerrar, Ventana } from './Ventana';

type Props = { tienda: Tienda; producto: ProductoPublico; carrito: Carrito; onCerrar: () => void; onAgregado: () => void; onConsulta: () => void };

export function Detalle({ tienda, producto: p, carrito, onCerrar, onAgregado, onConsulta }: Props) {
  const [elegidas, setElegidas] = useState<Elegidas>(() => Object.fromEntries(p.opciones.filter((g) => g.obligatorio && g.opciones[0]).map((g) => [g.etiqueta, g.opciones[0]!.etiqueta])));
  const [cantidad, setCantidad] = useState(p.paso);
  const [foto, setFoto] = useState(0);

  const precio = p.precio === null ? null : redondear(p.precio + extraDe(p, elegidas), 2);
  const estado = disponibilidad(p);
  const whatsapp = enlaceWhatsApp(tienda, mensajeConsulta(p, elegidas));
  const enCarrito = carrito.lineas.reduce((s, l) => (l.producto.id === p.id ? s + l.cantidad : s), 0);
  const tope = redondear(maximo(p) - enCarrito);

  const elegir = (grupo: string, opcion: string, obligatorio: boolean) =>
    setElegidas((prev) => {
      if (prev[grupo] !== opcion || obligatorio) return { ...prev, [grupo]: opcion };
      return Object.fromEntries(Object.entries(prev).filter(([k]) => k !== grupo));
    });

  const textoEstado = { desconocida: '', disponible: 'Disponible', pocas: `Últimas ${textoCantidad(p.unidad, p.existencia ?? 0)}`, bajoPedido: 'Disponible bajo pedido', agotado: 'Sin existencia por ahora' }[estado];
  const colorEstado = { disponible: 'var(--t-ok-tinta)', pocas: 'var(--t-aviso-tinta)' }[estado as string] ?? 'var(--t-tenue)';
  const actual = p.imagenes[foto];

  return (
    <Ventana titulo={p.nombre} className="t-detalle" onCerrar={onCerrar}>
      <div className="t-detalle-arte">
        <div className="t-mosaico">
          {actual ? <img className="t-foto" src={urlImagen(actual.detalle)} alt={`${p.nombre}${p.imagenes.length > 1 ? `, imagen ${foto + 1} de ${p.imagenes.length}` : ''}`} /> : <Arte producto={p} tamano={150} grosor={0.8} />}
        </div>
        {p.imagenes.length > 1 && (
          <div className="t-miniaturas">
            {p.imagenes.map((img, i) => (
              <button key={img.miniatura} type="button" aria-label={`Ver imagen ${i + 1}`} aria-pressed={i === foto} onClick={() => setFoto(i)}>
                <img className="t-foto" src={urlImagen(img.miniatura)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="t-detalle-datos">
        <div className="flex items-start justify-between gap-2.5">
          <span className="t-antetitulo pt-3">{p.categoria}{p.etiqueta && <span className="t-tenue"> · {p.etiqueta}</span>}</span>
          <BotonCerrar onClick={onCerrar} />
        </div>
        <h2 className="mt-2.5 text-[38px] leading-[1.05]" style={{ overflowWrap: 'anywhere' }}>{p.nombre}</h2>
        <p className="t-tenue mt-1.5 text-sm">{textoUnidad(p)}</p>
        <p className="mt-4 text-2xl font-semibold">{precio === null ? 'Precio a consultar' : dinero(precio) + porUnidad(p)}{' '}{precio !== null && p.precioAnterior !== null && <PrecioAnterior valor={p.precioAnterior} />}</p>
        {p.descripcion && <p className="t-tenue mt-3 whitespace-pre-line leading-[1.6]">{p.descripcion}</p>}
        {p.requiereReceta && <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--t-receta)' }}>Requiere receta médica.{tienda.vende ? ' Al finalizar tu pedido te pediremos una foto.' : ''}</p>}
        {p.opciones.map((g) => (
          <div key={g.etiqueta} role="group" aria-label={g.etiqueta} className="mt-[18px]">
            <p className="mb-2.5 text-[13px] font-semibold">
              {g.etiqueta} · <span className="t-tenue font-normal">{elegidas[g.etiqueta] ?? 'Opcional'}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {g.opciones.map((o) => (
                <button key={o.etiqueta} type="button" className="t-opcion" aria-pressed={elegidas[g.etiqueta] === o.etiqueta} onClick={() => elegir(g.etiqueta, o.etiqueta, g.obligatorio)}>
                  {o.color && <span className="t-muestra" style={{ background: o.color }} />}
                  {o.etiqueta}
                  {o.precioExtra > 0 && p.precio !== null && ` (+${dinero(o.precioExtra)})`}
                </button>
              ))}
            </div>
          </div>
        ))}
        {textoEstado && <p className="mt-4 text-[13px] font-semibold" style={{ color: colorEstado }}>{textoEstado}</p>}
        <div className="min-h-5 grow" />
        {tienda.vende && precio !== null && estado !== 'agotado' && tope > 0 && (
          <div className="flex flex-wrap gap-2.5">
            <span className="t-contador" style={{ height: 56 }}>
              <button type="button" aria-label="Menos" disabled={cantidad <= p.paso} onClick={() => setCantidad(redondear(Math.max(p.paso, cantidad - p.paso)))}>−</button>
              <span aria-live="polite" style={{ minWidth: 40 }}>{textoCantidad(p.unidad, cantidad)}</span>
              <button type="button" aria-label="Más" disabled={cantidad >= tope} onClick={() => setCantidad(redondear(Math.min(tope, cantidad + p.paso)))}>+</button>
            </span>
            <button
              type="button"
              className="t-boton t-lleno grow"
              style={{ height: 56, fontSize: 15 }}
              onClick={() => {
                carrito.fijar(p, elegidas, carrito.cantidadDe(p, elegidas) + cantidad);
                onAgregado();
              }}
            >
              Agregar · {dinero(precio * cantidad)}
            </button>
          </div>
        )}
        {tienda.vende && estado !== 'agotado' && tope <= 0 && <p className="t-error">Ya tienes en tu carrito toda la existencia de este producto.</p>}
        {tienda.vende && estado === 'agotado' && <button type="button" disabled className="t-boton t-inactivo t-grande">Agotado</button>}
        {!tienda.vende && whatsapp && (
          <>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="t-boton t-lleno t-grande" onClick={onConsulta}>
              <Trazo d={TRAZOS.whatsapp} grosor={1.8} /> Consultar por WhatsApp
            </a>
            <p className="t-tenue mt-2.5 text-center text-xs">{p.opciones.length > 0 ? 'Enviamos el producto y la opción que elegiste en el mensaje.' : 'Enviamos el producto en el mensaje.'}</p>
          </>
        )}
      </div>
    </Ventana>
  );
}
