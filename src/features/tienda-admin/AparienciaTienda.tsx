'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TarjetaDistribucion, TarjetaEstilo, VistaPreviaTienda, type Apariencia } from '@/features/marfil/Apariencia';
import { Interruptor } from '@/features/marfil/piezas';
import { mensajeDe, type AparienciaPanel } from './api';
import { useCambio, usePanel } from './contexto';
import { Cargando, Encabezado, Falla } from './Encabezado';

const GUARDAR_MS = 800;

export function AparienciaTienda() {
  const { api } = usePanel();
  const { data, error, refetch } = useQuery({ queryKey: ['apariencia'], queryFn: api.apariencia, staleTime: Infinity });
  if (error) return <Falla mensaje={mensajeDe(error)} reintentar={() => void refetch()} />;
  return data ? <Formulario inicial={data} /> : <Cargando />;
}

function Formulario({ inicial }: { inicial: AparienciaPanel }) {
  const { api, avisar, fallar } = usePanel();
  const consultas = useQueryClient();
  const [{ pendientes, ...valor }, setValor] = useState(inicial);
  const reloj = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Último borrador sin mandar: se envía también al cambiar de sección. */
  const porGuardar = useRef<Apariencia | null>(null);

  const guardarBorrador = useCallback(async () => {
    const borrador = porGuardar.current;
    if (!borrador) return;
    porGuardar.current = null;
    try {
      consultas.setQueryData(['apariencia'], await api.guardarApariencia(borrador));
    } catch (err) {
      fallar(mensajeDe(err));
    }
  }, [api, consultas, fallar]);
  useEffect(() => () => {
    clearTimeout(reloj.current);
    void guardarBorrador();
  }, [guardarBorrador]);

  const cambiar = (cambios: Partial<Apariencia>) => {
    const nuevo = { ...valor, ...cambios };
    setValor({ ...nuevo, pendientes: true });
    porGuardar.current = nuevo;
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => void guardarBorrador(), GUARDAR_MS);
  };
  const publicar = useCambio({
    mutationFn: () => {
      clearTimeout(reloj.current);
      porGuardar.current = null;
      return api.publicarApariencia(valor);
    },
    onSuccess: (r) => {
      setValor(r);
      consultas.setQueryData(['apariencia'], r);
      avisar('Cambios publicados en tu tienda');
    },
  });

  return (
    <div className="m-entra">
      <Encabezado ante="Diseño" titulo="Apariencia" texto="La vista previa cambia al instante. Tus clientes lo verán al publicar.">
        <span role="status" className="text-[13px] text-[#80622F]">{pendientes && 'Cambios sin publicar'}</span>
        <button type="button" className="m-boton m-negro" disabled={publicar.isPending} onClick={() => publicar.mutate(undefined)}>{publicar.isPending ? 'Publicando…' : 'Publicar cambios'}</button>
      </Encabezado>
      <div className="mt-[22px] grid items-start gap-5 min-[1180px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <TarjetaDistribucion valor={valor} onCambio={cambiar} />
          <TarjetaEstilo valor={valor} onCambio={cambiar} />
          <section className="m-tarjeta"><Interruptor titulo="Mostrar precios" ayuda="Apagado: “Precio a consultar”." valor={valor.showPrices} onCambio={(showPrices) => cambiar({ showPrices })} /></section>
        </div>
        {/* El logo y los textos salen de los datos guardados: el panel solo manda la apariencia. */}
        <VistaPreviaTienda config={valor} negocioId={0} pedirToken={api.tokenVistaPrevia} />
      </div>
    </div>
  );
}
