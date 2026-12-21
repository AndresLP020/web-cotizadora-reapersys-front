"use client";

import { useEffect, useState } from "react";

/** La Ciudad de México no tiene horario de verano desde 2022: UTC−6 todo el año. */
const EVENT_OFFSET = "-06:00";

const pad = (n: number) => String(n).padStart(2, "0");

function parts(endMs: number, nowMs: number) {
  let s = Math.max(0, Math.floor((endMs - nowMs) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  return { d: String(d), h: pad(h), m: pad(m), s: pad(s) };
}

/**
 * Cuenta regresiva «Faltan: días · horas · min · seg» hasta la fecha y hora del evento (hora del centro de México).
 * Se actualiza cada segundo; muestra 0 cuando la fecha ya pasó. Antes de montarse muestra 0 (como el diseño).
 */
export function useCountdown(localDateTime: string) {
  const end = new Date(`${localDateTime}${EVENT_OFFSET}`).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return now === null || Number.isNaN(end) ? { d: "0", h: "0", m: "0", s: "0" } : parts(end, now);
}
