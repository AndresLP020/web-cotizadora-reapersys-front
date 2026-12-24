import type { Metadata } from 'next';
import { VistaPrevia } from '@/features/tienda/VistaPrevia';

/** Vista previa que el panel muestra en un iframe. Sin el token que le envía el panel no carga nada. */
export const metadata: Metadata = { title: 'Vista previa de la tienda', robots: { index: false, follow: false } };

export default function Page() {
  return <VistaPrevia />;
}
