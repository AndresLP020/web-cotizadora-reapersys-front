import { aCSV, descargarCSV, leerCSV } from '@/features/pos/lib/csv';
import type { CambiosProducto, ColorProducto } from './api';

/** Lectura del Excel o CSV de productos. La API vuelve a validar cada fila. */

const COLUMNAS = {
  nombre: ['nombre', 'producto'],
  categoria: ['categoria'],
  precio: ['precio'],
  precioAnterior: ['precio anterior', 'precioanterior', 'precio antes'],
  descripcion: ['descripcion'],
  etiqueta: ['etiqueta'],
  tallas: ['tallas', 'talla'],
  colores: ['colores', 'color'],
  visible: ['visible'],
} as const;
type Columna = keyof typeof COLUMNAS;

const COLORES: Record<string, string> = {
  negro: '#1F1F1F', blanco: '#F2F0EA', gris: '#6B6B6B', plata: '#C0C0C0', cafe: '#5A3A24', marron: '#5A3A24', beige: '#D8C7A3', arena: '#C9B08A', miel: '#B7834A', cognac: '#9A5B2E', camel: '#B88A56', dorado: '#B08D57', oro: '#B08D57',
  rojo: '#C62828', vino: '#7B1E3A', rosa: '#E8A0B4', fucsia: '#D81B7A', naranja: '#E8751A', amarillo: '#F2C230', verde: '#2E7D4F', olivo: '#6B7038', menta: '#A8D8C0', turquesa: '#2BB5B0', azul: '#1D4ED8', marino: '#1E2A4A', celeste: '#9CC9E8', morado: '#6D28D9', lila: '#B9A3DC', crema: '#F3EAD3',
};
export const MAX_FILAS = 1000;

const limpio = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const partes = (s: string) => [...new Set(s.split(/[,;|]/).map((x) => x.trim()).filter(Boolean))];

function colorDe(texto: string): ColorProducto {
  const m = /^(.*?)\s*(#[0-9a-f]{6})$/i.exec(texto);
  if (m) return { nombre: m[1] || m[2]!, hex: m[2]! };
  const palabra = limpio(texto).split(/\s+/).find((p) => COLORES[p]);
  return { nombre: texto, hex: palabra ? COLORES[palabra]! : '#CCCCCC' };
}

export type FilaImportada = { renglon: number; datos: Partial<CambiosProducto>; error?: string };

function interpretar(celdas: Partial<Record<Columna, string>>, renglon: number): FilaImportada {
  const v = (c: Columna) => celdas[c]?.trim() ?? '';
  const numero = (t: string) => Number(t.replace(/[$,\s]/g, ''));
  const datos: Partial<CambiosProducto> = { nombre: v('nombre'), precio: numero(v('precio')) };
  if (!datos.nombre) return { renglon, datos, error: 'Falta el nombre' };
  if (!v('precio') || !(datos.precio! >= 0)) return { renglon, datos, error: 'El precio no es un número' };
  if (v('precioAnterior')) {
    datos.precioAnterior = numero(v('precioAnterior'));
    if (!(datos.precioAnterior > datos.precio!)) return { renglon, datos, error: 'El precio anterior debe ser mayor que el precio' };
  }
  // Las celdas vacías no se mandan: al actualizar un producto se conserva lo que ya tenía.
  if (v('categoria')) datos.categoria = v('categoria');
  if (v('descripcion')) datos.descripcion = v('descripcion');
  if (v('etiqueta')) datos.etiqueta = v('etiqueta') as CambiosProducto['etiqueta'];
  if (v('tallas')) datos.tallas = partes(v('tallas'));
  if (v('colores')) datos.colores = partes(v('colores')).map(colorDe);
  if (v('visible')) datos.visible = !['no', 'false', '0', 'oculto', 'falso'].includes(limpio(v('visible')));
  return { renglon, datos };
}

/** Excel en español guarda los CSV en Windows-1252 si no se elige UTF-8. */
async function textoDe(archivo: File) {
  const bytes = await archivo.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

async function tablaDe(archivo: File): Promise<string[][]> {
  if (/\.csv$/i.test(archivo.name)) {
    const filas = leerCSV(await textoDe(archivo));
    const claves = Object.keys(filas[0] ?? {});
    return [claves, ...filas.map((f) => claves.map((k) => f[k] ?? ''))];
  }
  if (!/\.xlsx$/i.test(archivo.name)) throw new Error('El archivo debe ser de Excel (.xlsx) o CSV.');
  // La versión sin hilos: la política de seguridad del sitio no permite trabajadores creados al vuelo.
  const { readSheet } = await import('read-excel-file/universal-single-thread');
  try {
    const filas = await readSheet(archivo);
    return filas.map((f) => f.map((c) => (c === true ? 'si' : c === false ? 'no' : c == null ? '' : String(c))));
  } catch {
    throw new Error('No pudimos leer el archivo. Ábrelo en Excel y guárdalo de nuevo como .xlsx.');
  }
}

export async function leerArchivo(archivo: File): Promise<FilaImportada[]> {
  if (archivo.size > 5_000_000) throw new Error('El archivo pesa más de 5 MB.');
  const [encabezado = [], ...filas] = await tablaDe(archivo);
  const titulos = encabezado.map(limpio);
  const lugar = Object.fromEntries(Object.entries(COLUMNAS).map(([k, nombres]) => [k, titulos.findIndex((t) => (nombres as readonly string[]).includes(t))])) as Record<Columna, number>;
  if (lugar.nombre < 0 || lugar.precio < 0) throw new Error('La primera fila debe tener los títulos de las columnas, al menos «nombre» y «precio».');
  const productos = filas
    .map((f, i) => ({ f, renglon: i + 2 }))
    .filter(({ f }) => f.some((c) => c.trim()))
    .map(({ f, renglon }) => interpretar(Object.fromEntries((Object.keys(COLUMNAS) as Columna[]).filter((k) => lugar[k] >= 0).map((k) => [k, f[lugar[k]] ?? ''])), renglon));
  if (productos.length === 0) throw new Error('El archivo no tiene productos.');
  if (productos.length > MAX_FILAS) throw new Error(`El archivo tiene ${productos.length} productos. Divídelo en partes de hasta ${MAX_FILAS}.`);
  return productos;
}

export const descargarPlantilla = () =>
  descargarCSV('plantilla-productos.csv', aCSV(
    ['nombre', 'categoria', 'precio', 'precio anterior', 'descripcion', 'etiqueta', 'tallas', 'colores', 'visible'],
    [
      ['Tenis urbano de piel', 'Tenis', 1650, 1890, 'Piel napa con suela de goma', 'Oferta', '24, 25, 26', 'Blanco, Negro', 'si'],
      ['Bota Chelsea', 'Botas', 2490, '', 'Piel de becerro', 'Nuevo', '25, 26, 27', 'Café #5A3A24', 'si'],
    ]
  ));
