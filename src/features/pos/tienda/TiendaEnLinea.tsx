'use client';

import qrcode from 'qrcode-generator';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { preparePhoto } from '@/features/digital/tarjetas/photos';
import { ApiError, getDireccionLibre, getProductos, getTienda, getTokenVistaPrevia, publicarTienda, putTienda, subirLogoTienda, urlImagenTienda, type ConfigTienda, type EstadoConfigTienda, type Producto } from '@/features/pos/lib/api';
import { mensajeError } from '@/features/pos/lib/utils';
import { MENSAJE_BORRADOR, MENSAJE_LISTA, type MensajeBorrador } from '@/features/tienda/vista-previa';

const COLORES = [['Oro', '#B08D57'], ['Esmeralda', '#0E7C66'], ['Zafiro', '#1D4ED8'], ['Vino', '#9F1239'], ['Grafito', '#2B2F36'], ['Amatista', '#6D28D9']] as const;
const AYUDA_DISTRIBUCION = {
  cuadricula: 'Ideal para catálogos grandes: muchos productos a la vista.',
  editorial: 'Destaca tu producto estrella con un formato de revista. Ideal para marcas de moda, joyería y diseño.',
  lista: 'Información clara y rápida. Ideal para farmacias, ferreterías y refacciones.',
};
const GUARDAR_MS = 900;

const tarjeta = 'rounded-2xl border border-slate-700 bg-slate-800 p-5';
const campo = 'w-full rounded-lg bg-slate-700 border border-slate-600 px-3 py-2.5 text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500';
const opcion = (activa: boolean) => `rounded-xl border p-3 text-left transition ${activa ? 'border-emerald-400 bg-emerald-500/10' : 'border-slate-600 hover:border-slate-400'}`;

type Seccion = 'marca' | 'portada' | 'contacto' | 'entrega' | 'pago' | 'seo';

