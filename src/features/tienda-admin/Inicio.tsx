'use client';

import { TarjetaTienda } from '@/features/marfil/piezas';
import { dinero } from '@/features/tienda/formato';
import { urlFoto, type InicioPanel } from './api';
import { usePanel, type Seccion } from './contexto';
import { Encabezado } from './Encabezado';

const PASOS: { clave: keyof InicioPanel['pasos']; texto: string; va: Seccion }[] = [
  { clave: 'logo', texto: 'Sube tu logo', va: 'negocio' },
  { clave: 'productos', texto: 'Agrega al menos 5 productos', va: 'productos' },
  { clave: 'estilo', texto: 'Elige el estilo de tu tienda', va: 'apariencia' },
  { clave: 'whatsapp', texto: 'Agrega tu WhatsApp para consultas', va: 'negocio' },
  { clave: 'redes', texto: 'Agrega tus redes sociales', va: 'negocio' },
];

export function Inicio({ datos: d, ir }: { datos: InicioPanel; ir: (s: Seccion) => void }) {
  const { slug } = usePanel();
  const hechos = PASOS.filter((p) => d.pasos[p.clave]).length;
  const metricas = [
    { nombre: 'Productos visibles', valor: d.productos.visibles, nota: `${d.productos.ocultos} ${d.productos.ocultos === 1 ? 'oculto' : 'ocultos'}` },
    { nombre: 'Categorías', valor: d.categorias, nota: 'Pestañas de tu tienda' },
    { nombre: 'Visitas a tu tienda', valor: d.visitas, nota: 'Últimos 7 días' },
    { nombre: 'Consultas por WhatsApp', valor: d.consultas, nota: 'Últimos 7 días' },
  ];
  return (
    <div className="m-entra">
      <Encabezado ante="Tu tienda" titulo={`Hola, ${d.usuario.nombre.split(/\s+/)[0]}`} texto="Esto es lo que ven tus clientes hoy y lo que falta para completar tu catálogo." />
      <div className="mt-6 flex flex-col gap-[18px] xl:flex-row">
        <TarjetaTienda url={d.url} slug={slug} publicada className="min-w-0 xl:flex-[1.4_1_0]" />
        <section className="m-tarjeta min-w-0 xl:flex-1">
          <div className="flex items-baseline justify-between"><h2 className="m-h2">Completa tu tienda</h2><span className="text-[13px] font-semibold text-[#80622F]">{hechos} de 5</span></div>
          <div role="progressbar" aria-label="Avance de tu tienda" aria-valuenow={hechos} aria-valuemin={0} aria-valuemax={5} className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#EFECE5]"><div className="h-full rounded-full bg-gradient-to-r from-[#B08D57] to-[#E6CC98]" style={{ width: `${hechos * 20}%` }} /></div>
          <ul className="mt-3">
            {PASOS.map((p) => {
              const hecho = d.pasos[p.clave];
              return (
                <li key={p.clave} className="border-b border-[#F1EEE8] last:border-none">
                  <button type="button" className={`flex min-h-10 w-full items-center gap-3 py-[9px] text-left ${hecho ? 'text-[#5D6168]' : ''}`} onClick={() => ir(p.va)}>
                    <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] text-[11px] text-white ${hecho ? 'border-[#B08D57] bg-[#B08D57]' : 'border-[#A39D8F]'}`}>{hecho && '✓'}</span>
                    <span className="flex-1">{p.texto}</span>
                    {hecho ? <span className="sr-only">Listo</span> : <span className="text-xs font-semibold text-[#80622F]">Completar</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <div className="mt-[18px] grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {metricas.map((m) => (
          <div key={m.nombre} className="m-tarjeta !px-5 !py-[18px]"><p className="m-tenue text-xs">{m.nombre}</p><p className="m-serif mt-2 text-[40px] leading-none">{m.valor.toLocaleString('es-MX')}</p><p className="m-tenue mt-1.5 text-xs">{m.nota}</p></div>
        ))}
      </div>
      <section className="m-tarjeta mt-[18px]">
        <div className="m-fila"><h2 className="m-h2">Productos más consultados por WhatsApp</h2><button type="button" className="m-boton m-chico" onClick={() => ir('productos')}>Ver productos</button></div>
        {d.masConsultados.length === 0 ? (
          <p className="m-tenue mt-3">Aún no hay consultas esta semana. Comparte tu tienda y aquí verás qué productos interesan más.</p>
        ) : (
          <ul className="mt-2.5">
            {d.masConsultados.map((p) => (
              <li key={p.id} className="flex items-center gap-3.5 border-b border-[#F1EEE8] py-2.5 last:border-none">
                {/* eslint-disable-next-line @next/next/no-img-element -- la sirve la API ya reducida */}
                <span className="p-foto !h-12 !w-12 !rounded-xl !text-xl">{p.imagen ? <img src={urlFoto(p.imagen)} alt="" /> : p.nombre.charAt(0).toUpperCase()}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{p.nombre}</span><span className="m-tenue block text-xs">{p.categoria} · {dinero(p.precio)}</span></span>
                <span className="text-[13px] font-semibold whitespace-nowrap">{p.consultas} {p.consultas === 1 ? 'consulta' : 'consultas'}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
