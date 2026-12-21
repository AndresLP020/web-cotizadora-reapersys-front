"use client";

import type { CSSProperties } from "react";
import { safeColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaDiaPuntos, fechaPuntosAnio, fitSize, formatDate, formatTime, hora24, lines, oneLine, parseDate } from "./format";
import { useSvgIds } from "./svg-ids";
import type { TemplateProps } from "./types";
import "./08-minimal-editorial.css";

const RED = "#E4002B";

const cellLabel: CSSProperties = { fontSize: "calc(12px * var(--ivt-fit, 1))", color: "#5C5C5C", textTransform: "uppercase", letterSpacing: "0.08em" };
const cellValue: CSSProperties = { fontSize: "calc(17px * var(--ivt-fit, 1))", fontWeight: "600", marginTop: "6px", overflowWrap: "anywhere" };

/** Plantilla 08 · referencia: disenos/08-minimal-editorial.html */
export function MinimalEditorial({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const red = safeColor(content.colorAcento, RED);
  const ids = useSvgIds("circ");
  const title = lines(content.eventoTitulo).map((l) => l.trim()).filter(Boolean);
  // 124px en el diseño (unas 8 letras por línea); con más de 2 líneas, encoge.
  const titleSize = Math.min(fitSize(124, title.join("\n"), 8, 44), title.length > 2 ? (124 * 2.4) / title.length : 124);
  const anio = parseDate(content.fecha)?.year;
  const marca = (content.festejado.trim().split(/\s+/).pop() ?? "").toUpperCase();
  // Texto del sello giratorio: «INAUGURACIÓN · 12.02.26 · LUMBRE ·» (encoge si es más largo).
  const sello = [oneLine(content.subtitulo).toUpperCase(), formatDate(content.fecha, fechaPuntosAnio), marca].filter(Boolean).join(" · ") + " ·";
  const selloSize = Math.min(10, (10 * 34) / Math.max(34, sello.length));
  const cells = [
    { label: "Fecha", value: formatDate(content.fecha, fechaDiaPuntos) },
    { label: "Hora", value: content.hora ? formatTime(content.hora, hora24) : "" },
    { label: "Lugar", value: content.lugar },
  ].filter((c) => c.value);
  return (
    <div ref={fitRef} data-ivt-content className="ivt-root ivt08" style={{ width: "540px", height: "960px", boxSizing: "border-box", padding: "44px", position: "relative", overflow: "hidden", background: "#FFFFFF", fontFamily: "var(--ivf-inter), sans-serif", color: "#111111", display: "flex", flexDirection: "column", ["--r" as string]: red }}>
      <div aria-hidden="true" style={{ position: "absolute", right: "-170px", top: "540px", width: "260px", height: "260px", background: red, opacity: "0.95", animation: "ivt08-morph 9s ease-in-out infinite" }}></div>
      <svg aria-hidden="true" width="132" height="132" viewBox="0 0 132 132" style={{ position: "absolute", top: "104px", right: "44px" }}>
        <defs><path id={ids.circ} d="M66 66m-52 0a52 52 0 1 1 104 0a52 52 0 1 1 -104 0" /></defs>
        <g style={{ transformOrigin: "66px 66px", animation: "ivt08-spin 16s linear infinite" }}>
          <text fontSize={selloSize} fontWeight="600" fill="#111111" style={{ fontFamily: "var(--ivf-inter), sans-serif" }}><textPath href={`#${ids.circ}`} textLength="322" lengthAdjust="spacing">{sello}</textPath></text>
        </g>
        <circle cx="66" cy="66" r="7" fill={red} />
        <circle cx="66" cy="66" r="7" fill="none" stroke={red} strokeWidth="2" style={{ transformOrigin: "66px 66px", animation: "ivt08-ping 2s ease-out infinite" }} />
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontSize: "calc(12px * var(--ivt-fit, 1))", fontWeight: "500", letterSpacing: "0.08em", textTransform: "uppercase", paddingBottom: "12px" }}>
        <span style={{ minWidth: 0 }}>{content.festejado}</span>
        <span style={{ minWidth: 0, paddingInline: "12px" }}>{oneLine(content.subtitulo)}</span>
        {anio && <span style={{ flexShrink: 0 }}>{anio}</span>}
        <div className="ivt08-rule" style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "1px", background: "#111111" }}></div>
      </div>
      <div style={{ position: "relative", flexGrow: "1", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <h1 style={{ margin: "0", fontFamily: "var(--ivf-instrument), serif", fontWeight: "400", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "0.92", letterSpacing: "-0.02em" }}>
          {title.map((line, i) => (
            <span key={i} style={{ display: "block", overflow: "hidden", paddingBottom: "8px" }}>
              <span style={{ display: "block", overflowWrap: "anywhere", ...(i > 0 ? { fontStyle: "italic" } : {}), animation: `ivt08-rise 1.1s cubic-bezier(.2,.8,.2,1) both ${(0.2 + i * 0.2).toFixed(1)}s` }}>
                {line}
                {i === title.length - 1 && <span style={{ color: red }}>.</span>}
              </span>
            </span>
          ))}
        </h1>
        {content.notaExtra && <p style={{ margin: "28px 0 0", maxWidth: "330px", fontSize: "calc(18px * var(--ivt-fit, 1))", lineHeight: "1.55", color: "#3A3A3A", animation: "ivt08-fade 1s ease-out both 0.9s" }}>{oneLine(content.notaExtra)}</p>}
      </div>
      <div style={{ position: "relative", paddingTop: "16px" }}>
        <div className="ivt08-rule" style={{ position: "absolute", left: "0", right: "0", top: "0", height: "1px", background: "#111111", animationDelay: "0.5s" }}></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px", animation: "ivt08-fade 1s ease-out both 1.1s" }}>
          {cells.map((c) => (
            <div key={c.label}>
              <div style={cellLabel}>{c.label}</div>
              <div style={cellValue}>{c.value}</div>
            </div>
          ))}
        </div>
      </div>
      <Cta onConfirm={onConfirm} style={{ position: "relative", marginTop: "28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "56px", borderTop: "1px solid #111111", borderBottom: "1px solid #111111", fontSize: "calc(16px * var(--ivt-fit, 1))", fontWeight: "600", textDecoration: "none", background: "#FFFFFF" }}>
        <span style={{ position: "relative" }}>{content.textoBoton}<span aria-hidden="true" style={{ position: "absolute", left: "0", right: "0", bottom: "-4px", height: "2px", background: red, animation: "ivt08-under 3s ease-in-out infinite" }}></span></span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" style={{ animation: "ivt08-arrow 1.6s ease-in-out infinite" }}><path d="M7 17L17 7M9 7h8v8" /></svg>
      </Cta>
    </div>
  );
}
