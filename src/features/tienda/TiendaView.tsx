'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { consultaDeFiltros, leerProductos, registrarEvento, type Origen } from './api';
import { Arte, TRAZOS, Trazo } from './Arte';
import { useCarrito } from './carrito';
import { CarritoLateral } from './CarritoLateral';
import { Detalle } from './Detalle';
import { Finalizar, type PedidoHecho } from './Finalizar';
import { dinero, enlaceWhatsApp, segunTienda } from './formato';
import { Marca, Marco } from './Marco';
import { Seguimiento } from './Seguimiento';
import { Precio, Productos } from './Tarjetas';
import type { Filtros, Orden, PaginaProductos, ProductoPublico, Tienda } from './tipos';

type Vista = { nombre: 'tienda' } | { nombre: 'finalizar' } | { nombre: 'hecho'; pedido: PedidoHecho };
type Props = { origen: Origen; tienda: Tienda; filtrosIniciales: Filtros; paginaInicial: PaginaProductos; productoInicial?: ProductoPublico | null };

function beneficios(t: Tienda): [string, string][] {
  if (!t.vende) return [['Catálogo actualizado', 'Siempre al día'], ['Atención personal', 'Te asesoramos'], t.contacto.whatsapp ? ['Consultas por WhatsApp', 'Escríbenos cuando quieras'] : ['Compra en tienda', t.contacto.horario || 'Visítanos']];
  const e = t.entrega;
  const formas = [t.pago?.transferencia && 'Transferencia', t.pago?.efectivo && 'efectivo'].filter(Boolean).join(' o ');
  return [
    e?.domicilio ? ['Entrega a domicilio', e.costo === 0 ? 'Envío sin costo' : e.gratisDesde > 0 ? `Gratis desde ${dinero(e.gratisDesde)}` : `Envío ${dinero(e.costo)}`] : ['Recoge en tienda', t.contacto.horario || 'Te avisamos cuando esté listo'],
    ['Pago seguro', formas.charAt(0).toUpperCase() + formas.slice(1)],
    ['Existencias reales', 'Sincronizado con tienda'],
  ];
}

/** Números de página: todas si son pocas; si no, la primera, la última y las cercanas a la actual. */
const numerosDePagina = (actual: number, total: number) =>
  Array.from({ length: total }, (_, i) => i + 1).filter((n) => total <= 7 || n === 1 || n === total || Math.abs(n - actual) <= 1);

/** Acceso del negocio: su propio panel (Tienda virtual) o el inicio de sesión del punto de venta (Combinada). */
function EnlaceAdministracion({ tienda, preview, className, children }: { tienda: Tienda; preview: boolean; className: string; children: ReactNode }) {
  const discreto = className === 't-admin-discreto';
  return (
    <Link href={tienda.administracion === 'pos' ? '/pos/login' : `/tienda/${tienda.slug}/admin`} prefetch={false} rel="nofollow" className={className} onClick={(e) => preview && e.preventDefault()}>
      {discreto && <Trazo d={TRAZOS.candado} tamano={12} />}
      {children}
    </Link>
  );
}

