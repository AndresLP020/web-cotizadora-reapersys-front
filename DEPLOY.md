# Despliegue del frontend en Vercel

Requisito: la API ya desplegada en Render (ver el repositorio del backend) y su URL, p. ej. `https://reapersys-api.onrender.com`.

## 1. Proyecto en Vercel

1. Vercel → **Add New → Project** → importa este repositorio. Framework: **Next.js** (detectado). No cambies los comandos.
2. **Environment Variables** (Production):

| Variable | Valor | Para qué |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<tu-proyecto>.vercel.app` (o tu dominio) | Metadatos, sitemap, CSP |
| `NEXT_PUBLIC_API_URL` | `https://<tu-proyecto>.vercel.app/api/v1` | El navegador llama a la API **a través del propio sitio** |
| `API_PROXY_TARGET` | `https://reapersys-api.onrender.com` | Destino real del reenvío de `/api/v1/*` |
| `API_INTERNAL_URL` | `https://reapersys-api.onrender.com/api/v1` | Las páginas del servidor llaman directo a Render |

3. **Deploy**. Después, en Render, pon esta misma URL en `PUBLIC_APP_URL` y `CORS_ORIGINS` y vuelve a desplegar la API.

### ¿Por qué el reenvío?

Vercel (`*.vercel.app`) y Render (`*.onrender.com`) son dominios distintos: el navegador no enviaría la cookie de sesión
del panel a otro dominio. Con `API_PROXY_TARGET`, el navegador solo habla con el sitio de Vercel y Vercel reenvía `/api/v1/*`
a Render, así que el inicio de sesión del panel funciona en todos los navegadores.

## 2. Dominio propio (opcional)

Vercel → **Settings → Domains** → agrega tu dominio y sigue las instrucciones de DNS. Luego actualiza
`NEXT_PUBLIC_SITE_URL` y `NEXT_PUBLIC_API_URL` con el dominio, redepliega, y actualiza `PUBLIC_APP_URL` y `CORS_ORIGINS` en Render.

## 3. Comprobación

- `https://<tu-sitio>/api/v1/health` responde (pasa por el reenvío).
- El inicio muestra paquetes y la sección de testimonios.
- `https://<tu-sitio>/admin` permite iniciar sesión con el usuario creado con `user:create`.

> Las variables `NEXT_PUBLIC_*` se incrustan al compilar: si las cambias, vuelve a desplegar.

## 4. Punto de venta (`/pos`)

El punto de venta está integrado en este sitio: inicio de sesión en `/pos/login` (botón **Punto de venta** del
encabezado) y el sistema en `/pos/*`. Llama a la misma API en `/api/pos` (derivada de `NEXT_PUBLIC_API_URL`),
y `API_PROXY_TARGET` también reenvía `/api/pos/*`, así que no necesita variables adicionales.

## 5. Tarjetas NFC e invitaciones digitales

Forman parte de este mismo sitio (`src/features/presentaciones`, rutas en `src/app/(presentaciones)`):

- **Tarjetas NFC:** `/t/[slug]` (contacto descargable en `/t/[slug]/vcard`). Perfiles en `tarjetas-nfc/profiles.ts`.
- **Invitaciones digitales animadas** (33 plantillas en `src/features/presentaciones/invitaciones/plantillas`: 8 de fiesta y,
  en `gala/`, 25 de gala para bodas, XV años, bautizos, presentaciones y cumpleaños de gala):
  - Apartado propio: `/invitaciones` (botón en el menú de servicios, el pie y el inicio; distinto de «Detalles digitales»), con la galería
    en pestañas por tipo de evento. Demo a pantalla completa: `/invitaciones/demo/[plantilla]`.
  - Editor: `/invitaciones/crear/[plantilla]` → guarda en la API y muestra el enlace, WhatsApp, QR y el enlace privado del anfitrión.
  - Invitación pública: `/i/[slug]` (confirmación de asistencia, «Agregar al calendario» en `/i/[slug]/calendario`, «Cómo llegar»).
    Las de gala llevan un «Cómo llegar» por evento, un evento de calendario por bloque y cuenta regresiva en hora del centro de México.
  - Panel del anfitrión: `/panel/[slug]?key=…` (confirmados, total de asistentes, exportar CSV). La clave solo se muestra al crear.
  - Administración: panel → **Invitaciones digitales** (`invitations:manage`).
  - Cada plantilla es un lienzo de 540×960 que se escala; el texto se ajusta solo para no salirse (`auto-fit.ts`).
    Las tipografías se sirven desde el sitio con `next/font` (`plantillas/fonts.ts`).
  - Plantillas de gala: se generan de los HTML de referencia y se comparan con ellos píxel por píxel
    (`scripts/invitaciones-gala/README.md`, `npm run invitaciones:gala:generar` y `npm run invitaciones:gala:comparar`).
  - No requiere variables de entorno nuevas. `/i/` y `/panel/` nunca se indexan.

Los perfiles de las tarjetas se leen solo con `getProfile`, para poder moverlos después a la API sin tocar las páginas.

### Tarjetas NFC que dibuja el sitio

Los 35 diseños (16 estándar y 19 Premium) aparecen en `/tarjetas-nfc` después de correr `npm run seed` en la API (no toca los que ya existen). Cada
pedido se publica desde **Pedidos de detalles y NFC**: ahí salen la dirección para grabar en el chip (`/t/nombre?nfc`), el
enlace privado para que el cliente edite su página y el archivo de impresión.

El precio de los Premium se captura aparte, en **Diseños NFC → Precio por tarjeta**. Mientras esté vacío, el sitio muestra
«Por cotizar». Al actualizar, publica primero la API y después el sitio.
