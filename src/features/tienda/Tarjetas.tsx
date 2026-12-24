import { Arte, TRAZOS, Trazo } from './Arte';
import type { Carrito } from './carrito';
import { dinero, disponibilidad, maximo, porUnidad, textoCantidad, textoUnidad } from './formato';
import type { ProductoPublico, Tienda } from './tipos';

type Props = { tienda: Tienda; productos: ProductoPublico[]; carrito: Carrito; onVer: (p: ProductoPublico) => void };

export function Precio({ p }: { p: ProductoPublico }) {
  if (p.precio === null) return <span className="t-precio t-consultar">Precio a consultar</span>;
  return (
    <span className="t-precio">
      {p.precioVariable && <small>Desde </small>}
      {dinero(p.precio)}
      <small>{porUnidad(p)}</small>
      {p.precioAnterior !== null && ' '}
      {p.precioAnterior !== null && <PrecioAnterior valor={p.precioAnterior} />}
    </span>
  );
}

export const PrecioAnterior = ({ valor }: { valor: number }) => <s className="t-antes"><span className="sr-only">Antes </span>{dinero(valor)}</s>;

const etiquetaExistencia = (p: ProductoPublico) =>
  ({ pocas: `Quedan ${textoCantidad(p.unidad, p.existencia ?? 0)}`, agotado: 'Agotado', bajoPedido: 'Bajo pedido', disponible: '', desconocida: '' })[disponibilidad(p)];

function Insignias({ p }: { p: ProductoPublico }) {
  const texto = etiquetaExistencia(p);
  return (
    <>
      {!texto && p.etiqueta && <span className="t-insignia t-etiqueta">{p.etiqueta}</span>}
      {texto && <span className={`t-insignia ${disponibilidad(p) === 'pocas' ? 't-pocas' : 't-out'}`}>{texto}</span>}
      {p.requiereReceta && <span className="t-insignia t-receta">Requiere receta</span>}
    </>
  );
}

export function Contador({ p, cantidad, onCambiar }: { p: ProductoPublico; cantidad: number; onCambiar: (n: number) => void }) {
  return (
    <span className="t-contador">
      <button type="button" aria-label={`Quitar ${p.nombre}`} onClick={() => onCambiar(cantidad - p.paso)}>−</button>
      <span aria-live="polite">{textoCantidad(p.unidad, cantidad)}</span>
      <button type="button" aria-label={`Agregar más ${p.nombre}`} disabled={cantidad >= maximo(p)} onClick={() => onCambiar(cantidad + p.paso)}>+</button>
    </span>
  );
}

/** Botón según el caso: agregar, elegir opciones, cambiar cantidad o ver el detalle. */
function Accion({ tienda, p, carrito, onVer, compacta }: { tienda: Tienda; p: ProductoPublico; carrito: Carrito; onVer: (p: ProductoPublico) => void; compacta?: boolean }) {
  if (!tienda.vende) return <button type="button" className="t-boton t-linea" onClick={() => onVer(p)}>Ver detalle<span className="sr-only"> de {p.nombre}</span></button>;
  if (disponibilidad(p) === 'agotado') return null;
  if (p.opciones.length > 0) return <button type="button" className="t-boton t-contorno" aria-label={`Elegir opciones de ${p.nombre}`} onClick={() => onVer(p)}>Elegir</button>;
  const cantidad = carrito.cantidadDe(p);
  if (cantidad > 0) return <Contador p={p} cantidad={cantidad} onCambiar={(n) => carrito.fijar(p, {}, n)} />;
  if (compacta) {
    return (
      <button type="button" className="t-redondo t-lleno" aria-label={`Agregar ${p.nombre}`} onClick={() => carrito.fijar(p, {}, p.paso)}>
        <Trazo d={TRAZOS.mas} grosor={2.2} />
      </button>
    );
  }
  return <button type="button" className="t-boton t-lleno" aria-label={`Agregar ${p.nombre}`} onClick={() => carrito.fijar(p, {}, p.paso)}>Agregar</button>;
}

function Cuadricula({ tienda, productos, carrito, onVer }: Props) {
  return (
    <div className="t-cuadricula">
      {productos.map((p, i) => (
        <article key={p.id} className="t-tarjeta">
          <button type="button" onClick={() => onVer(p)}>
            <span className="t-mosaico">
              <Arte producto={p} tamano={64} prioridad={i < 4} />
              <Insignias p={p} />
            </span>
            <span className="block px-4 pt-3.5">
              <span className="t-cat">{p.categoria}</span>
              <span className="t-nombre t-serif">{p.nombre}</span>
              <span className="t-tenue mt-1 block text-xs">{textoUnidad(p)}</span>
            </span>
          </button>
          <div className="t-tarjeta-pie">
            <Precio p={p} />
            <Accion tienda={tienda} p={p} carrito={carrito} onVer={onVer} compacta />
          </div>
        </article>
      ))}
    </div>
  );
}

function Editorial({ tienda, productos, carrito, onVer }: Props) {
  return (
    <div className="t-editorial">
      {productos.map((p, i) => (
        <article key={p.id} className={`t-tarjeta ${i === 0 ? 't-principal' : ''}`}>
          <button type="button" className="t-mosaico" style={{ display: 'flex' }} onClick={() => onVer(p)}>
            <span className="sr-only">Ver {p.nombre}</span>
            <Arte producto={p} tamano={i === 0 ? 120 : 64} grosor={0.9} detalle={i === 0} prioridad={i < 3} />
            <Insignias p={p} />
          </button>
          <div className="t-tarjeta-pie">
            <div className="min-w-0">
              <p className="t-cat">{p.categoria}</p>
              <p className="t-nombre t-serif">{p.nombre}</p>
              <p className="mt-1.5"><Precio p={p} /></p>
            </div>
            <Accion tienda={tienda} p={p} carrito={carrito} onVer={onVer} />
          </div>
        </article>
      ))}
    </div>
  );
}

function Lista({ tienda, productos, carrito, onVer }: Props) {
  return (
    <div className="t-lista">
      {productos.map((p) => {
        const existencia = etiquetaExistencia(p);
        return (
          <article key={p.id}>
            <button type="button" onClick={() => onVer(p)}>
              <span className="t-mosaico"><Arte producto={p} tamano={44} grosor={1.1} /></span>
              <span className="min-w-0">
                <span className="t-cat">{p.categoria}</span>
                <span className="t-nombre t-serif">{p.nombre}</span>
                <span className="t-tenue mt-1.5 flex flex-wrap gap-2 text-[13px]">
                  <span>{textoUnidad(p)}</span>
                  {!existencia && p.etiqueta && <span className="font-semibold" style={{ color: 'var(--t-acento-texto)' }}>· {p.etiqueta}</span>}
                  {existencia && <span className="font-semibold" style={disponibilidad(p) === 'pocas' ? { color: 'var(--t-aviso-tinta)' } : undefined}>· {existencia}</span>}
                  {p.requiereReceta && <span className="font-semibold" style={{ color: 'var(--t-receta)' }}>· Requiere receta</span>}
                </span>
              </span>
            </button>
            <div className="t-lista-precio">
              <Precio p={p} />
              <Accion tienda={tienda} p={p} carrito={carrito} onVer={onVer} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function Productos(props: Props) {
  if (props.tienda.layout === 'lista') return <Lista {...props} />;
  return props.tienda.layout === 'editorial' ? <Editorial {...props} /> : <Cuadricula {...props} />;
}