function Redes({ contacto: c }: { contacto: Tienda['contacto'] }) {
  const enlaces = [
    c.correo && { texto: c.correo, href: `mailto:${c.correo}` },
    c.instagram && { texto: 'Instagram', href: `https://www.instagram.com/${c.instagram}` },
    c.facebook && { texto: 'Facebook', href: `https://www.facebook.com/${c.facebook}` },
  ].filter((e) => !!e);
  if (enlaces.length === 0) return null;
  return (
    <p className="t-redes">
      {enlaces.map((e) => <a key={e.texto} href={e.href} {...(e.href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{e.texto}</a>)}
    </p>
  );
}

export function TiendaView({ origen, tienda, filtrosIniciales, paginaInicial, productoInicial }: Props) {
  const { slug, preview } = origen;
  const router = useRouter();
  const carrito = useCarrito(origen);
  const [vista, setVista] = useState<Vista>({ nombre: 'tienda' });
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [texto, setTexto] = useState(filtrosIniciales.q);
  const [pagina, setPagina] = useState(paginaInicial);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState<ProductoPublico | null>(productoInicial ?? null);
  const [verCarrito, setVerCarrito] = useState(false);
  const coleccion = useRef<HTMLElement>(null);

  const cambiar = useCallback((cambios: Partial<Filtros>) => setFiltros((f) => ({ ...f, pagina: 1, ...cambios })), []);

  // La búsqueda espera a que se deje de escribir.
  useEffect(() => {
    const q = texto.trim();
    if (q === filtros.q) return;
    const t = setTimeout(() => cambiar({ q }), 350);
    return () => clearTimeout(t);
  }, [texto, filtros.q, cambiar]);

  // Una visita por pestaña. Solo suma al contador del día: no identifica a nadie.
  useEffect(() => {
    if (preview) return;
    const clave = `tienda-visita:${slug}`;
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, '1');
    } catch {
      // Sin almacenamiento se cuenta cada carga.
    }
    registrarEvento({ slug }, 'visita');
  }, [slug, preview]);

  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    if (!preview) window.history.replaceState(null, '', `${window.location.pathname}${consultaDeFiltros(filtros)}`);
    const control = new AbortController();
    setCargando(true);
    leerProductos({ slug, preview }, filtros, control.signal)
      .then((p) => {
        setPagina(p);
        setError('');
      })
      .catch((err) => {
        if (!control.signal.aborted) setError(err instanceof Error ? err.message : 'No pudimos cargar los productos.');
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });
    return () => control.abort();
  }, [filtros, slug, preview]);

  const productos = useMemo(() => pagina.productos.map((p) => segunTienda(p, tienda)), [pagina, tienda]);
  const destacado = tienda.destacado && segunTienda(tienda.destacado, tienda);
  const detalle = abierto && segunTienda(abierto, tienda);
  const whatsapp = enlaceWhatsApp(tienda);
  const cuantos = carrito.lineas.length;
  const vacia = tienda.categorias.length === 0;
  const enTienda = vista.nombre === 'tienda' || !tienda.vende;

  const irA = (v: Vista) => {
    setVista(v);
    setVerCarrito(false);
    window.scrollTo({ top: 0 });
  };
  const ver = (p: ProductoPublico) => {
    setAbierto(p);
    if (!preview) {
      const u = new URL(window.location.href);
      u.searchParams.set('producto', String(p.id));
      window.history.replaceState(null, '', u);
    }
  };
  const cerrarDetalle = () => {
    setAbierto(null);
    if (!preview) {
      const u = new URL(window.location.href);
      u.searchParams.delete('producto');
      window.history.replaceState(null, '', u);
    }
  };
  const paginar = (n: number) => {
    setFiltros((f) => ({ ...f, pagina: n }));
    coleccion.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Marco tienda={tienda}>
      <div className="t-anuncio" data-vacio={!tienda.anuncio || undefined}>
        {tienda.anuncio}
        <EnlaceAdministracion tienda={tienda} preview={Boolean(preview)} className="t-admin-discreto">ADMINISTRACIÓN</EnlaceAdministracion>
      </div>
      <header className="t-encabezado">
        <div className="t-ancho">
          <button type="button" className="t-marca" onClick={() => irA({ nombre: 'tienda' })}><Marca tienda={tienda} /></button>
          {enTienda && (
            <label className="t-buscador">
              <Trazo d={TRAZOS.lupa} tamano={17} />
              <span className="sr-only">Buscar en el catálogo</span>
              <input type="search" value={texto} maxLength={80} placeholder="Busca en el catálogo…" onChange={(e) => setTexto(e.target.value)} />
            </label>
          )}
          <div className="t-acciones">
            {tienda.vende ? (
              <button type="button" className="t-boton t-linea" onClick={() => setVerCarrito(true)}>
                <span className="sr-only">Abrir carrito</span>
                <Trazo d={TRAZOS.bolsa} tamano={19} grosor={1.8} />
                <span className="t-escritorio">{dinero(carrito.subtotal)}</span>
                {cuantos > 0 && <span className="t-globo">{cuantos}<span className="sr-only"> {cuantos === 1 ? 'producto' : 'productos'}</span></span>}
              </button>
            ) : (
              whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="t-boton t-lleno">
                  <span className="sr-only">WhatsApp</span>
                  <Trazo d={TRAZOS.whatsapp} grosor={1.8} />
                  <span className="t-escritorio">Contáctanos</span>
                </a>
              )
            )}
          </div>
        </div>
      </header>

      {enTienda && (
        <>
          <section className="t-portada">
            <div className="t-ancho">
              <div className="t-portada-texto">
                <p>{tienda.portada.overline || tienda.marca.lema}</p>
                <h1>{tienda.portada.titulo || tienda.marca.nombre}</h1>
                {tienda.portada.subtitulo && <p className="t-portada-sub">{tienda.portada.subtitulo}</p>}
                <div className="t-portada-botones">
                  <a href="#catalogo" className="t-boton t-lleno">Explorar catálogo</a>
                  {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="t-boton t-claro">Atención por WhatsApp</a>}
                </div>
              </div>
              {destacado && (
                <div className="t-portada-arte">
                  <button type="button" onClick={() => ver(destacado)}>
                    <span className="t-portada-imagen">
                      <Arte producto={destacado} tamano={140} grosor={0.9} detalle prioridad color="var(--t-acento-portada)" />
                      <span aria-hidden className="t-brillo" />
                    </span>
                    <span className="t-portada-pie">
                      <span><small>DESTACADO</small><span className="t-serif">{destacado.nombre}</span></span>
                      <span className="[&_*]:text-(--t-portada-tinta)"><Precio p={destacado} /></span>
                    </span>
                  </button>
                </div>
              )}
            </div>
          </section>
          <div className="t-beneficios">
            <div className="t-ancho">
              {beneficios(tienda).map(([a, b]) => (
                <div key={a}>
                  <span aria-hidden className="t-rombo" />
                  <span><span className="block text-sm font-semibold">{a}</span><span className="t-tenue block text-[13px]">{b}</span></span>
                </div>
              ))}
            </div>
          </div>

          <main id="catalogo" ref={coleccion} className="t-ancho t-catalogo">
            {vacia ? (
              <div className="t-pronto">
                <span aria-hidden className="t-pronto-sello"><span className="t-rombo" /></span>
                <p className="t-antetitulo">Nuestro catálogo</p>
                <h2>Muy pronto</h2>
                <p className="t-tenue">Estamos preparando cada producto con cuidado. Vuelve en unos días{whatsapp ? ' o escríbenos para conocer las novedades antes que nadie' : ''}.</p>
                {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="t-boton t-contorno"><Trazo d={TRAZOS.whatsapp} grosor={1.8} /> Escríbenos por WhatsApp</a>}
              </div>
            ) : (
              <>
                <div className="t-catalogo-cabeza">
                  <div>
                    <p className="t-antetitulo">Colección</p>
                    <h2>{filtros.cat || (tienda.vende ? 'Todos los productos' : 'Nuestro catálogo')}</h2>
                  </div>
                  <div className="t-filtros">
                    {tienda.showStock && <label className="t-filtro"><input type="checkbox" checked={filtros.disponibles} onChange={(e) => cambiar({ disponibles: e.target.checked })} />Solo disponibles</label>}
                    {tienda.showPrices && (
                      <label className="t-filtro t-tenue">
                        Ordenar
                        <select value={filtros.orden} onChange={(e) => cambiar({ orden: e.target.value as Orden })}>
                          <option value="rel">Destacados</option>
                          <option value="asc">Menor precio</option>
                          <option value="desc">Mayor precio</option>
                        </select>
                      </label>
                    )}
                  </div>
                </div>
                <div className="t-categorias" role="group" aria-label="Categorías">
                  {['', ...tienda.categorias].map((c) => <button key={c} type="button" aria-pressed={filtros.cat === c} onClick={() => cambiar({ cat: c })}>{c || 'Todos'}</button>)}
                </div>
                <p className="t-tenue mt-3.5 text-[13px]" role="status">{pagina.total} {pagina.total === 1 ? 'producto' : 'productos'}</p>
                {error && <p role="alert" className="t-error mt-4">{error}</p>}
                <div className={cargando ? 't-cargando' : undefined} aria-busy={cargando}>
                  {productos.length === 0 ? (
                    <div className="t-vacio">
                      <p className="t-serif text-[26px]">Sin resultados</p>
                      <p className="t-tenue mt-1.5 text-sm">Prueba con otra palabra o cambia de categoría.</p>
                    </div>
                  ) : (
                    <Productos tienda={tienda} productos={productos} carrito={carrito} onVer={ver} />
                  )}
                </div>
                {pagina.paginas > 1 && (
                  <nav aria-label="Páginas" className="t-paginas">
                    {numerosDePagina(pagina.pagina, pagina.paginas).map((n) => <button key={n} type="button" aria-label={`Página ${n}`} aria-current={n === pagina.pagina ? 'page' : undefined} onClick={() => paginar(n)}>{n}</button>)}
                  </nav>
                )}
              </>
            )}
          </main>
          <footer className="t-pie">
            <div className="t-ancho">
              <div>
                <p className="t-serif text-[22px]">{tienda.marca.nombre}</p>
                <p className="t-tenue mt-1 text-[13px]">{[tienda.contacto.direccion, tienda.contacto.horario].filter(Boolean).join(' · ')}</p>
                <Redes contacto={tienda.contacto} />
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <EnlaceAdministracion tienda={tienda} preview={Boolean(preview)} className="t-boton t-linea"><Trazo d={TRAZOS.candado} tamano={14} color="var(--t-acento-trazo)" /> Administración</EnlaceAdministracion>
                <p className="t-tenue text-xs tracking-[0.16em]">TIENDA EN LÍNEA POR REAPERSYS</p>
              </div>
            </div>
          </footer>
          {tienda.vende && cuantos > 0 && (
            <div className="t-barra-carrito">
              <button type="button" className="t-boton t-lleno t-grande" onClick={() => setVerCarrito(true)}>
                <span>Ver carrito · {cuantos} {cuantos === 1 ? 'producto' : 'productos'}</span>
                <span>{dinero(carrito.subtotal)}</span>
              </button>
            </div>
          )}
        </>
      )}

      {!enTienda && vista.nombre === 'finalizar' && (
        <Finalizar
          origen={origen}
          tienda={tienda}
          carrito={carrito}
          onVolver={() => irA({ nombre: 'tienda' })}
          onHecho={(pedido) => {
            carrito.vaciar();
            irA({ nombre: 'hecho', pedido });
            // Al recargar o guardar la página se abre el seguimiento de este pedido.
            if (!preview) window.history.replaceState(null, '', `/tienda/${slug}/pedido/${pedido.folio}?token=${pedido.token}`);
          }}
        />
      )}
      {!enTienda && vista.nombre === 'hecho' && (
        <Seguimiento
          origen={origen}
          tienda={tienda}
          folio={vista.pedido.folio}
          token={vista.pedido.token}
          inicial={vista.pedido.seguimiento}
          aviso={vista.pedido.aviso}
          nuevo
          onOtro={() => {
            if (preview) irA({ nombre: 'tienda' });
            else router.push(`/tienda/${slug}`);
          }}
        />
      )}

      {detalle && (
        <Detalle
          key={detalle.id}
          tienda={tienda}
          producto={detalle}
          carrito={carrito}
          onCerrar={cerrarDetalle}
          onConsulta={() => registrarEvento({ slug, preview }, 'consulta', detalle.id)}
          onAgregado={() => {
            cerrarDetalle();
            setVerCarrito(true);
          }}
        />
      )}
      {verCarrito && tienda.vende && <CarritoLateral tienda={tienda} carrito={carrito} onCerrar={() => setVerCarrito(false)} onFinalizar={() => irA({ nombre: 'finalizar' })} />}
    </Marco>
  );
}
