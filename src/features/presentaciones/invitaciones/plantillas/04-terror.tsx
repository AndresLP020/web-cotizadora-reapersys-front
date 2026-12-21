"use client";

import type { CSSProperties } from "react";
import { withBreaks } from "./breaks";
import { alpha, darken, safeColor, sameColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaTerror, fitSize, formatDate, formatTime, hora24, oneLine } from "./format";
import type { TemplateProps } from "./types";
import "./04-terror.css";

const BLOOD = "#C21F1F";

const cellLabel: CSSProperties = { fontSize: "calc(13px * var(--ivt-fit, 1))", color: "#B3A48A", letterSpacing: "0.2em" };
const cellValue: CSSProperties = { fontSize: "calc(22px * var(--ivt-fit, 1))", marginTop: "4px", overflowWrap: "anywhere" };

/** Plantilla 04 · referencia: disenos/04-terror.html */
export function Terror({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const blood = safeColor(content.colorAcento, BLOOD);
  const deep = sameColor(blood, BLOOD) ? "#7A0C0C" : darken(blood, 0.45);
  const vars = { "--b": blood, "--b-a70": alpha(blood, 0.7), "--b-a80": alpha(blood, 0.8), "--b-a0": alpha(blood, 0) } as CSSProperties;
  // 88px en el diseño (unas 9 letras por línea).
  const titleSize = fitSize(88, content.eventoTitulo, 9, 40);
  // Franja de 3 columnas: noche, hora y disfraz (dress code).
  const cells = [
    { label: "NOCHE", value: formatDate(content.fecha, fechaTerror) },
    { label: "HORA", value: content.hora ? formatTime(content.hora, hora24) : "" },
    { label: "DISFRAZ", value: content.dressCode },
  ].filter((c) => c.value);
  const lugar = [content.lugar, content.direccion].filter(Boolean).join(", ");
  // Con datos más largos que los del diseño se separan las columnas (con los del diseño queda idéntico).
  const longCells = cells.reduce((n, c) => n + c.value.length, 0) > 26;
  return (
    <div ref={fitRef} className="ivt-root ivt04" style={{ width: "540px", height: "960px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: "radial-gradient(circle at 68% 18%, #3A2020 0%, #0A0707 58%)", fontFamily: "var(--ivf-special-elite), monospace", color: "#E8DCC6", ...vars }}>
      <svg aria-hidden="true" width="540" height="430" viewBox="0 0 540 430" style={{ position: "absolute", top: "14px", left: "0" }}>
        <g style={{ animation: "ivt04-moon 4s ease-in-out infinite" }}><circle cx="370" cy="90" r="70" fill="#E8DCC6" /><circle cx="350" cy="70" r="10" fill="#CFC2A8" /><circle cx="392" cy="110" r="14" fill="#CFC2A8" /><circle cx="385" cy="62" r="6" fill="#CFC2A8" /></g>
        <path d="M40 430 L70 260 L60 200 L90 240 L95 150 L120 230 L150 170 L130 260 L160 430z" fill="#050303" />
        <path d="M95 150 l-30 -40 M95 150 l20 -50 M150 170 l40 -30 M90 240 l-50 -10 M65 110 l-14 -20 M190 140 l12 -24" stroke="#050303" strokeWidth="6" strokeLinecap="round" />
        <path d="M190 140 l12 -24" stroke="#050303" strokeWidth="4" />
        <path d="M206 116 v26" stroke="#3A2A20" strokeWidth="1.5" />
        <path d="M198 142 h16 l-2 18 h-12z" fill="#050303" />
        <path d="M260 430 v-160 l44 -56 l44 56 v160z" fill="#050303" />
        <path d="M304 196 l8 -20 l8 20" fill="#050303" />
        <rect className="ivt04-fl" x="294" y="300" width="20" height="34" fill="#E05A2B" />
        <rect className="ivt04-fl" style={{ animationDelay: "-1.7s" }} x="322" y="360" width="16" height="26" fill="#E0A42B" />
        <ellipse className="ivt04-eye" cx="458" cy="350" rx="6" ry="4" fill="#E6F23A" />
        <ellipse className="ivt04-eye" cx="478" cy="350" rx="6" ry="4" fill="#E6F23A" />
        <path d="M360 430 c10-30 20-40 30-40 s20 10 30 40z M430 430 v-40 h6 v40z M450 430 v-50 h6 v50z" fill="#050303" />
      </svg>
      <div aria-hidden="true" style={{ position: "absolute", left: "-120px", top: "400px", width: "800px", height: "140px", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(200,190,180,.18), transparent)", filter: "blur(6px)", animation: "ivt04-fog 14s ease-in-out infinite" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", left: "-200px", top: "460px", width: "900px", height: "120px", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(200,190,180,.14), transparent)", filter: "blur(8px)", animation: "ivt04-fog 18s ease-in-out infinite -6s" }}></div>
      <div className="ivt04-batw" aria-hidden="true" style={{ top: "150px", left: "0" }}><svg width="46" height="22" viewBox="0 0 46 22"><path d="M23 8c-3-6-8-8-12-6 2 2 2 5 0 7-3-2-7-2-11 1 5 1 8 4 9 8 3-3 7-4 11-2l3 6 3-6c4-2 8-1 11 2 1-4 4-7 9-8-4-3-8-3-11-1-2-2-2-5 0-7-4-2-9 0-12 6z" fill="#050303" /></svg></div>
      <div className="ivt04-batw" aria-hidden="true" style={{ top: "230px", left: "0", animationDelay: "-4s", animationDuration: "11s" }}><svg width="30" height="14" viewBox="0 0 46 22"><path d="M23 8c-3-6-8-8-12-6 2 2 2 5 0 7-3-2-7-2-11 1 5 1 8 4 9 8 3-3 7-4 11-2l3 6 3-6c4-2 8-1 11 2 1-4 4-7 9-8-4-3-8-3-11-1-2-2-2-5 0-7-4-2-9 0-12 6z" fill="#050303" /></svg></div>
      <div className="ivt04-batw" aria-hidden="true" style={{ top: "110px", left: "0", animationDelay: "-7s", animationDuration: "8s" }}><svg width="36" height="18" viewBox="0 0 46 22"><path d="M23 8c-3-6-8-8-12-6 2 2 2 5 0 7-3-2-7-2-11 1 5 1 8 4 9 8 3-3 7-4 11-2l3 6 3-6c4-2 8-1 11 2 1-4 4-7 9-8-4-3-8-3-11-1-2-2-2-5 0-7-4-2-9 0-12 6z" fill="#050303" /></svg></div>
      <svg aria-hidden="true" width="540" height="120" viewBox="0 0 540 120" style={{ position: "absolute", top: "0", left: "0" }} fill={blood}>
        <rect x="0" y="0" width="540" height="20" />
        <rect className="ivt04-d" x="18" y="10" width="16" height="34" rx="8" />
        <rect className="ivt04-d" style={{ animationDelay: "-1s" }} x="70" y="10" width="22" height="58" rx="11" />
        <rect className="ivt04-d" style={{ animationDelay: "-2.2s" }} x="128" y="10" width="14" height="26" rx="7" />
        <rect className="ivt04-d" style={{ animationDelay: "-0.4s" }} x="176" y="10" width="20" height="48" rx="10" />
        <rect className="ivt04-d" style={{ animationDelay: "-1.6s" }} x="236" y="10" width="16" height="30" rx="8" />
        <rect className="ivt04-d" style={{ animationDelay: "-2.8s" }} x="288" y="10" width="24" height="66" rx="12" />
        <rect className="ivt04-d" style={{ animationDelay: "-0.8s" }} x="350" y="10" width="14" height="28" rx="7" />
        <rect className="ivt04-d" style={{ animationDelay: "-2s" }} x="398" y="10" width="20" height="50" rx="10" />
        <rect className="ivt04-d" style={{ animationDelay: "-3s" }} x="452" y="10" width="16" height="34" rx="8" />
        <rect className="ivt04-d" style={{ animationDelay: "-1.3s" }} x="500" y="10" width="22" height="56" rx="11" />
      </svg>
      <div aria-hidden="true" style={{ position: "absolute", top: "70px", left: "293px", width: "14px", height: "18px", borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: blood, animation: "ivt04-drop 3.5s ease-in infinite" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "64px", left: "75px", width: "12px", height: "15px", borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: blood, animation: "ivt04-drop 4.2s ease-in infinite -1.5s" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "#DDE6FF", opacity: "0", mixBlendMode: "screen", animation: "ivt04-lightning 7s linear infinite" }}></div>
      <div data-ivt-content style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: "448px 44px 36px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <p style={{ margin: "0", fontSize: "calc(16px * var(--ivt-fit, 1))", letterSpacing: "0.3em", textTransform: "uppercase", color: "#B3A48A" }}>{oneLine(content.subtitulo)}</p>
        <h1 style={{ margin: "8px 0 0", fontFamily: "var(--ivf-creepster), cursive", fontWeight: "400", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "0.95", color: blood, letterSpacing: "0.02em", animation: "ivt04-glitch 5s infinite", overflowWrap: "anywhere" }}>{withBreaks(content.eventoTitulo)}</h1>
        {content.notaExtra && <p style={{ margin: "12px 0 0", fontSize: "calc(18px * var(--ivt-fit, 1))", lineHeight: "1.5" }}>{oneLine(content.notaExtra)}</p>}
        <div style={{ marginTop: "22px", width: "100%", borderTop: "1px dashed #6B5A48", borderBottom: "1px dashed #6B5A48", padding: "16px 0", display: "flex", justifyContent: "space-around", ...(longCells ? { gap: "18px" } : {}) }}>
          {cells.map((c) => (
            // Fecha y hora no se parten; el último dato (disfraz) es el que se acomoda en varias líneas.
            <div key={c.label} style={c.label === "DISFRAZ" ? { minWidth: 0, flex: "0 1 auto" } : { flexShrink: 0, whiteSpace: "nowrap" }}>
              <div style={cellLabel}>{c.label}</div>
              <div style={cellValue}>{c.value}</div>
            </div>
          ))}
        </div>
        {lugar && <p style={{ margin: "16px 0 0", fontSize: "calc(17px * var(--ivt-fit, 1))", lineHeight: "1.5" }}>{lugar}</p>}
        <div style={{ flexGrow: "1" }}></div>
        <Cta onConfirm={onConfirm} style={{ display: "inline-flex", alignItems: "center", gap: "12px", height: "56px", padding: "0 32px", background: deep, border: `1px solid ${blood}`, fontSize: "calc(18px * var(--ivt-fit, 1))", letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none", animation: "ivt04-heart 1.6s ease-in-out infinite" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 3a7 7 0 0 0-7 7v3l-1 4h4l1 3h6l1-3h4l-1-4v-3a7 7 0 0 0-7-7z" /><circle cx="9" cy="11" r="1.5" /><circle cx="15" cy="11" r="1.5" /></svg>
          {content.textoBoton}
        </Cta>
      </div>
    </div>
  );
}
