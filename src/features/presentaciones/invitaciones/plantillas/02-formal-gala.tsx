"use client";

import type { CSSProperties } from "react";
import { withBreaks } from "./breaks";
import { alpha, darken, lighten, mix, safeColor, sameColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaGala, fitSize, formatDate, formatTime, horaEnPalabras } from "./format";
import type { TemplateProps } from "./types";
import "./02-formal-gala.css";

const GOLD = "#C9A45C";

/** Paleta del dorado: la del diseño, o derivada del color elegido. */
function palette(gold: string) {
  if (sameColor(gold, GOLD)) {
    return { g: GOLD, dark: "#8C6A2F", light: "#FFF1CC", soft: "#E6C98A", line: "#5A4A2A", glow: "rgba(201,164,92,.35)", a55: "rgba(201,164,92,.55)", a0: "rgba(201,164,92,0)" };
  }
  return {
    g: gold,
    dark: darken(gold, 0.32),
    light: lighten(gold, 0.78),
    soft: lighten(gold, 0.3),
    line: mix(gold, "#0E0E10", 0.58),
    glow: alpha(gold, 0.35),
    a55: alpha(gold, 0.55),
    a0: alpha(gold, 0),
  };
}

/** Plantilla 02 · referencia: disenos/02-formal-gala.html */
export function FormalGala({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const p = palette(safeColor(content.colorAcento, GOLD));
  const vars = { "--g": p.g, "--g-dark": p.dark, "--g-light": p.light, "--g-soft": p.soft, "--g-a55": p.a55, "--g-a0": p.a0 } as CSSProperties;
  // 66px en el diseño (unas 7 letras por línea en mayúsculas espaciadas).
  const titleSize = fitSize(66, content.eventoTitulo, 7, 30);
  const lugar = [content.lugar, content.direccion].filter(Boolean).join("\n");

  return (
    <div ref={fitRef} className="ivt-root ivt02" style={{ width: "540px", height: "960px", boxSizing: "border-box", padding: "28px", position: "relative", overflow: "hidden", background: "radial-gradient(ellipse at 50% 35%, #1C1710 0%, #0E0E10 65%)", fontFamily: "var(--ivf-cormorant), serif", color: "#F3EDE2", ...vars }}>
      <div aria-hidden="true" style={{ position: "absolute", left: "70px", top: "220px", width: "400px", height: "320px", borderRadius: "50%", background: `radial-gradient(closest-side, ${p.glow}, transparent)`, animation: "ivt02-glow 5s ease-in-out infinite" }}></div>
      <div aria-hidden="true">
        <span className="ivt02-dust" style={{ left: "90px", top: "900px", animationDelay: "0s" }}></span>
        <span className="ivt02-dust" style={{ left: "160px", top: "860px", animationDelay: "-3s" }}></span>
        <span className="ivt02-dust" style={{ left: "250px", top: "920px", animationDelay: "-6s" }}></span>
        <span className="ivt02-dust" style={{ left: "330px", top: "880px", animationDelay: "-1.5s" }}></span>
        <span className="ivt02-dust" style={{ left: "410px", top: "910px", animationDelay: "-4.5s" }}></span>
        <span className="ivt02-dust" style={{ left: "460px", top: "870px", animationDelay: "-7.5s" }}></span>
      </div>
      <svg aria-hidden="true" width="540" height="960" viewBox="0 0 540 960" style={{ position: "absolute", inset: "0" }} fill={p.light}>
        <path className="ivt02-spark" style={{ animationDelay: "0s" }} d="M96 300l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" />
        <path className="ivt02-spark" style={{ animationDelay: "-0.8s" }} d="M444 260l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <path className="ivt02-spark" style={{ animationDelay: "-1.6s" }} d="M120 560l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <path className="ivt02-spark" style={{ animationDelay: "-0.4s" }} d="M430 520l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" />
        <path className="ivt02-spark" style={{ animationDelay: "-2s" }} d="M270 120l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
      </svg>
      <div style={{ position: "relative", height: "100%", boxSizing: "border-box", border: `1px solid ${p.g}`, padding: "8px", animation: "ivt02-borderglow 4s ease-in-out infinite" }}>
        <svg className="ivt02-corner" aria-hidden="true" width="70" height="70" viewBox="0 0 70 70" fill="none" stroke={p.g} strokeWidth="1.2" style={{ position: "absolute", top: "14px", left: "14px" }}><path d="M2 68V20Q2 2 20 2h48M10 60V26Q10 10 26 10h34M22 22c10 0 14 4 14 14" /></svg>
        <svg className="ivt02-corner" aria-hidden="true" width="70" height="70" viewBox="0 0 70 70" fill="none" stroke={p.g} strokeWidth="1.2" style={{ position: "absolute", top: "14px", right: "14px", transform: "scaleX(-1)" }}><path d="M2 68V20Q2 2 20 2h48M10 60V26Q10 10 26 10h34M22 22c10 0 14 4 14 14" /></svg>
        <svg className="ivt02-corner" aria-hidden="true" width="70" height="70" viewBox="0 0 70 70" fill="none" stroke={p.g} strokeWidth="1.2" style={{ position: "absolute", bottom: "14px", left: "14px", transform: "scaleY(-1)" }}><path d="M2 68V20Q2 2 20 2h48M10 60V26Q10 10 26 10h34M22 22c10 0 14 4 14 14" /></svg>
        <svg className="ivt02-corner" aria-hidden="true" width="70" height="70" viewBox="0 0 70 70" fill="none" stroke={p.g} strokeWidth="1.2" style={{ position: "absolute", bottom: "14px", right: "14px", transform: "scale(-1)" }}><path d="M2 68V20Q2 2 20 2h48M10 60V26Q10 10 26 10h34M22 22c10 0 14 4 14 14" /></svg>
        <div data-ivt-content style={{ height: "100%", boxSizing: "border-box", border: `1px solid ${p.line}`, padding: "52px 36px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", overflowWrap: "anywhere" }}>
          <svg width="140" height="30" viewBox="0 0 140 30" fill="none" stroke={p.g} strokeWidth="1" aria-hidden="true" style={{ animation: "ivt02-fade 1.2s ease-out both" }}><path d="M0 15h52M88 15h52" /><path d="M70 3l12 12-12 12-12-12z" /><path d="M70 9l6 6-6 6-6-6z" fill={p.g} /><circle cx="46" cy="15" r="2" fill={p.g} /><circle cx="94" cy="15" r="2" fill={p.g} /></svg>
          {content.festejado && <p style={{ margin: "26px 0 0", fontFamily: "var(--ivf-cinzel), serif", fontSize: "calc(13px * var(--ivt-fit, 1))", letterSpacing: "0.32em", textTransform: "uppercase", color: p.g, animation: "ivt02-fade 1.2s ease-out both 0.2s" }}>{content.festejado}</p>}
          {content.subtitulo && <p style={{ margin: "16px 0 0", fontSize: "calc(22px * var(--ivt-fit, 1))", fontStyle: "italic", lineHeight: "1.4", color: "#D8D0C2", animation: "ivt02-fade 1.2s ease-out both 0.4s" }}>{withBreaks(content.subtitulo)}</p>}
          <h1 className="ivt02-gold" style={{ margin: "30px 0 0", fontFamily: "var(--ivf-cinzel), serif", fontWeight: "600", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "1.05", letterSpacing: "0.06em" }}>{withBreaks(content.eventoTitulo)}</h1>
          {content.notaExtra && <p style={{ margin: "16px 0 0", fontSize: "calc(21px * var(--ivt-fit, 1))", fontStyle: "italic", color: p.g }}>{withBreaks(content.notaExtra)}</p>}
          <div style={{ width: "120px", height: "1px", background: `linear-gradient(90deg, transparent, ${p.g}, transparent)`, margin: "34px 0", animation: "ivt02-grow 1.6s ease-out both 0.6s" }}></div>
          <p style={{ margin: "0", fontFamily: "var(--ivf-cinzel), serif", fontSize: "calc(15px * var(--ivt-fit, 1))", letterSpacing: "0.24em", textTransform: "uppercase" }}>{formatDate(content.fecha, fechaGala)}</p>
          {content.hora && <p style={{ margin: "10px 0 0", fontSize: "calc(24px * var(--ivt-fit, 1))" }}>{formatTime(content.hora, horaEnPalabras)}</p>}
          {lugar && <p style={{ margin: "20px 0 0", fontSize: "calc(20px * var(--ivt-fit, 1))", lineHeight: "1.45", color: "#D8D0C2" }}>{withBreaks(lugar)}</p>}
          <div style={{ flexGrow: "1" }}></div>
          {content.dressCode && <p style={{ margin: "0 0 18px", fontFamily: "var(--ivf-cinzel), serif", fontSize: "calc(12px * var(--ivt-fit, 1))", letterSpacing: "0.28em", textTransform: "uppercase", color: "#A8A091" }}>{content.dressCode}</p>}
          <Cta onConfirm={onConfirm} style={{ position: "relative", overflow: "hidden", display: "inline-flex", alignItems: "center", justifyContent: "center", height: "52px", padding: "0 40px", border: `1px solid ${p.g}`, fontFamily: "var(--ivf-cinzel), serif", fontSize: "calc(14px * var(--ivt-fit, 1))", letterSpacing: "0.24em", textTransform: "uppercase", textDecoration: "none", animation: "ivt02-borderglow 3s ease-in-out infinite" }}>{content.textoBoton}</Cta>
        </div>
      </div>
    </div>
  );
}
