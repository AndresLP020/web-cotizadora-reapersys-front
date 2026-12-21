#!/usr/bin/env bash
# Regenera las 25 plantillas de gala (src/features/presentaciones/invitaciones/plantillas/gala) desde las referencias.
#
#   1. html2jsx.py  — HTML de cada diseño → JSX mecánico (estilos en línea → objetos de estilo).
#   2. gala_gen.py  — JSX → componentes TSX (tipografías de next/font, ids SVG únicos, cuenta regresiva, botón).
#   3. gala_bind.py — textos fijos → campos editables; escribe samples.ts. Falla si los datos de ejemplo
#                     no reproducen exactamente los textos del diseño.
#
# Uso: scripts/invitaciones-gala/generar.sh [carpeta-de-salida]   (por defecto, la carpeta de las plantillas)
# Los estilos compartidos (gala.css), countdown.ts, format.ts, names.tsx, types.ts y catalog.ts se mantienen a mano.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="${1:-$HERE/../../src/features/presentaciones/invitaciones/plantillas/gala}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/jsx" "$TMP/tsx"

for f in $(find "$HERE/referencias" -name "*.html" | sort); do
  cat="$(basename "$(dirname "$f")" | cut -c1)"
  python3 -I "$HERE/html2jsx.py" "$f" ivg > "$TMP/jsx/$cat-$(basename "$f" .html).txt"
done
python3 -I "$HERE/gala_gen.py" "$TMP/jsx" "$TMP/tsx"
mkdir -p "$OUT"
python3 -I "$HERE/gala_bind.py" "$TMP/tsx" "$OUT"
