import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Panel privado, punto de venta, cotizaciones individuales (enlaces con token) e invitaciones
      // digitales y paneles de confirmaciones (privados, se comparten por enlace) fuera de buscadores.
      disallow: ["/admin", "/pos", "/cotizacion/", "/i/", "/panel/", "/tienda/vista-previa", "/tienda/*/pedido/", "/tienda/*/admin"],
    },
    sitemap: new URL("/sitemap.xml", publicEnv.NEXT_PUBLIC_SITE_URL).toString(),
  };
}
