'use client';

import { Arte } from './Arte';
import type { Carrito } from './carrito';
import { dinero, porUnidad, textoUnidad } from './formato';
import { Contador } from './Tarjetas';
import type { Tienda } from './tipos';
import { BotonCerrar, Ventana } from './Ventana';

export function CarritoLateral({ tienda, carrito, onCerrar, onFinalizar }: { tienda: Tienda; carrito: Carrito; onCerrar: () => void; onFinalizar: () => void }) {
  const { lineas, subtotal } = carrito;
  const meta = tienda.entrega?.domicilio && tienda.entrega.costo > 0 ? tienda.entrega.gratisDesde : 0;
  return (
    <Ventana titulo="Carrito" className="t-cajon" onCerrar={onCerrar}>
      <div className="flex items-center justify-between border-b p-[22px]" style={{ borderColor: 'var(--t-linea)' }}>
        <h2 className="text-[30px] leading-none">Tu carrito</h2>
        <BotonCerrar onClick={onCerrar} />
      </div>
      <div className="t-cajon-lineas">
        {lineas.length === 0 && <p className="t-tenue my-12 text-center">Tu carrito está vacío.</p>}
        {lineas.map((l) => (
          <div key={l.clave} className="t-cajon-linea">
            <span className="t-mosaico"><Arte producto={l.producto} tamano={30} grosor={1.2} /></span>
            <div className="min-w-0 grow">
              <p className="t-serif text-[19px] leading-[1.1]">{l.producto.nombre}</p>
              <p className="t-tenue mt-1 text-xs">{Object.values(l.elegidas).join(' · ') || textoUnidad(l.producto)}</p>
              <p className="t-tenue mt-0.5 text-xs">{dinero(l.precio)}{porUnidad(l.producto) || ' c/u'}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-sm font-semibold">{dinero(l.importe)}</span>
              <Contador p={l.producto} cantidad={l.cantidad} onCambiar={(n) => carrito.fijar(l.producto, l.elegidas, n)} />
            </div>
          </div>
        ))}
      </div>
      <div className="border-t px-[22px] pb-[22px] pt-[18px]" style={{ borderColor: 'var(--t-linea)' }}>
        {meta > 0 && (
          <>
            <p className="t-tenue text-[13px]">{subtotal >= meta ? 'Tu envío no tiene costo' : `Te faltan ${dinero(meta - subtotal)} para envío sin costo`}</p>
            <div className="mb-4 mt-2 h-[3px] overflow-hidden rounded-sm" style={{ background: 'var(--t-linea)' }}>
              <div className="h-full transition-[width] duration-300" style={{ width: `${Math.min(100, (subtotal / meta) * 100)}%`, background: 'var(--t-acento-trazo)' }} />
            </div>
          </>
        )}
        <div className="flex justify-between text-lg font-semibold"><span>Subtotal</span><span>{dinero(subtotal)}</span></div>
        {lineas.length > 0 && <button type="button" className="t-boton t-lleno t-grande mt-4" onClick={onFinalizar}>Finalizar pedido</button>}
      </div>
    </Ventana>
  );
}
