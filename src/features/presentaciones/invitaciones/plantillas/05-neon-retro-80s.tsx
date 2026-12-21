"use client";

import type { CSSProperties } from "react";
import { withBreaks } from "./breaks";
import { alpha, safeColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaPuntos, fitSize, formatDate, formatTime, hora24, oneLine } from "./format";
import { useSvgIds } from "./svg-ids";
import type { TemplateProps } from "./types";
import "./05-neon-retro-80s.css";

const NEON = "#00F0FF";

const cellLabel: CSSProperties = { fontSize: "calc(13px * var(--ivt-fit, 1))", letterSpacing: "0.2em", color: "#C9B8F0" };
const cellValue: CSSProperties = { fontSize: "calc(26px * var(--ivt-fit, 1))", fontWeight: "700", overflowWrap: "anywhere" };

/** Plantilla 05 · referencia: disenos/05-neon-retro-80s.html */
export function NeonRetro({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const neon = safeColor(content.colorAcento, NEON);
  const ids = useSvgIds("sunG", "sunC", "fadeTop");
  const vars = { "--n": neon, "--n-a35": alpha(neon, 0.35), "--n-a75": alpha(neon, 0.75) } as CSSProperties;
  // 78px en el diseño (Monoton es muy ancha: unas 6 letras por línea).
  const titleSize = fitSize(78, content.eventoTitulo, 6, 30);
  const cells = [
    { label: "FECHA", value: formatDate(content.fecha, fechaPuntos) },
    { label: "HORA", value: content.hora ? formatTime(content.hora, hora24) : "" },
    { label: "LOOK", value: content.dressCode },
  ].filter((c) => c.value);
  const lugar = [content.lugar, content.direccion].filter(Boolean).join(" · ");
  return (
    <div ref={fitRef} className="ivt-root ivt05" style={{ width: "540px", height: "960px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: "linear-gradient(180deg, #0B0420 0%, #2A0A4A 50%, #4A0E5C 58%, #0B0420 59%)", fontFamily: "var(--ivf-rajdhani), sans-serif", color: "#F5F0FF", ...vars }}>
      <svg aria-hidden="true" width="540" height="560" viewBox="0 0 540 560" style={{ position: "absolute", top: "0", left: "0" }}>
        <defs>
          <linearGradient id={ids.sunG} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE45C" /><stop offset=".55" stopColor="#FF7A59" /><stop offset="1" stopColor="#FF2E97" /></linearGradient>
          <clipPath id={ids.sunC}><circle cx="270" cy="470" r="170" /></clipPath>
        </defs>
        <circle className="ivt05-tw" cx="70" cy="120" r="1.6" fill="#FFFFFF" /><circle className="ivt05-tw" style={{ animationDelay: "-0.7s" }} cx="460" cy="80" r="2" fill="#FFFFFF" /><circle className="ivt05-tw" style={{ animationDelay: "-1.2s" }} cx="410" cy="220" r="1.5" fill="#FFFFFF" /><circle className="ivt05-tw" style={{ animationDelay: "-0.3s" }} cx="130" cy="260" r="1.5" fill="#FFFFFF" /><circle className="ivt05-tw" style={{ animationDelay: "-1.6s" }} cx="40" cy="330" r="1.8" fill="#FFFFFF" /><circle className="ivt05-tw" style={{ animationDelay: "-0.9s" }} cx="500" cy="300" r="1.4" fill="#FFFFFF" />
        <g style={{ animation: "ivt05-sunpulse 4s ease-in-out infinite" }}>
          <g clipPath={`url(#${ids.sunC})`}>
            <rect x="100" y="300" width="340" height="260" fill={`url(#${ids.sunG})`} />
            <g style={{ animation: "ivt05-stripes 2s linear infinite" }} fill="#2A0A4A">
              <rect x="100" y="400" width="340" height="5" />
              <rect x="100" y="430" width="340" height="8" />
              <rect x="100" y="460" width="340" height="11" />
              <rect x="100" y="490" width="340" height="14" />
              <rect x="100" y="520" width="340" height="17" />
              <rect x="100" y="550" width="340" height="20" />
            </g>
          </g>
        </g>
        <path d="M0 560 L60 500 L110 530 L170 470 L230 540 L260 560z M280 560 L330 520 L380 480 L430 520 L480 490 L540 540 V560z" fill="#14062A" stroke="#FF2E97" strokeWidth="1.5" />
      </svg>
      <div aria-hidden="true" style={{ position: "absolute", top: "70px", left: "470px", width: "90px", height: "2px", background: "linear-gradient(90deg, #FFFFFF, transparent)", transform: "rotate(-26deg)", animation: "ivt05-shoot 6s ease-out infinite" }}></div>
      <svg aria-hidden="true" width="540" height="400" viewBox="0 0 540 400" style={{ position: "absolute", top: "560px", left: "0", overflow: "hidden" }}>
        <g stroke={neon} strokeWidth="1.6" style={{ filter: `drop-shadow(0 0 4px ${neon})` }}>
          <path d="M270 0v400M240 0L150 400M300 0l90 400M210 0L30 400M330 0l180 400M180 0L-90 400M360 0l270 400M150 0L-210 400M390 0l390 400" opacity="0.75" />
          <line className="ivt05-hl" x1="0" y1="0" x2="540" y2="0" />
          <line className="ivt05-hl" x1="0" y1="0" x2="540" y2="0" style={{ animationDelay: "-0.4s" }} />
          <line className="ivt05-hl" x1="0" y1="0" x2="540" y2="0" style={{ animationDelay: "-0.8s" }} />
          <line className="ivt05-hl" x1="0" y1="0" x2="540" y2="0" style={{ animationDelay: "-1.2s" }} />
          <line className="ivt05-hl" x1="0" y1="0" x2="540" y2="0" style={{ animationDelay: "-1.6s" }} />
          <line className="ivt05-hl" x1="0" y1="0" x2="540" y2="0" style={{ animationDelay: "-2s" }} />
        </g>
        <rect x="0" y="0" width="540" height="40" fill={`url(#${ids.fadeTop})`} />
        <defs><linearGradient id={ids.fadeTop} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0420" /><stop offset="1" stopColor="#0B0420" stopOpacity="0" /></linearGradient></defs>
      </svg>
      <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 4px)", animation: "ivt05-scan 0.6s linear infinite", pointerEvents: "none" }}></div>
      <div data-ivt-content style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: "56px 40px 40px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <p style={{ margin: "0", fontSize: "calc(18px * var(--ivt-fit, 1))", fontWeight: "700", letterSpacing: "0.4em", textTransform: "uppercase", color: "#FFE45C", textShadow: "0 0 10px rgba(255,228,92,.6)" }}>{oneLine(content.subtitulo)}</p>
        <h1 style={{ margin: "22px 0 0", fontFamily: "var(--ivf-monoton), cursive", fontWeight: "400", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "1.05", color: "#FFFFFF", animation: "ivt05-neon 3.5s infinite", overflowWrap: "anywhere" }}>{withBreaks(content.eventoTitulo)}</h1>
        {content.notaExtra && <p style={{ margin: "18px 0 0", fontSize: "calc(28px * var(--ivt-fit, 1))", fontWeight: "700", letterSpacing: "0.24em", color: "#FFFFFF", animation: "ivt05-rgb 0.3s steps(2) infinite" }}>{oneLine(content.notaExtra)}</p>}
        <div style={{ flexGrow: "1" }}></div>
        <div style={{ width: "100%", boxSizing: "border-box", padding: "20px 22px", background: "rgba(11, 4, 32, 0.86)", border: `2px solid ${neon}`, borderRadius: "6px", animation: "ivt05-cardglow 2.5s ease-in-out infinite" }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(1, cells.length)}, minmax(0, 1fr))`, gap: "12px" }}>
            {cells.map((c) => (
              <div key={c.label}>
                <div style={cellLabel}>{c.label}</div>
                <div style={cellValue}>{c.value}</div>
              </div>
            ))}
          </div>
          {lugar && <p style={{ margin: "14px 0 0", fontSize: "calc(18px * var(--ivt-fit, 1))", fontWeight: "500" }}>{lugar}</p>}
        </div>
        <Cta onConfirm={onConfirm} style={{ marginTop: "22px", display: "inline-flex", alignItems: "center", gap: "10px", justifyContent: "center", height: "58px", padding: "0 40px", background: "linear-gradient(90deg, #FFE45C, #FF2E97, #A66BFF, #FFE45C)", backgroundSize: "200% 100%", borderRadius: "999px", fontSize: "calc(20px * var(--ivt-fit, 1))", fontWeight: "700", letterSpacing: "0.18em", textTransform: "uppercase", textDecoration: "none", boxShadow: "0 0 24px rgba(255,46,151,.6)", animation: "ivt05-grad 3s linear infinite" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
          {content.textoBoton}
        </Cta>
      </div>
    </div>
  );
}
