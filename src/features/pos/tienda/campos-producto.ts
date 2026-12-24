import type { CamposTienda, GrupoOpciones, ImagenProducto, Producto } from '@/features/pos/lib/api';

/** Campos de la tienda dentro del formulario de producto (los números se editan como texto). */
export type FormTienda = {
  visibleEnTienda: boolean;
  destacado: boolean;
  descripcion: string;
  etiqueta: NonNullable<CamposTienda['etiqueta']>;
  precioAnterior: string;
  imagenes: ImagenProducto[];
  unidadVenta: 'kg' | 'm';
  pasoVenta: string;
  opciones: { etiqueta: string; obligatorio: boolean; opciones: { etiqueta: string; precioExtra: string; color: string }[] }[];
  requiereReceta: boolean;
  permitirBajoPedido: boolean;
};

export function camposIniciales(p?: Producto): FormTienda {
  return {
    visibleEnTienda: p?.visibleEnTienda !== false,
    destacado: p?.destacado === true,
    descripcion: p?.descripcion ?? '',
    etiqueta: p?.etiqueta ?? '',
    precioAnterior: p?.precioAnterior ? String(p.precioAnterior) : '',
    imagenes: p?.imagenes ?? [],
    unidadVenta: p?.unidadVenta === 'm' ? 'm' : 'kg',
    pasoVenta: String(p?.pasoVenta ?? 0.5),
    opciones: (p?.opciones ?? []).map((g) => ({
      etiqueta: g.etiqueta,
      obligatorio: g.obligatorio !== false,
      opciones: g.opciones.map((o) => ({ etiqueta: o.etiqueta, precioExtra: o.precioExtra ? String(o.precioExtra) : '', color: o.color ?? '' })),
    })),
    requiereReceta: p?.requiereReceta === true,
    permitirBajoPedido: p?.permitirBajoPedido === true,
  };
}

export function camposParaGuardar(f: FormTienda, esGranel: boolean): CamposTienda {
  const paso = Number(f.pasoVenta);
  if (esGranel && !(paso > 0)) throw new Error('El incremento de venta debe ser mayor a 0');
  return {
    visibleEnTienda: f.visibleEnTienda,
    destacado: f.destacado,
    descripcion: f.descripcion.trim(),
    etiqueta: f.etiqueta,
    precioAnterior: Number(f.precioAnterior) || null,
    imagenes: f.imagenes,
    unidadVenta: esGranel ? f.unidadVenta : 'pieza',
    ...(esGranel ? { pasoVenta: paso } : {}),
    opciones: f.opciones.map((g) => ({
      etiqueta: g.etiqueta.trim(),
      obligatorio: g.obligatorio,
      opciones: g.opciones.map((o) => ({ etiqueta: o.etiqueta.trim(), precioExtra: Number(o.precioExtra) || 0, ...(o.color ? { color: o.color } : {}) })),
    })),
    requiereReceta: f.requiereReceta,
    permitirBajoPedido: f.permitirBajoPedido,
  };
}

// --- CSV -------------------------------------------------------------------

export const COLUMNAS_TIENDA_CSV = ['visibleentienda', 'destacado', 'descripcion', 'unidadventa', 'pasoventa', 'opciones', 'requierereceta', 'permitirbajopedido'];

/** Opciones en una celda: "Talla: CH | M | G +50; Color*: Negro #1F1F1F" (el * marca un grupo opcional). */
export function opcionesATexto(grupos: GrupoOpciones[] = []): string {
  return grupos
    .map((g) => `${g.etiqueta}${g.obligatorio === false ? '*' : ''}: ${g.opciones.map((o) => [o.etiqueta, o.color, o.precioExtra ? `+${o.precioExtra}` : ''].filter(Boolean).join(' ')).join(' | ')}`)
    .join('; ');
}

export function textoAOpciones(texto: string): GrupoOpciones[] {
  return texto
    .split(';')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const corte = t.indexOf(':');
      if (corte < 1) throw new Error(`opciones: falta ":" en "${t}"`);
      const etiqueta = t.slice(0, corte).trim();
      const opciones = t
        .slice(corte + 1)
        .split('|')
        .map((o) => o.trim())
        .filter(Boolean)
        .map((o) => {
          const extra = /\s\+(\d+(?:\.\d+)?)$/.exec(o);
          const sinExtra = extra ? o.slice(0, extra.index).trim() : o;
          const color = /\s(#[0-9a-fA-F]{6})$/.exec(sinExtra);
          return { etiqueta: color ? sinExtra.slice(0, color.index).trim() : sinExtra, precioExtra: extra ? Number(extra[1]) : 0, ...(color ? { color: color[1] } : {}) };
        });
      return { etiqueta: etiqueta.replace(/\*$/, '').trim(), obligatorio: !etiqueta.endsWith('*'), opciones };
    });
}

const siNo = (v: boolean) => (v ? 'si' : 'no');

export function celdasTienda(p: Producto): unknown[] {
  return [
    siNo(p.visibleEnTienda !== false),
    siNo(p.destacado === true),
    p.descripcion ?? '',
    p.esGranel ? (p.unidadVenta === 'm' ? 'm' : 'kg') : 'pieza',
    p.esGranel ? p.pasoVenta ?? 0.5 : 1,
    opcionesATexto(p.opciones),
    siNo(p.requiereReceta === true),
    siNo(p.permitirBajoPedido === true),
  ];
}

/** Solo los campos cuyas columnas vienen en el archivo y traen algún valor. */
export function camposDesdeCSV(f: Record<string, string>): CamposTienda & { esGranel?: boolean } {
  const campos: CamposTienda & { esGranel?: boolean } = {};
  const bool = (columna: string) => (f[columna] ? ['si', 'sí', 'true', '1'].includes(f[columna].toLowerCase()) : undefined);
  const poner = <K extends keyof CamposTienda>(k: K, v: CamposTienda[K] | undefined) => {
    if (v !== undefined) campos[k] = v;
  };
  poner('visibleEnTienda', bool('visibleentienda'));
  poner('destacado', bool('destacado'));
  poner('requiereReceta', bool('requierereceta'));
  poner('permitirBajoPedido', bool('permitirbajopedido'));
  if (f.descripcion) campos.descripcion = f.descripcion;
  const unidad = f.unidadventa?.toLowerCase();
  if (unidad) {
    if (unidad !== 'pieza' && unidad !== 'kg' && unidad !== 'm') throw new Error('unidadventa debe ser pieza, kg o m');
    campos.unidadVenta = unidad;
    campos.esGranel = unidad !== 'pieza';
  }
  if (f.pasoventa && unidad !== 'pieza') campos.pasoVenta = Number(f.pasoventa);
  if (f.opciones) campos.opciones = textoAOpciones(f.opciones);
  return campos;
}
