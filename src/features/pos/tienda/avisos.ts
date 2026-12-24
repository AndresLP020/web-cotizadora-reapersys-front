'use client';

import { useEffect, useRef, useState } from 'react';
import { getPedidosNuevos } from '@/features/pos/lib/api';

const SONIDO_KEY = 'pos-sonido-pedidos';
const REFRESCO_MS = 15_000;

export function sonidoActivado(): boolean {
  try {
    return localStorage.getItem(SONIDO_KEY) === '1';
  } catch {
    return false;
  }
}

export function activarSonido(activo: boolean) {
  try {
    localStorage.setItem(SONIDO_KEY, activo ? '1' : '0');
  } catch {}
  if (activo) sonar();
}

/** Dos tonos cortos, sin archivo de audio. */
function sonar() {
  try {
    const ctx = new AudioContext();
    [880, 1175].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      const t = ctx.currentTime + i * 0.18;
      osc.frequency.value = hz;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(vol).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
    setTimeout(() => void ctx.close(), 1000);
  } catch {}
}

/** Pedidos en línea sin atender. Suena (si se activó) cuando llega uno nuevo. */
export function usePedidosNuevos(activo: boolean): number {
  const [nuevos, setNuevos] = useState(0);
  const ultimo = useRef<number | null>(null);
  useEffect(() => {
    if (!activo) return;
    const consultar = () =>
      getPedidosNuevos()
        .then((r) => {
          if (ultimo.current !== null && r.ultimoId > ultimo.current && sonidoActivado()) sonar();
          ultimo.current = r.ultimoId;
          setNuevos(r.nuevos);
        })
        .catch(() => undefined);
    void consultar();
    const t = setInterval(consultar, REFRESCO_MS);
    return () => clearInterval(t);
  }, [activo]);
  return activo ? nuevos : 0;
}
