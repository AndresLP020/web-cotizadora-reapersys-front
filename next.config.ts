import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1").origin;
/**
 * Origen de la API real a la que se reenvía `/api/v1/*` y `/api/pos/*` (p. ej. https://reapersys-api.onrender.com).
 * Con él, el navegador solo habla con este mismo dominio: la cookie de sesión del panel es de primera parte
 * aunque la API viva en otro dominio (Vercel → Render). Sin él no hay reenvío (desarrollo local).
 */
const apiProxyTarget = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");
/**
 * En el monorepo (npm workspaces) `next` queda instalado en la raíz y no en frontend/node_modules.
 * Como frontend/ tiene su propio .git y package-lock.json (repo de Vercel), Turbopack tomaría frontend/
 * como raíz y no encontraría el paquete. En ese caso se usa la raíz del monorepo; en Vercel, la propia.
 */
const monorepoRoot = path.resolve(__dirname, "..");
const workspaceRoot =
  !fs.existsSync(path.join(__dirname, "node_modules", "next")) &&
  fs.existsSync(path.join(monorepoRoot, "node_modules", "next"))
    ? monorepoRoot
    : undefined;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/**
 * Content Security Policy sin nonces: un nonce obligaría a renderizar cada página por petición
 * y se perderían el prerenderizado y la navegación instantánea del sitio público.
 * Por eso script-src admite inline (hidratación de Next y JSON-LD), pero todo lo demás se restringe:
 * solo se conecta a la propia API, no se puede embeber el sitio ni enviar formularios a terceros.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Las imágenes de vista previa de las plantillas las sirve la API.
  `img-src 'self' blob: data: ${apiOrigin}`,
  "font-src 'self'",
  // Canciones de los detalles digitales (las sirve la API) y la que se elige en el editor (blob:).
  `media-src 'self' blob: ${apiOrigin}`,
  `connect-src 'self' ${apiOrigin}${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(siteUrl.startsWith("https://") ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(siteUrl.startsWith("https://") ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Calidades usadas por <Image quality={...}> en el sitio (Next 16 rechaza las no listadas).
  images: { qualities: [60, 70, 72, 75] },
  // Servidor autocontenido para la imagen de Docker; Vercel usa su propio empaquetado.
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  ...(workspaceRoot ? { outputFileTracingRoot: workspaceRoot } : {}),
  turbopack: {
    ...(workspaceRoot ? { root: workspaceRoot } : {}),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    // /api/pos/*: API del punto de venta, servida por el mismo backend.
    return apiProxyTarget
      ? [
          { source: "/api/v1/:path*", destination: `${apiProxyTarget}/api/v1/:path*` },
          { source: "/api/pos/:path*", destination: `${apiProxyTarget}/api/pos/:path*` },
        ]
      : [];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // La vista previa de la tienda en línea se muestra dentro del panel del negocio (/pos), en este mismo sitio.
      {
        source: "/tienda/vista-previa",
        headers: [
          { key: "Content-Security-Policy", value: csp.replace("frame-ancestors 'none'", "frame-ancestors 'self'") },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      // El service worker y su página sin conexión se revisan en cada visita para que las actualizaciones lleguen.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
      { source: "/offline.html", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
