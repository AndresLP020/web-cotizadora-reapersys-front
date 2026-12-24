import type { Metadata } from 'next';
import { Suspense } from 'react';
import { filtrosDeConsulta, leerProducto, leerProductos, urlImagen } from '@/features/tienda/api';
import { NoDisponible } from '@/features/tienda/Marco';
import { obtenerTienda } from '@/features/tienda/servidor';
import { TiendaView } from '@/features/tienda/TiendaView';

/** Se abre desde fuera del sitio (enlace compartido): no aplica la validación de navegación instantánea. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<'/tienda/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const r = await obtenerTienda(slug);
  if (!r || !('tienda' in r)) return { title: 'Tienda no disponible', robots: { index: false, follow: false } };
  const { tienda } = r;
  const title = tienda.seo.titulo || tienda.marca.nombre;
  const description = tienda.seo.descripcion || tienda.portada.subtitulo || tienda.marca.lema || `Catálogo de ${tienda.marca.nombre}`;
  const imagen = tienda.destacado?.imagenes[0]?.detalle ?? tienda.marca.logo;
  const images = imagen ? [{ url: urlImagen(imagen) }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/tienda/${tienda.slug}` },
    openGraph: { title, description, type: 'website', url: `/tienda/${tienda.slug}`, locale: 'es_MX', siteName: tienda.marca.nombre, images },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, description, images },
  };
}

export default function Page(props: PageProps<'/tienda/[slug]'>) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <TiendaPublica {...props} />
    </Suspense>
  );
}

async function TiendaPublica({ params, searchParams }: PageProps<'/tienda/[slug]'>) {
  const [{ slug }, consulta] = await Promise.all([params, searchParams]);
  const r = await obtenerTienda(slug);
  if (!r) return <NoDisponible texto="Esta dirección no tiene una tienda activa. Revisa el enlace o pídelo de nuevo al negocio." />;
  if ('apagada' in r) return <NoDisponible texto={`${r.apagada || 'Esta tienda'} no está recibiendo visitas por ahora. Vuelve a intentarlo más tarde.`} />;
  const origen = { slug: r.tienda.slug };
  const filtros = filtrosDeConsulta(consulta);
  const producto = Number(consulta.producto);
  const [pagina, inicial] = await Promise.all([leerProductos(origen, filtros), Number.isInteger(producto) && producto > 0 ? leerProducto(origen, producto).catch(() => null) : null]);
  return <TiendaView origen={origen} tienda={r.tienda} filtrosIniciales={filtros} paginaInicial={pagina} productoInicial={inicial} />;
}
