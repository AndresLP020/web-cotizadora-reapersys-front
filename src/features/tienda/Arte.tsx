/* eslint-disable @next/next/no-img-element -- las fotos las sirve la API ya reducidas (miniatura y detalle) */
import { urlImagen } from './api';
import type { ProductoPublico } from './tipos';

/** Íconos de línea del diseño para los productos sin foto, elegidos por palabras del nombre o la categoría. */
const ICONOS: [RegExp, string][] = [
  [/vestido|falda/, 'M9 3h6l-1 4 4 14H6l4-14z M9 3l3 3 3-3'],
  [/blusa|camisa|playera|sueter|chamarra|ropa/, 'M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z'],
  [/pantalon|jean|short/, 'M7 3h10l1 18h-4l-2-11-2 11H6z M7 7h10'],
  [/bolsa de|bolso|cartera|tote|mochila/, 'M5 9h14l-1 11H6z M9 9V7a3 3 0 0 1 6 0v2'],
  [/arete|anillo|collar|joya|pulsera|reloj|accesorio/, 'M12 9a6 6 0 1 0 .01 0z M9 3h6l-3 6z'],
  [/tableta|capsula|medicament|paracetamol|ibuprofeno|vitamin|pastilla/, 'M10 4a4 4 0 0 1 5.6 0 4 4 0 0 1 0 5.6l-6 6A4 4 0 0 1 4 10z M7 7l6 6'],
  [/panal|bebe|toallita/, 'M9 7h6v14H9z M10 7V4h4v3 M9 12h6'],
  [/pollo|pierna|pechuga/, 'M14 4a5 5 0 0 1 4 8l-5 3-4 4a2 2 0 1 1-3-3l4-4 1-5a5 5 0 0 1 3-3z'],
  [/chorizo|salchicha|embutido/, 'M6 18C3 15 4 8 9 6s11 0 11 4-6 3-8 6-4 5-6 2z'],
  [/arrachera|carne|bistec|costilla|chuleta|rib|cerdo|corte|\bres\b/, 'M5 9c3-5 12-6 15-1 2 4-2 11-8 11S2 14 5 9z M10 11a2 2 0 1 0 .01 0z'],
  [/martillo|herramienta|clavo|tornillo/, 'M14 4l6 6-3 3-6-6z M11 7L3 15l3 3 8-8'],
  [/llave|pinza/, 'M15 4a4 4 0 0 0-4 6L4 17l3 3 7-7a4 4 0 0 0 6-4l-3 2-2-2 2-3z'],
  [/plomer|grifo|tubo/, 'M4 8h10a4 4 0 0 1 4 4v2 M8 8V5h4v3 M18 17v2'],
  [/foco|lampara|electric|\bluz\b/, 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z'],
  [/pintura|brocha/, 'M5 8h14v12H5z M5 8a7 3 0 0 1 14 0 M9 13h6'],
  [/taco|gringa|quesadilla/, 'M3 17a9 9 0 0 1 18 0z M6 14c2-2 4-1 6-3s4-1 6 1'],
  [/orden|platillo|comida|especialidad/, 'M12 5a7 7 0 1 0 .01 0z M12 9a3 3 0 1 0 .01 0z'],
  [/pastel|flan|\bpay\b|postre|\bpan\b/, 'M5 12h14v8H5z M5 15c2 2 4-2 7 0s5-2 7 0 M12 6v6 M12 4v.01'],
  [/cafe|\bagua fresca\b|vaso|\bte\b/, 'M6 8h12l-1 13H7z M5 8h14 M12 3v5'],
  [/galleta/, 'M12 3a9 9 0 1 0 9 9 3 3 0 0 1-4-4 3 3 0 0 1-5-5z M9 10h.01 M14 15h.01'],
  [/huevo/, 'M12 3c4 0 6 7 6 11a6 6 0 0 1-12 0c0-4 2-11 6-11z'],
  [/leche|yogur|jugo|lacteo/, 'M7 8l2-5h6l2 5v13H7z M7 8h10 M10 13h4'],
  [/detergente|limpi|cloro/, 'M9 9h6v12H9z M10 9V6h4v3 M14 6h3l1-2 M11 14h2'],
  [/papel|rollo|cinta|cable/, 'M5 6h10v14H5z M15 6a3 7 0 0 1 0 14 M5 6a3 2 0 0 1 10 0'],
  [/crema|protector|jabon|cuidado/, 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z'],
  [/agua|refresco|botella|aceite|shampoo|bebida|cerveza|vino/, 'M9 2h6v3l2 3v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8l2-3z M7 11h10'],
  [/arroz|frijol|papas|botana|cacahuate|azucar|despensa|bolsa/, 'M6 3h12l-1 4 1 4-1 4 1 4-1 2H7l-1-2 1-4-1-4 1-4z M9 10h6'],
];

const sinAcentos = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function iconoDe(p: ProductoPublico): string | null {
  for (const texto of [sinAcentos(p.nombre), sinAcentos(p.categoria)]) {
    const encontrado = ICONOS.find(([patron]) => patron.test(texto));
    if (encontrado) return encontrado[1];
  }
  return null;
}

/** Foto del producto o, si no tiene, un ícono (o la inicial) en el color de la marca. */
export function Arte({ producto, tamano, grosor = 1, detalle, prioridad, color = 'var(--t-acento-trazo)' }: { producto: ProductoPublico; tamano: number; grosor?: number; detalle?: boolean; prioridad?: boolean; color?: string }) {
  const foto = producto.imagenes[0];
  if (foto) return <img className="t-foto" src={urlImagen(detalle ? foto.detalle : foto.miniatura)} alt="" loading={prioridad ? 'eager' : 'lazy'} decoding="async" />;
  const icono = iconoDe(producto);
  if (!icono) return <span aria-hidden className="t-serif" style={{ fontSize: tamano, lineHeight: 1, color }}>{producto.nombre.charAt(0).toUpperCase()}</span>;
  return <Trazo d={icono} tamano={tamano} grosor={grosor} color={color} />;
}

export function Trazo({ d, tamano = 18, grosor = 2, color = 'currentColor' }: { d: string; tamano?: number; grosor?: number; color?: string }) {
  return (
    <svg aria-hidden width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export const TRAZOS = {
  lupa: 'M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M20 20l-4-4',
  bolsa: 'M6 7h12l-1 13H7z M9 7a3 3 0 0 1 6 0',
  whatsapp: 'M4 20l1.5-4A8 8 0 1 1 9 19z',
  mas: 'M12 5v14M5 12h14',
  flecha: 'M5 12h14M13 6l6 6-6 6',
  atras: 'M15 5l-7 7 7 7',
  cerrar: 'M6 6l12 12M18 6L6 18',
  subir: 'M12 16V4M7 9l5-5 5 5M5 20h14',
  candado: 'M6 11h12v10H6z M9 11V8a3 3 0 0 1 6 0v3',
  palomita: 'M5 12l4 4 10-10',
};
