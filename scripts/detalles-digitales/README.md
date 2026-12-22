# Detalles digitales que dibuja el sitio

Herramientas de las 7 plantillas de «Detalles digitales» que el sitio dibuja por sí mismo
(`src/features/digital/detalles/`): Flores amarillas (Jardín de luz, Ramo que se arma, Código que florece,
Universo de frases) y Virales (Corazón de estrellas, Galaxia de amor · Día de la Novia, Ramo de flores moradas).

## Cómo funcionan

- **Catálogo y precio:** son plantillas normales del catálogo (`digital_templates`, se editan en el panel). El seed las
  crea publicadas, «Por cotizar», con su demo en `/detalles-digitales/demo/<slug>`. Las categorías «Flores amarillas»
  y «Virales» también salen del seed.
- **Editor:** «Personaliza» reconoce el slug (`detalles/registry.ts`) y muestra los campos del diseño (frases, anillos,
  carta, chat, canción…) con la vista previa en vivo del detalle real. Se pide igual que siempre (sin cobro en línea).
- **Enlace público:** en «Pedidos digitales» del panel, «Publicar detalle» crea `/d/<slug>` con los datos, fotos y canción
  del pedido y lo guarda como link final. «Despublicar» lo quita.

## Contenido

| Archivo | Qué hace |
| --- | --- |
| `referencias/` | Los 7 HTML aprobados (la fuente de verdad visual). |
| `generar.py` | Convierte cada HTML en su componente (`detalles/disenos/<slug>.tsx` + `.css`) y escribe `textos.ts`. |
| `comparar.mjs` | Compara cada detalle con su referencia, píxel por píxel, en varios momentos de la animación. |
| `miniaturas.mjs` | Captura la portada de cada detalle para el catálogo (`public/detalles-digitales/miniaturas/`). |

## Regenerar los componentes

```bash
python3 -I scripts/detalles-digitales/generar.py
```

Conversión mecánica: estilos en línea → objetos de estilo, `<template data-if>` → estados de React (se montan de nuevo
al abrir, así las animaciones arrancan desde cero), `data-on` → `onClick`, clases/@keyframes/ids con prefijo por diseño
y las partículas con sus posiciones y retrasos exactos del archivo. Los textos de ejemplo se cambian por campos según el
`SPEC` de cada diseño; si un texto no aparece exactamente una vez, el script se detiene. **No edites a mano** los archivos
de `disenos/`: cambia la referencia o el `SPEC` y regenera. Se mantienen a mano: `runtime.tsx` (estados y ayudantes),
`registry.ts` (campos y textos de ejemplo), `stage.tsx`, `detalles.css`, `fonts.ts` y `detalle-player.tsx`.

## Comprobar que siguen idénticos

Con el sitio en modo desarrollo (`npm run dev`):

```bash
npm run detalles:comparar
OUT_DIR=/tmp/capturas SIZES=390x844,375x812,1440x900 npm run detalles:comparar
npm run detalles:miniaturas      # vuelve a capturar las portadas del catálogo
```

Cada momento (portada, sorpresa a 1.5 s, 4 s, 8 s y 15 s, la carta, «Ver de nuevo») se captura en el sitio y en la
referencia con las animaciones pausadas en el mismo instante. A 390×844 falla si algo difiere en más del 0.5 % de los
píxeles; en otros tamaños solo guarda capturas (el escalado cambia el suavizado).
