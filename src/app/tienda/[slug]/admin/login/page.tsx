import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Acceso } from '@/features/tienda-admin/Acceso';
import { obtenerAcceso } from '@/features/tienda-admin/servidor';
import { NoDisponible } from '@/features/tienda/Marco';

export const instant = false;
export const metadata: Metadata = { title: { absolute: 'Entrar a la administración' }, robots: { index: false, follow: false } };

export default function Page(props: PageProps<'/tienda/[slug]/admin/login'>) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F6F4EF]" />}>
      <AccesoDeTienda {...props} />
    </Suspense>
  );
}

async function AccesoDeTienda({ params, searchParams }: PageProps<'/tienda/[slug]/admin/login'>) {
  const [{ slug }, { motivo }] = await Promise.all([params, searchParams]);
  const acceso = await obtenerAcceso(slug);
  if (!acceso) return <NoDisponible texto="Esta dirección no tiene una tienda activa. Si es la tuya, contacta a ReaperSys." />;
  if (acceso.tipo === 'pos') redirect('/pos/login');
  return <Acceso slug={slug.toLowerCase()} marca={acceso.marca} vencida={motivo === 'sesion'} />;
}
