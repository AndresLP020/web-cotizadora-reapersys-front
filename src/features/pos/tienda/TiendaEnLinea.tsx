'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { preparePhoto } from '@/features/digital/tarjetas/photos';
import { TarjetaDistribucion, TarjetaEstilo, VistaPreviaTienda } from '@/features/marfil/Apariencia';
import { Campo, Interruptor, Sello, TarjetaTienda } from '@/features/marfil/piezas';
import { ApiError, getProductos, getTienda, getTokenVistaPrevia, publicarTienda, putTienda, subirLogoTienda, urlImagenTienda, type ConfigTienda, type EstadoConfigTienda, type Producto } from '@/features/pos/lib/api';
import { mensajeError } from '@/features/pos/lib/utils';
import { clasesFuentes } from '@/features/tienda/fuentes';

const GUARDAR_MS = 900;

type Seccion = 'marca' | 'portada' | 'contacto' | 'entrega' | 'pago' | 'seo';

/** Configuración de la tienda en línea del plan Combinada (docs/disenos-tienda-virtual/combinada-tienda-en-el-pos.html). */
export function TiendaEnLinea() {
  const [estado, setEstado] = useState<EstadoConfigTienda | null>(null);
  const [config, setConfig] = useState<ConfigTienda | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [guardado, setGuardado] = useState<'' | 'guardando' | 'guardado'>('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [publicando, setPublicando] = useState(false);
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

  // Llena el área de trabajo del POS: pos.css le quita el relleno a su contenedor.
  const lienzo = `marfil ${clasesFuentes} min-h-dvh scroll-mt-24 bg-[#F6F4EF] px-4 py-6 sm:px-7 sm:pb-9`;
  if (!config || !estado) return <div className={lienzo}><p role={error ? 'alert' : 'status'} className={error ? 'm-aviso m-error' : 'm-tenue'}>{error || 'Cargando tu tienda…'}</p></div>;

  const vende = config.mode === 'pos' && config.showPrices;
  const enPos = config.mode === 'pos';

  return (
    <div className={lienzo}>
      <div className="flex flex-wrap items-end justify-between gap-3.5">
        <div>
          <p className="m-ante">Tienda en línea</p>
          <h1 className="m-titulo">Apariencia y modo de venta</h1>
          <p className="m-sub">Lo que cambies aquí se ve al instante en la vista previa. Tus clientes lo verán al publicar.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span role="status" className="m-tenue text-[13px]">{guardado === 'guardando' ? 'Guardando borrador…' : estado.pendientes ? 'Hay cambios sin publicar' : 'Todo publicado'}</span>
          <button type="button" className="m-boton m-negro" disabled={publicando || subiendoLogo} onClick={() => void publicar()}>{publicando ? 'Publicando…' : 'Publicar cambios'}</button>
        </div>
      </div>
      {aviso && <p role="status" className="m-aviso m-ok mt-4">{aviso}</p>}
      {error && <p role="alert" className="m-aviso m-error mt-4">{error}</p>}
      <TarjetaTienda url={estado.url} slug={estado.slug} publicada={Boolean(estado.publicada?.enabled)} className="mt-5" />

      <div className="mt-[22px] grid items-start gap-[22px] min-[1180px]:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <section aria-label="Configuración" className="flex min-w-0 flex-col gap-3.5">
          <div className="m-tarjeta">
            <Interruptor titulo="Tienda activa" ayuda="Si la apagas, tus clientes verán “Tienda no disponible”." valor={config.enabled} onCambio={(enabled) => cambiar({ enabled })} />
          </div>

          <Bloque titulo="¿Cómo vendes en línea?">
            <Modo activo={enPos} titulo="Tienda conectada al POS" texto="Carrito, pago y existencias sincronizadas con tu punto de venta. Un solo catálogo e inventario." onElegir={() => cambiar({ mode: 'pos' })} />
            <Modo activo={!enPos} titulo="Catálogo digital" texto="Muestra tus productos y recibe consultas por WhatsApp. Sin carrito ni pagos en línea." onElegir={() => cambiar({ mode: 'catalogo' })} />
          </Bloque>

          <TarjetaDistribucion valor={config} onCambio={cambiar} />
          <TarjetaEstilo valor={config} onCambio={cambiar} />

          <Bloque titulo="Qué ven tus clientes">
            <Interruptor titulo="Mostrar precios" ayuda={enPos ? 'Si lo apagas se muestra “Precio a consultar” y no se puede comprar en línea.' : 'Si lo apagas, se muestra “Precio a consultar”.'} valor={config.showPrices} onCambio={(showPrices) => cambiar({ showPrices })} />
            <Interruptor titulo="Mostrar existencias" ayuda={enPos ? 'En modo POS se muestran siempre, sincronizadas con tu inventario.' : 'Muestra “Quedan 2” o “Bajo pedido” en cada producto.'} valor={enPos || config.showStock} bloqueado={enPos} onCambio={(showStock) => cambiar({ showStock })} />
          </Bloque>

          <Bloque titulo="Tu marca">
            <div className="flex items-center gap-4">
              <Sello nombre={config.marca.nombre || '·'} logo={config.marca.logo && urlImagenTienda(config.marca.logo)} tamano={64} />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="m-boton m-chico">
                    <span aria-live="polite">{subiendoLogo ? 'Subiendo…' : config.marca.logo ? 'Cambiar logo' : 'Subir logo'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={subiendoLogo} onChange={(e) => { void subirLogo(e.target.files?.[0]); e.target.value = ''; }} />
                  </label>
                  {config.marca.logo && <button type="button" onClick={() => cambiarEn('marca', { logo: '' })} className="text-[13px] font-semibold text-[#B42318] underline">Quitar</button>}
                </div>
                <p className="m-ayuda">Sin logo se muestra la inicial de tu negocio.</p>
              </div>
            </div>
            <Campo etiqueta="Nombre visible" valor={config.marca.nombre} maxLength={60} onCambio={(nombre) => cambiarEn('marca', { nombre })} />
            <Campo etiqueta="Lema corto" valor={config.marca.lema} maxLength={80} onCambio={(lema) => cambiarEn('marca', { lema })} />
            <Campo etiqueta="Ciudad" valor={config.marca.ciudad} maxLength={60} onCambio={(ciudad) => cambiarEn('marca', { ciudad })} />
            <Campo etiqueta="Mensaje de la barra superior" valor={config.anuncio} maxLength={90} placeholder="Envío gratis desde $999" onCambio={(anuncio) => cambiar({ anuncio })} />
          </Bloque>

          <Bloque titulo="Portada">
            <Campo etiqueta="Línea superior" valor={config.portada.overline} maxLength={60} onCambio={(overline) => cambiarEn('portada', { overline })} />
            <Campo etiqueta="Título" valor={config.portada.titulo} maxLength={90} onCambio={(titulo) => cambiarEn('portada', { titulo })} />
            <Campo etiqueta="Texto" valor={config.portada.subtitulo} maxLength={200} onCambio={(subtitulo) => cambiarEn('portada', { subtitulo })} />
            <label>
              <span className="m-lbl">Producto destacado</span>
              <select value={config.portada.productoId ?? ''} onChange={(e) => cambiarEn('portada', { productoId: e.target.value ? Number(e.target.value) : null })}>
                <option value="">Automático (el primero disponible)</option>
                {productos.filter((p) => p.visibleEnTienda !== false && (p.estado || 'Activo') === 'Activo').map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </label>
          </Bloque>

          <Bloque titulo="Contacto">
            <Campo etiqueta={vende ? 'WhatsApp' : 'WhatsApp (obligatorio)'} type="tel" valor={config.contacto.whatsapp} maxLength={20} placeholder="55 1234 5678" onCambio={(whatsapp) => cambiarEn('contacto', { whatsapp })} />
            <Campo etiqueta="Correo" type="email" valor={config.contacto.correo} maxLength={120} placeholder="hola@tu-negocio.mx" onCambio={(correo) => cambiarEn('contacto', { correo })} />
            <Campo etiqueta="Dirección" valor={config.contacto.direccion} maxLength={160} onCambio={(direccion) => cambiarEn('contacto', { direccion })} />
            <Campo etiqueta="Horario" valor={config.contacto.horario} maxLength={120} placeholder="Lun a sáb, 11:00 a 20:00" onCambio={(horario) => cambiarEn('contacto', { horario })} />
            <Campo etiqueta="Instagram" valor={config.contacto.instagram} maxLength={200} placeholder="@tu-negocio" onCambio={(instagram) => cambiarEn('contacto', { instagram })} />
            <Campo etiqueta="Facebook" valor={config.contacto.facebook} maxLength={200} placeholder="facebook.com/tu-negocio" onCambio={(facebook) => cambiarEn('contacto', { facebook })} />
            {enPos && <Campo etiqueta="Correo para avisos de pedidos (opcional)" type="email" valor={config.contacto.correoAvisos} maxLength={120} ayuda="No se muestra a tus clientes." onCambio={(correoAvisos) => cambiarEn('contacto', { correoAvisos })} />}
          </Bloque>

          {enPos && (
            <>
              <Bloque titulo="Entrega">
                <Interruptor titulo="A domicilio" valor={config.entrega.domicilio} onCambio={(domicilio) => cambiarEn('entrega', { domicilio })} />
                {config.entrega.domicilio && (
                  <div className="grid grid-cols-2 gap-3">
                    <Campo etiqueta="Costo de envío ($)" type="number" min={0} step="0.01" valor={String(config.entrega.costo || '')} placeholder="0" onCambio={(v) => cambiarEn('entrega', { costo: Number(v) || 0 })} />
                    <Campo etiqueta="Gratis desde ($)" type="number" min={0} step="0.01" valor={String(config.entrega.gratisDesde || '')} placeholder="Nunca" onCambio={(v) => cambiarEn('entrega', { gratisDesde: Number(v) || 0 })} />
                  </div>
                )}
                <Interruptor titulo="Recoger en tienda" valor={config.entrega.recoger} onCambio={(recoger) => cambiarEn('entrega', { recoger })} />
              </Bloque>
              <Bloque titulo="Pago">
                <Interruptor titulo="Transferencia" ayuda="El cliente sube su comprobante y tú lo validas." valor={config.pago.transferencia} onCambio={(transferencia) => cambiarEn('pago', { transferencia })} />
                {config.pago.transferencia && (
                  <>
                    <Campo etiqueta="Banco" valor={config.pago.banco} maxLength={60} onCambio={(banco) => cambiarEn('pago', { banco })} />
                    <Campo etiqueta="CLABE (18 dígitos)" valor={config.pago.clabe} maxLength={24} inputMode="numeric" ayuda={config.pago.clabe && config.pago.clabe.length < 18 ? `Llevas ${config.pago.clabe.length} de 18 dígitos.` : undefined} onCambio={(clabe) => cambiarEn('pago', { clabe: clabe.replace(/\D/g, '').slice(0, 18) })} />
                    <Campo etiqueta="Titular de la cuenta" valor={config.pago.titular} maxLength={100} onCambio={(titular) => cambiarEn('pago', { titular })} />
                  </>
                )}
                <Interruptor titulo="Efectivo" ayuda="Se cobra al entregar o al recoger." valor={config.pago.efectivo} onCambio={(efectivo) => cambiarEn('pago', { efectivo })} />
              </Bloque>
            </>
          )}

          <Bloque titulo="Buscadores y redes">
            <Campo etiqueta="Título para buscadores y WhatsApp" valor={config.seo.titulo} maxLength={70} placeholder={config.marca.nombre} onCambio={(titulo) => cambiarEn('seo', { titulo })} />
            <Campo etiqueta="Descripción" valor={config.seo.descripcion} maxLength={170} placeholder={config.portada.subtitulo} onCambio={(descripcion) => cambiarEn('seo', { descripcion })} />
            <p className="m-ayuda !mt-0">La dirección de tu tienda la asigna ReaperSys. Para cambiarla, contáctanos.</p>
          </Bloque>
        </section>

        <div className="min-w-0 min-[1180px]:sticky min-[1180px]:top-16">
          <VistaPreviaTienda config={config} negocioId={estado.negocioId} pedirToken={getTokenVistaPrevia} ayuda={vende ? 'buscar, abrir productos y hacer un pedido de prueba (no se guarda)' : 'buscar, abrir productos y probar la consulta por WhatsApp'} />
        </div>
      </div>
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="m-tarjeta">
      <h2>{titulo}</h2>
      <div className="mt-3.5 flex flex-col gap-3.5">{children}</div>
    </section>
  );
}

function Modo({ activo, titulo, texto, onElegir }: { activo: boolean; titulo: string; texto: string; onElegir: () => void }) {
  return (
    <button type="button" className="m-opcion !p-4" aria-pressed={activo} onClick={onElegir}>
      <span className="flex items-center justify-between gap-2 text-[15px] font-bold">
        {titulo}
        <span aria-hidden className={`h-[18px] w-[18px] shrink-0 rounded-full border-2 ${activo ? 'border-[#15171B] bg-[#15171B]' : 'border-[#A39D8F]'}`} />
      </span>
      <span className="m-tenue !mt-1 !text-[13px] !font-normal leading-normal">{texto}</span>
    </button>
  );
}
