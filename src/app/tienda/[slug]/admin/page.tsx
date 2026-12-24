import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { obtenerAcceso } from '@/features/tienda-admin/servidor';
import { Panel } from '@/features/tienda-admin/Panel';
import { NoDisponible } from '@/features/tienda/Marco';

/** Depende de la sesión de cada negocio: no aplica la validación de navegación instantánea. */
export const instant = false;
export const metadata: Metadata = { title: { absolute: 'Administración de la tienda' }, robots: { index: false, follow: false } };

export default function Page(props: PageProps<'/tienda/[slug]/admin'>) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F6F4EF]" />}>
      <PanelDeTienda {...props} />
    </Suspense>
  );
}

async function PanelDeTienda({ params }: PageProps<'/tienda/[slug]/admin'>) {
  const { slug } = await params;
  const acceso = await obtenerAcceso(slug);
  if (!acceso) return <NoDisponible texto="Esta dirección no tiene una tienda activa. Si es la tuya, contacta a ReaperSys." />;
  if (acceso.tipo === 'pos') redirect('/pos/login');
  return <Panel slug={slug.toLowerCase()} />;
}
