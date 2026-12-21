"use client";

import { type DependencyList, useLayoutEffect, useRef } from "react";

/**
 * Ajuste automático del texto: si el contenido de la plantilla no cabe en el lienzo de 540×960,
 * reduce la variable --ivt-fit (multiplica los tamaños de letra) hasta que quepa. Los márgenes y
 * posiciones del diseño no cambian; con los textos del diseño el factor se queda en 1.
 *
 * La medición usa offsetTop/offsetHeight (ignoran las transformaciones), así las animaciones de
 * entrada (títulos que suben, sellos que caen) no cuentan como desbordes.
 */
export function useAutoFit<T extends HTMLElement>(deps: DependencyList) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const col = root.matches("[data-ivt-content]") ? root : root.querySelector<HTMLElement>("[data-ivt-content]");
    if (!col) return;

    const overflows = () => {
      // `data-ivt-limit`: alto visible de la columna cuando algo la tapa (la tarjeta que asoma del sobre).
      const visible = Number(col.dataset.ivtLimit);
      const limit = Math.min(col.clientHeight - parseFloat(getComputedStyle(col).paddingBottom || "0"), visible > 0 ? visible : Infinity);
      const colRect = col.getBoundingClientRect();
      // El lienzo puede estar escalado (transform): se convierten las medidas a px del diseño.
      const scale = col.offsetHeight ? colRect.height / col.offsetHeight : 1;
      let bottom = 0;
      for (const child of Array.from(col.children)) {
        const cs = getComputedStyle(child);
        if (cs.position === "absolute" || cs.position === "fixed") continue;
        let end: number;
        if (child instanceof HTMLElement) {
          // Distancia desde el borde interno de la columna (si la columna no está posicionada, se descuenta su borde).
          const top = child.offsetParent === col ? child.offsetTop : child.offsetTop - col.offsetTop - col.clientTop;
          end = top + child.offsetHeight;
        } else {
          // SVG (separadores, adornos): no tienen offsetTop; se usa su caja (no llevan animaciones de entrada que la muevan).
          end = (child.getBoundingClientRect().bottom - colRect.top) / (scale || 1) - col.clientTop;
        }
        bottom = Math.max(bottom, end + parseFloat(cs.marginBottom || "0"));
      }
      // Si cabe, el espaciador flexible lleva el último bloque justo al límite (bottom = limit).
      // Medio píxel de tolerancia: offsetTop/offsetHeight se redondean a enteros.
      return bottom > limit + 0.5;
    };

    const fit = () => {
      root.style.setProperty("--ivt-fit", "1");
      if (!overflows()) return;
      let lo = 0.4;
      let hi = 1;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        root.style.setProperty("--ivt-fit", mid.toFixed(4));
        if (overflows()) hi = mid;
        else lo = mid;
      }
      root.style.setProperty("--ivt-fit", lo.toFixed(4));
    };

    fit();
    // Las tipografías pueden terminar de cargar después (cambian las medidas): se vuelve a ajustar
    // cuando están listas y cada vez que termina de cargar alguna.
    let alive = true;
    const refit = () => alive && fit();
    void document.fonts?.ready.then(refit);
    document.fonts?.addEventListener("loadingdone", refit);
    return () => {
      alive = false;
      document.fonts?.removeEventListener("loadingdone", refit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- las dependencias las define la plantilla (su contenido)
  }, deps);

  return ref;
}
