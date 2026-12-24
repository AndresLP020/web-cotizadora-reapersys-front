import '@/features/tienda/tienda.css';
import { clasesFuentes } from '@/features/tienda/fuentes';

/** Tiendas en línea de los negocios (/tienda/<dirección>). Estilos en src/features/tienda/tienda.css. */
export default function TiendaLayout({ children }: LayoutProps<'/tienda'>) {
  return <div className={`${clasesFuentes} flex flex-1 flex-col`}>{children}</div>;
}
