# Invitaciones de gala: generación y comparación

Herramientas para las 25 plantillas de gala (`src/features/presentaciones/invitaciones/plantillas/gala/`):
bodas, XV años, bautizos, presentaciones y cumpleaños de gala.

## Contenido

| Archivo | Qué hace |
| --- | --- |
| `referencias/` | Los 25 HTML aprobados del diseñador (la fuente de verdad visual). |
| `html2jsx.py` | Paso 1: convierte el `<div>` principal de un HTML a JSX mecánico (estilos en línea → objetos de estilo). |
| `gala_gen.py` | Paso 2: JSX → componentes TSX (tipografías de `next/font`, ids SVG únicos por invitación, cuenta regresiva, botón de confirmar). |
| `gala_bind.py` | Paso 3: convierte los textos fijos en campos editables (`GalaContent`) y escribe `samples.ts` (datos de ejemplo y campos que usa cada diseño). |
| `generar.sh` | Ejecuta los tres pasos. |
| `comparar.mjs` | Compara las plantillas con sus referencias, píxel por píxel. |
| `css.py` | Con él se extrajo una vez `gala.css` (estilos compartidos). Hoy `gala.css` se mantiene a mano. |

## Regenerar las plantillas

```bash
npm run invitaciones:gala:generar            # escribe en plantillas/gala/
bash scripts/invitaciones-gala/generar.sh /tmp/salida   # o en otra carpeta, para revisar antes
```

Requiere Python 3 (sin dependencias). Sobrescribe los 25 componentes `N-N-*.tsx` y `samples.ts`. **No** toca los archivos que se
mantienen a mano: `catalog.ts`, `types.ts`, `format.ts`, `names.tsx`, `countdown.ts` y `gala.css`.

`gala_bind.py` tiene, para cada diseño, los datos de ejemplo (`SPEC`) y cómo acomoda cada dato (nombres en una o dos líneas,
formato de fecha, eventos en columnas, en línea o en tabla). Formatea esos datos igual que `gala/format.ts` y exige que cada
texto aparezca **exactamente** en el diseño: si un dato o un formato no coincide, se detiene y dice cuál. Si cambias un formato
en `format.ts`, cambia también su espejo en `gala_bind.py`.

## Comprobar que siguen idénticas a las referencias

Con el sitio en modo desarrollo (`npm run dev`, puerto 3000):

```bash
npm run invitaciones:gala:comparar
OUT_DIR=/tmp/capturas npm run invitaciones:gala:comparar   # además guarda las capturas
```

Crea una página temporal (`src/app/(presentaciones)/zz-qa-gala`), monta las 25 plantillas con sus datos de ejemplo a 540×960,
las captura con movimiento reducido y el reloj fijo (la cuenta regresiva coincide), y la elimina al terminar. Las referencias
se sirven por HTTP local (las tipografías de Google no cargan desde `file://`). Un diseño pasa si difiere en menos de 0.01 %
de los píxeles (antialiasing). Termina con código 1 si alguno es distinto.

Variables opcionales: `BASE_URL` (por defecto `http://localhost:3000`), `CHROME_PATH`, `OUT_DIR`.
