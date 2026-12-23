# Tarjetas NFC: los 16 diseños que dibuja el sitio

`referencias/` son los archivos HTML aprobados. El código vive en `src/features/digital/tarjetas`:

- `registry.ts`: datos de cada diseño (filtro, material, campos que usa, textos de ejemplo).
- `designs/`: 01–06 con su propio componente; 07–16 comparten `pyme.tsx` con un tema de `pyme-themes.ts`.
- `render.ts`: archivo de impresión (300 dpi, 85.6 × 54 mm + 3 mm de sangrado) e imagen para compartir.

```bash
npm run tarjetas:generar      # rehace los temas de PyMEs a partir de las referencias
npm run tarjetas:comparar     # compara cada diseño con su referencia, píxel por píxel (requiere npm run dev e internet)
npm run tarjetas:miniaturas   # rehace public/tarjetas-nfc/miniaturas (requiere npm run dev)
```

En las caras de la tarjeta no mezcles `border` con `border-bottom` (o similares) en un mismo estilo: al copiar la tarjeta
para imprimirla, el navegador pierde esa combinación.
