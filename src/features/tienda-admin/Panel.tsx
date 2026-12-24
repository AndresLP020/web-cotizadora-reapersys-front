'use client';

import './panel.css';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Icono, ICONOS, Sello } from '@/features/marfil/piezas';
import { cerrarSesion, crearCliente, ErrorPanel, leerSesion, mensajeDe, rutaAcceso, urlFoto } from './api';
import { AparienciaTienda } from './AparienciaTienda';
import { Categorias } from './Categorias';
import { ContextoPanel, type Seccion } from './contexto';
import { Datos } from './Datos';
import { Inicio } from './Inicio';
import { Productos } from './Productos';

const SECCIONES: { id: Seccion; nombre: string; corto: string; icono: string }[] = [
  { id: 'inicio', nombre: 'Inicio', corto: 'Inicio', icono: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  { id: 'productos', nombre: 'Productos', corto: 'Productos', icono: 'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10' },
  { id: 'categorias', nombre: 'Categorías', corto: 'Categorías', icono: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z' },
  { id: 'apariencia', nombre: 'Apariencia', corto: 'Apariencia', icono: 'M12 3a9 9 0 1 0 0 18c1 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-3 3-5c0-4-4-7-9-7z M7.5 11h.01 M10 7h.01 M15 7h.01' },
  { id: 'negocio', nombre: 'Datos del negocio', corto: 'Negocio', icono: 'M4 9l1-5h14l1 5c0 2-2 3-4 3s-4-1-4-3c0 2-2 3-4 3S4 11 4 9z M5 12v8h14v-8 M10 20v-5h4v5' },
];
const SALIR = 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10';
const AVISO_SIN_GUARDAR = 'Tienes cambios sin guardar. ¿Salir de todas formas?';

const alCambiarHash = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};
const seccionActual = (): Seccion => SECCIONES.find((s) => `#${s.id}` === window.location.hash)?.id ?? 'inicio';

const crearConsultas = () =>
  new QueryClient({
    // Un 4xx no se arregla repitiéndolo.
    defaultOptions: { queries: { staleTime: 30_000, retry: (n, err) => n < 2 && !(err instanceof ErrorPanel && err.status < 500) } },
  });

export function Panel({ slug }: { slug: string }) {
  const [consultas] = useState(crearConsultas);
  const router = useRouter();
  const hay = useSyncExternalStore(() => () => undefined, () => Boolean(leerSesion(slug)), () => false);
  useEffect(() => {
    if (!leerSesion(slug)) router.replace(rutaAcceso(slug));
  }, [slug, router]);
  if (!hay) return <div className="min-h-dvh bg-[#F6F4EF]" />;
  return (
    <QueryClientProvider client={consultas}>
      <Contenido slug={slug} />
    </QueryClientProvider>
  );
}

function Contenido({ slug }: { slug: string }) {
  const router = useRouter();
  const api = useMemo(() => crearCliente(slug), [slug]);
  const seccion = useSyncExternalStore(alCambiarHash, seccionActual, () => 'inicio' as const);
  const [aviso, setAviso] = useState<{ texto: string; error: boolean } | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendiente = useRef(false);
  const principal = useRef<HTMLElement>(null);
  const { data: inicio, error, refetch } = useQuery({ queryKey: ['inicio'], queryFn: api.inicio });

  const mostrar = useCallback((texto: string, esError: boolean) => {
    setAviso({ texto, error: esError });
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setAviso(null), esError ? 6000 : 2800);
  }, []);
  const contexto = useMemo(
    () => ({ slug, api, avisar: (t: string) => mostrar(t, false), fallar: (t: string) => mostrar(t, true), marcarPendiente: (p: boolean) => { pendiente.current = p; } }),
    [slug, api, mostrar]
  );

  useEffect(() => {
    const alCerrar = (e: BeforeUnloadEvent) => pendiente.current && e.preventDefault();
    window.addEventListener('beforeunload', alCerrar);
    return () => window.removeEventListener('beforeunload', alCerrar);
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [seccion]);

  const ir = (s: Seccion) => {
    if (s === seccion || (pendiente.current && !window.confirm(AVISO_SIN_GUARDAR))) return;
    pendiente.current = false;
    window.location.assign(`#${s}`);
    principal.current?.focus({ preventScroll: true });
  };
  const salir = () => {
    if (pendiente.current && !window.confirm(AVISO_SIN_GUARDAR)) return;
    pendiente.current = false;
    cerrarSesion(slug);
    router.replace(rutaAcceso(slug));
  };

  if (error) {
    return (
      <div className="marfil flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#F6F4EF] p-6 text-center">
        <h1 className="text-4xl">No pudimos abrir tu panel</h1>
        <p role="alert" className="m-tenue">{mensajeDe(error)}</p>
        <button type="button" className="m-boton m-negro" onClick={() => void refetch()}>Reintentar</button>
      </div>
    );
  }
  if (!inicio) return <div className="marfil flex min-h-dvh items-center justify-center bg-[#F6F4EF]"><p role="status" className="m-tenue">Abriendo tu panel…</p></div>;

  const { marca } = inicio.negocio;
  const logo = marca.logoUrl && urlFoto(marca.logoUrl);
  const totalProductos = inicio.productos.visibles + inicio.productos.ocultos;
  const { nombre, usuario } = inicio.usuario;
  const iniciales = nombre.split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join('').toUpperCase();
  const enlace = (s: (typeof SECCIONES)[number]) => ({
    href: `#${s.id}`,
    'aria-current': s.id === seccion ? ('page' as const) : undefined,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      ir(s.id);
    },
  });

  return (
    <ContextoPanel.Provider value={contexto}>
      <div className="marfil p-panel">
        <div className="p-lateral m-oscuro">
          <div className="flex items-center gap-3 px-2">
            <Sello nombre={marca.nombre} logo={logo} />
            <span className="min-w-0"><span className="m-serif block truncate text-2xl leading-none">{marca.nombre}</span><span className="mt-1 block text-[11px] tracking-[0.16em] text-[#9EA1A8]">TIENDA VIRTUAL</span></span>
          </div>
          <Link href={`/tienda/${slug}`} target="_blank" className="p-ver">Ver mi tienda<Icono d={ICONOS.salir} tamano={13} grosor={2} color="#E6CC98" /></Link>
          <p className="mx-3 mt-[26px] mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#8F939B]">CATÁLOGO</p>
          <nav aria-label="Administración de la tienda" className="p-nav">
            {SECCIONES.map((s) => (
              <a key={s.id} {...enlace(s)}>
                <Icono d={s.icono} grosor={1.7} />
                <span className="flex-1">{s.nombre}</span>
                {s.id === 'productos' && <span className="rounded-full bg-[#2A2D33] px-2 py-0.5 text-[11px] font-semibold text-[#D8D5CE]">{totalProductos}</span>}
              </a>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl border border-[#25282E] bg-[#17191D] p-3.5">
            <p className="text-[11px] tracking-[0.16em] text-[#9EA1A8]">PLAN</p>
            <p className="mt-1 font-semibold">Tienda virtual</p>
            <p className="mt-1.5 text-xs leading-normal text-[#9EA1A8]">Catálogo de exhibición. Sin inventario ni cobros en línea.</p>
          </div>
          <div className="mt-3 flex items-center gap-2.5 p-2">
            <span aria-hidden className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#2A2D33] text-[13px] font-semibold">{iniciales}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{nombre}</span><span className="block truncate text-xs text-[#9EA1A8]">{usuario}</span></span>
            <button type="button" aria-label="Cerrar sesión" title="Cerrar sesión" className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#9EA1A8] hover:text-white" onClick={salir}><Icono d={SALIR} tamano={17} /></button>
          </div>
        </div>

        <div className="p-contenido">
          <div className="p-superior m-oscuro">
            <div className="flex items-center gap-2.5">
              <Sello nombre={marca.nombre} logo={logo} tamano={36} />
              <span className="m-serif min-w-0 flex-1 truncate text-[21px]">{marca.nombre}</span>
              <Link href={`/tienda/${slug}`} target="_blank" className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#2E3138] px-3 text-xs font-semibold">Ver tienda<Icono d={ICONOS.salir} tamano={12} grosor={2} color="#E6CC98" /></Link>
              <button type="button" aria-label="Cerrar sesión" className="flex h-9 w-9 shrink-0 items-center justify-center text-[#A9ACB3]" onClick={salir}><Icono d={SALIR} tamano={17} /></button>
            </div>
            <nav aria-label="Secciones" className="p-pestanas">
              {SECCIONES.map((s) => <a key={s.id} {...enlace(s)}>{s.corto}</a>)}
            </nav>
          </div>
          <main ref={principal} tabIndex={-1} className="!outline-none">
            {seccion === 'inicio' && <Inicio datos={inicio} ir={ir} />}
            {seccion === 'productos' && <Productos />}
            {seccion === 'categorias' && <Categorias />}
            {seccion === 'apariencia' && <AparienciaTienda />}
            {seccion === 'negocio' && <Datos />}
          </main>
        </div>
        <div role={aviso?.error ? 'alert' : 'status'}>
          {aviso && <div className="p-toast"><span aria-hidden style={aviso.error ? { background: '#FDA29B' } : undefined}>{aviso.error ? '!' : '✓'}</span>{aviso.texto}</div>}
        </div>
      </div>
    </ContextoPanel.Provider>
  );
}
