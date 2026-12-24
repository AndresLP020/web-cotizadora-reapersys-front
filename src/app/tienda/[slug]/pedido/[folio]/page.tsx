import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ErrorTienda, leerSeguimiento } from '@/features/tienda/api';
import { Marca, Marco, NoDisponible } from '@/features/tienda/Marco';
import { Seguimiento } from '@/features/tienda/Seguimiento';
import { obtenerTienda } from '@/features/tienda/servidor';

export const instant = false;
/** El enlace lleva el token del pedido: no se indexa ni se manda como referencia a otros sitios. */
export const metadata: Metadata = { title: { absolute: 'Seguimiento de tu pedido' }, robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function Page(props: PageProps<'/tienda/[slug]/pedido/[folio]'>) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Pedido {...props} />
    </Suspense>
  );
}

async function Pedido({ params, searchParams }: PageProps<'/tienda/[slug]/pedido/[folio]'>) {
  const [{ slug, folio }, { token }] = await Promise.all([params, searchParams]);
  const r = await obtenerTienda(slug);
  const clave = typeof token === 'string' ? token : '';
  const pedido = r && 'tienda' in r ? await leerSeguimiento({ slug }, folio, clave).catch((err) => {
    if (err instanceof ErrorTienda && err.status === 404) return null;
    throw err;
  }) : null;
  if (!r || !('tienda' in r) || !pedido) return <NoDisponible titulo="No encontramos ese pedido" texto="Revisa que el enlace esté completo o escribe a la tienda con tu folio." />;
  return (
    <Marco tienda={r.tienda}>
      <header className="t-encabezado">
        <div className="t-ancho"><Link href={`/tienda/${r.tienda.slug}`} className="t-marca"><Marca tienda={r.tienda} /></Link></div>
      </header>
      <Seguimiento origen={{ slug: r.tienda.slug }} tienda={r.tienda} folio={pedido.folio} token={clave} inicial={pedido} />
    </Marco>
  );
}