export function TiendaEnLinea() {
  const [estado, setEstado] = useState<EstadoConfigTienda | null>(null);
  const [config, setConfig] = useState<ConfigTienda | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [guardado, setGuardado] = useState<'' | 'guardando' | 'guardado'>('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [publicando, setPublicando] = useState(false);
  const [slugAviso, setSlugAviso] = useState('');
  const [subiendoLogo, setSubiendoLogo] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const publicandoRef = useRef(false);

  useEffect(() => {
    getTienda().then(
      (e) => {
        setEstado(e);
        setConfig(e.borrador);
      },
      (err) => setError(mensajeError(err))
    );
    getProductos().then(setProductos, () => setProductos([]));
    return () => clearTimeout(temporizador.current);
  }, []);

  /** Cada cambio se ve de inmediato en la vista previa y se guarda solo como borrador. */
  const cambiar = (cambios: Partial<ConfigTienda>) => {
    if (!config) return;
    const nuevo = { ...config, ...cambios };
    setConfig(nuevo);
    setAviso('');
    setGuardado('guardando');
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      if (publicandoRef.current) return;
      putTienda(nuevo).then(
        (e) => {
          setEstado(e);
          setGuardado('guardado');
          setError('');
        },
        (err) => {
          setGuardado('');
          setError(mensajeError(err));
        }
      );
    }, GUARDAR_MS);
  };
  const cambiarEn = <S extends Seccion>(seccion: S, cambios: Partial<ConfigTienda[S]>) => config && cambiar({ [seccion]: { ...config[seccion], ...cambios } } as Partial<ConfigTienda>);

  const publicar = async () => {
    if (!config) return;
    clearTimeout(temporizador.current);
    publicandoRef.current = true;
    setPublicando(true);
    setError('');
    try {
      const e = await publicarTienda(config);
      setEstado(e);
      setConfig(e.borrador);
      setGuardado('');
      setAviso(e.publicada?.enabled ? 'Cambios publicados. Tu tienda ya muestra la nueva configuración.' : 'Cambios publicados. Tu tienda está apagada.');
    } catch (err) {
      setAviso('');
      setError(mensajeError(err));
      if (!(err instanceof ApiError)) setGuardado('');
    } finally {
      publicandoRef.current = false;
      setPublicando(false);
    }
  };

  const revisarDireccion = async () => {
    if (!config) return;
    const r = await getDireccionLibre(config.slug || '-').catch(() => null);
    setSlugAviso(!r || r.libre ? '' : r.motivo ?? 'Esa dirección ya la usa otra tienda.');
  };

  const subirLogo = async (archivo: File | undefined) => {
    if (!archivo) return;
    setSubiendoLogo(true);
    try {
      const { id } = await subirLogoTienda(await preparePhoto(archivo, { maxSide: 400, transparent: true }));
      cambiarEn('marca', { logo: id });
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setSubiendoLogo(false);
    }
  };

  if (!config || !estado) return <p className={error ? 'text-red-400' : 'text-slate-400'}>{error || 'Cargando tu tienda…'}</p>;

  const vende = config.mode === 'pos' && config.showPrices;
  const enPos = config.mode === 'pos';

  return (
    <div className="space-y-5 text-white">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-orange-300">TIENDA EN LÍNEA</p>
          <h1 className="mt-1 text-2xl font-bold">Apariencia y modo de venta</h1>
          <p className="mt-1 text-sm text-slate-400">Lo que cambies aquí se ve al instante en la vista previa. Tus clientes lo verán al publicar.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span role="status" className="text-xs text-slate-400">{guardado === 'guardando' ? 'Guardando borrador…' : estado.pendientes ? 'Hay cambios sin publicar' : 'Todo publicado'}</span>
          <button type="button" disabled={publicando || subiendoLogo} onClick={() => void publicar()} className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold hover:bg-emerald-600 disabled:opacity-50">{publicando ? 'Publicando…' : 'Publicar cambios'}</button>
        </div>
      </header>
      {aviso && <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{aviso}</p>}
      {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
      {estado.publicada && <Enlace slug={estado.publicada.slug} />}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <section aria-label="Configuración" className="space-y-4">
          <div className={tarjeta}>
            <Interruptor titulo="Tienda activa" ayuda="Si la apagas, tus clientes verán “Tienda no disponible”." valor={config.enabled} onCambio={(enabled) => cambiar({ enabled })} />
          </div>

          <Bloque titulo="¿Cómo vendes en línea?">
            <div className="grid gap-2" role="group">
              <button type="button" aria-pressed={enPos} className={opcion(enPos)} onClick={() => cambiar({ mode: 'pos' })}>
                <span className="block font-semibold">Tienda con venta en línea</span>
                <span className="mt-1 block text-sm text-slate-400">Carrito, pago y existencias sincronizadas con tu inventario. Un solo catálogo.</span>
              </button>
              <button type="button" aria-pressed={!enPos} className={opcion(!enPos)} onClick={() => cambiar({ mode: 'catalogo' })}>
                <span className="block font-semibold">Catálogo digital</span>
                <span className="mt-1 block text-sm text-slate-400">Muestra tus productos y recibe consultas por WhatsApp. Sin carrito ni pagos en línea.</span>
              </button>
            </div>
          </Bloque>

          <Bloque titulo="Distribución del catálogo">
            <div className="grid grid-cols-3 gap-2">
              {(['cuadricula', 'editorial', 'lista'] as const).map((l) => (
                <button key={l} type="button" aria-pressed={config.layout === l} className={opcion(config.layout === l)} onClick={() => cambiar({ layout: l })}>
                  <Esquema tipo={l} />
                  <span className="mt-2 block text-center text-sm font-medium">{{ cuadricula: 'Cuadrícula', editorial: 'Editorial', lista: 'Lista' }[l]}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-400">{AYUDA_DISTRIBUCION[config.layout]}</p>
          </Bloque>

          <Bloque titulo="Estilo">
            <div className="grid grid-cols-2 gap-2">
              {([['claro', 'Claro', '#F7F5F0', '#15171B'], ['oscuro', 'Oscuro exclusivo', '#0C0D0F', '#F3EFE6']] as const).map(([id, nombre, fondo, tinta]) => (
                <button key={id} type="button" aria-pressed={config.theme === id} className={opcion(config.theme === id)} onClick={() => cambiar({ theme: id })}>
                  <span aria-hidden className="flex h-12 items-center gap-2 rounded-lg px-3" style={{ background: fondo }}>
                    <span className="h-4 w-4 rounded-full" style={{ background: config.accent }} />
                    <span className="h-1.5 flex-1 rounded" style={{ background: tinta, opacity: 0.7 }} />
                  </span>
                  <span className="mt-2 block text-center text-sm font-medium">{nombre}</span>
                </button>
              ))}
            </div>
            <p className="mb-2 mt-4 text-sm font-medium">Color de marca</p>
            <div className="flex flex-wrap items-center gap-2.5">
              {COLORES.map(([nombre, hex]) => (
                <button key={hex} type="button" aria-label={`Color ${nombre}`} title={nombre} aria-pressed={config.accent.toUpperCase() === hex} onClick={() => cambiar({ accent: hex })} className={`h-9 w-9 rounded-full border-2 ${config.accent.toUpperCase() === hex ? 'border-white' : 'border-slate-600'}`} style={{ background: hex }} />
              ))}
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="color" value={config.accent} onChange={(e) => cambiar({ accent: e.target.value })} className="h-9 w-12 rounded border border-slate-600 bg-slate-700" /> Otro
              </label>
            </div>
          </Bloque>

          <Bloque titulo="Qué ven tus clientes">
            <div className="space-y-4">
              <Interruptor titulo="Mostrar precios" ayuda={enPos ? 'Si lo apagas se muestra “Precio a consultar” y no se puede comprar en línea.' : 'Si lo apagas, se muestra “Precio a consultar”.'} valor={config.showPrices} onCambio={(showPrices) => cambiar({ showPrices })} />
              <Interruptor titulo="Mostrar existencias" ayuda={enPos ? 'Con venta en línea se muestran siempre, sincronizadas con tu inventario.' : 'Muestra “Quedan 2” o “Bajo pedido” en cada producto.'} valor={enPos || config.showStock} bloqueado={enPos} onCambio={(showStock) => cambiar({ showStock })} />
            </div>
          </Bloque>

          <Bloque titulo="Tu marca">
            <Campo etiqueta="Nombre visible" valor={config.marca.nombre} max={60} onCambio={(nombre) => cambiarEn('marca', { nombre })} />
            <div>
              <p className="mb-1 text-sm text-slate-300">Logo (opcional)</p>
              <div className="flex items-center gap-3">
                {config.marca.logo && (
                  // eslint-disable-next-line @next/next/no-img-element -- lo sirve la API ya reducido
                  <img src={urlImagenTienda(config.marca.logo)} alt="Logo actual" className="h-12 w-12 rounded-full bg-white object-contain" />
                )}
                <label className="cursor-pointer rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium hover:bg-slate-600 focus-within:ring-2 focus-within:ring-emerald-500">
                  {subiendoLogo ? 'Subiendo…' : config.marca.logo ? 'Cambiar' : 'Subir logo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={subiendoLogo} onChange={(e) => void subirLogo(e.target.files?.[0])} />
                </label>
                {config.marca.logo && <button type="button" onClick={() => cambiarEn('marca', { logo: '' })} className="text-sm text-red-300 hover:underline">Quitar</button>}
              </div>
              <p className="mt-1 text-xs text-slate-500">Sin logo se muestra la inicial de tu negocio.</p>
            </div>
            <Campo etiqueta="Lema corto" valor={config.marca.lema} max={80} onCambio={(lema) => cambiarEn('marca', { lema })} />
            <Campo etiqueta="Ciudad" valor={config.marca.ciudad} max={60} onCambio={(ciudad) => cambiarEn('marca', { ciudad })} />
            <Campo etiqueta="Barra de anuncio" valor={config.anuncio} max={90} ejemplo="Ej. Envío gratis desde $999" onCambio={(anuncio) => cambiar({ anuncio })} />
          </Bloque>

          <Bloque titulo="Portada">
            <Campo etiqueta="Línea superior" valor={config.portada.overline} max={60} onCambio={(overline) => cambiarEn('portada', { overline })} />
            <Campo etiqueta="Título" valor={config.portada.titulo} max={90} onCambio={(titulo) => cambiarEn('portada', { titulo })} />
            <Campo etiqueta="Subtítulo" valor={config.portada.subtitulo} max={200} onCambio={(subtitulo) => cambiarEn('portada', { subtitulo })} />
            <label className="block text-sm text-slate-300">
              <span className="mb-1 block">Producto destacado</span>
              <select value={config.portada.productoId ?? ''} onChange={(e) => cambiarEn('portada', { productoId: e.target.value ? Number(e.target.value) : null })} className={campo}>
                <option value="">Automático (el primero disponible)</option>
                {productos.filter((p) => p.visibleEnTienda !== false && (p.estado || 'Activo') === 'Activo').map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </label>
          </Bloque>

          <Bloque titulo="Contacto">
            <Campo etiqueta={vende ? 'WhatsApp' : 'WhatsApp (obligatorio)'} tipo="tel" valor={config.contacto.whatsapp} max={20} ejemplo="55 1234 5678" onCambio={(whatsapp) => cambiarEn('contacto', { whatsapp })} />
            <Campo etiqueta="Dirección" valor={config.contacto.direccion} max={160} onCambio={(direccion) => cambiarEn('contacto', { direccion })} />
            <Campo etiqueta="Horario" valor={config.contacto.horario} max={120} ejemplo="Lun a sáb, 11:00 a 20:00" onCambio={(horario) => cambiarEn('contacto', { horario })} />
            {enPos && <Campo etiqueta="Correo para avisos de pedidos (opcional)" tipo="email" valor={config.contacto.correoAvisos} max={120} ayuda="No se muestra a tus clientes." onCambio={(correoAvisos) => cambiarEn('contacto', { correoAvisos })} />}
          </Bloque>

          {enPos && (
            <>
              <Bloque titulo="Entrega">
                <Interruptor titulo="A domicilio" valor={config.entrega.domicilio} onCambio={(domicilio) => cambiarEn('entrega', { domicilio })} />
                {config.entrega.domicilio && (
                  <div className="grid grid-cols-2 gap-3">
                    <Campo etiqueta="Costo de envío ($)" tipo="number" valor={String(config.entrega.costo || '')} ejemplo="0" onCambio={(v) => cambiarEn('entrega', { costo: Number(v) || 0 })} />
                    <Campo etiqueta="Gratis desde ($)" tipo="number" valor={String(config.entrega.gratisDesde || '')} ejemplo="Nunca" onCambio={(v) => cambiarEn('entrega', { gratisDesde: Number(v) || 0 })} />
                  </div>
                )}
                <Interruptor titulo="Recoger en tienda" valor={config.entrega.recoger} onCambio={(recoger) => cambiarEn('entrega', { recoger })} />
              </Bloque>
              <Bloque titulo="Pago">
                <Interruptor titulo="Transferencia" ayuda="El cliente sube su comprobante y tú lo validas." valor={config.pago.transferencia} onCambio={(transferencia) => cambiarEn('pago', { transferencia })} />
                {config.pago.transferencia && (
                  <>
                    <Campo etiqueta="Banco" valor={config.pago.banco} max={60} onCambio={(banco) => cambiarEn('pago', { banco })} />
                    <Campo etiqueta="CLABE (18 dígitos)" valor={config.pago.clabe} max={24} modo="numeric" onCambio={(clabe) => cambiarEn('pago', { clabe: clabe.replace(/\D/g, '').slice(0, 18) })} ayuda={config.pago.clabe && config.pago.clabe.length < 18 ? `Llevas ${config.pago.clabe.length} de 18 dígitos.` : undefined} />
                    <Campo etiqueta="Titular de la cuenta" valor={config.pago.titular} max={100} onCambio={(titular) => cambiarEn('pago', { titular })} />
                  </>
                )}
                <Interruptor titulo="Efectivo" ayuda="Se cobra al entregar o al recoger." valor={config.pago.efectivo} onCambio={(efectivo) => cambiarEn('pago', { efectivo })} />
              </Bloque>
            </>
          )}

          <Bloque titulo="Dirección y buscadores">
            <Campo etiqueta="Dirección de tu tienda" valor={config.slug} max={40} prefijo="/tienda/" ayuda={slugAviso || 'Solo minúsculas, números y guiones. Si la cambias, el enlace anterior deja de funcionar.'} alerta={Boolean(slugAviso)} onCambio={(slug) => cambiar({ slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} onSalir={() => void revisarDireccion()} />
            <Campo etiqueta="Título para buscadores y WhatsApp" valor={config.seo.titulo} max={70} ejemplo={config.marca.nombre} onCambio={(titulo) => cambiarEn('seo', { titulo })} />
            <Campo etiqueta="Descripción" valor={config.seo.descripcion} max={170} ejemplo={config.portada.subtitulo} onCambio={(descripcion) => cambiarEn('seo', { descripcion })} />
          </Bloque>
        </section>

        <Previa config={config} negocioId={estado.negocioId} />
      </div>
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className={tarjeta}>
      <h2 className="mb-3 font-semibold">{titulo}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

type CampoProps = { etiqueta: string; valor: string; onCambio: (v: string) => void; onSalir?: () => void; max?: number; tipo?: string; modo?: 'numeric'; ejemplo?: string; ayuda?: string; alerta?: boolean; prefijo?: string };

function Campo({ etiqueta, valor, onCambio, onSalir, max, tipo = 'text', modo, ejemplo, ayuda, alerta, prefijo }: CampoProps) {
  return (
    <label className="block text-sm text-slate-300">
      <span className="mb-1 block">{etiqueta}</span>
      <span className="flex items-center gap-1.5">
        {prefijo && <span className="text-slate-400">{prefijo}</span>}
        <input type={tipo} inputMode={modo} min={tipo === 'number' ? 0 : undefined} step={tipo === 'number' ? '0.01' : undefined} value={valor} maxLength={max} placeholder={ejemplo} onChange={(e) => onCambio(e.target.value)} onBlur={onSalir} className={campo} />
      </span>
      {ayuda && <span className={`mt-1 block text-xs ${alerta ? 'text-red-300' : 'text-slate-500'}`}>{ayuda}</span>}
    </label>
  );
}

function Interruptor({ titulo, ayuda, valor, onCambio, bloqueado }: { titulo: string; ayuda?: string; valor: boolean; onCambio: (v: boolean) => void; bloqueado?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{titulo}</span>
        {ayuda && <span className="mt-0.5 block text-xs text-slate-400">{ayuda}</span>}
      </span>
      <button type="button" role="switch" aria-checked={valor} aria-label={titulo} disabled={bloqueado} onClick={() => onCambio(!valor)} className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition disabled:opacity-60 ${valor ? 'justify-end bg-emerald-500' : 'justify-start bg-slate-600'}`}>
        <span className="h-5 w-5 rounded-full bg-white" />
      </button>
    </div>
  );
}

function Esquema({ tipo }: { tipo: ConfigTienda['layout'] }) {
  const pieza = 'rounded-sm bg-slate-400/60';
  if (tipo === 'lista') return <span aria-hidden className="flex h-14 flex-col justify-between">{[0, 1, 2].map((i) => <span key={i} className="flex h-3.5 gap-1.5"><span className={`w-3.5 ${pieza}`} /><span className={`flex-1 ${pieza} opacity-60`} /></span>)}</span>;
  if (tipo === 'editorial') return <span aria-hidden className="grid h-14 grid-cols-3 grid-rows-2 gap-1"><span className={`col-span-2 row-span-2 ${pieza}`} /><span className={pieza} /><span className={pieza} /></span>;
  return <span aria-hidden className="grid h-14 grid-cols-3 grid-rows-2 gap-1">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={pieza} />)}</span>;
}

/** Dirección pública: abrir, copiar y descargar el QR. */
function Enlace({ slug }: { slug: string }) {
  const [copiado, setCopiado] = useState(false);
  const url = `${window.location.origin}/tienda/${slug}`;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      prompt('Copia el enlace de tu tienda:', url);
    }
  };
  const descargarQr = () => {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const n = qr.getModuleCount();
    const px = 16;
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = (n + 8) * px;
    const ctx = lienzo.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.fillStyle = '#000000';
    for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (qr.isDark(f, c)) ctx.fillRect((c + 4) * px, (f + 4) * px, px, px);
    const a = document.createElement('a');
    a.href = lienzo.toDataURL('image/png');
    a.download = `qr-${slug}.png`;
    a.click();
  };
  const b = 'rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium hover:bg-slate-600';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={url} target="_blank" rel="noopener" className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm hover:border-slate-400">
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
        <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
      </a>
      <button type="button" className={b} onClick={() => void copiar()}>{copiado ? 'Enlace copiado' : 'Copiar enlace'}</button>
      <button type="button" className={b} onClick={descargarQr}>Descargar QR</button>
    </div>
  );
}

/** La tienda real dentro de un iframe; recibe el borrador con cada cambio. */
function Previa({ config, negocioId }: { config: ConfigTienda; negocioId: number }) {
  const [celular, setCelular] = useState(false);
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [ancho, setAncho] = useState(0);
  const marco = useRef<HTMLIFrameElement>(null);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pedir = () => getTokenVistaPrevia().then((r) => setToken(r.token), (err) => setError(mensajeError(err)));
    void pedir();
    // El token dura 4 horas.
    const t = setInterval(pedir, 3 * 3600_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!caja.current) return;
    const o = new ResizeObserver(([e]) => setAncho(e!.contentRect.width));
    o.observe(caja.current);
    return () => o.disconnect();
  }, []);

  const enviar = useCallback(() => {
    if (!token) return;
    const mensaje: MensajeBorrador = { tipo: MENSAJE_BORRADOR, token, negocioId, config };
    marco.current?.contentWindow?.postMessage(mensaje, window.location.origin);
  }, [config, negocioId, token]);
  useEffect(() => {
    enviar();
    const alEstarLista = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === marco.current?.contentWindow && e.data?.tipo === MENSAJE_LISTA) enviar();
    };
    window.addEventListener('message', alEstarLista);
    return () => window.removeEventListener('message', alEstarLista);
  }, [enviar]);

  const interior = celular ? 390 : 1280;
  const escala = Math.min(1, (ancho || interior) / interior);
  const alto = celular ? 760 : Math.round(720 / escala);
  const boton = (activo: boolean) => `rounded-lg px-4 py-2 text-sm font-semibold ${activo ? 'bg-emerald-500' : 'text-slate-300 hover:bg-slate-700'}`;
  return (
    <section aria-label="Vista previa" className="xl:sticky xl:top-4">
      <div className="mb-3 inline-flex gap-1 rounded-xl border border-slate-700 bg-slate-800 p-1">
        <button type="button" aria-pressed={!celular} className={boton(!celular)} onClick={() => setCelular(false)}>Escritorio</button>
        <button type="button" aria-pressed={celular} className={boton(celular)} onClick={() => setCelular(true)}>Celular</button>
      </div>
      {error && <p className="mb-2 text-sm text-red-300">{error}</p>}
      <div ref={caja}>
        <div className="mx-auto overflow-hidden rounded-2xl border border-slate-600 bg-white" style={{ width: interior * escala, height: alto * escala }}>
          <iframe ref={marco} src="/tienda/vista-previa" title="Vista previa de la tienda" style={{ width: interior, height: alto, border: 0, transform: `scale(${escala})`, transformOrigin: '0 0' }} />
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">Vista previa interactiva: puedes buscar, abrir productos y {config.mode === 'pos' && config.showPrices ? 'hacer un pedido de prueba (no se guarda)' : 'probar la consulta por WhatsApp'}.</p>
    </section>
  );
}
