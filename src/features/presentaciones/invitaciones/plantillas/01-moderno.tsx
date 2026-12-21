"use client";

import type { CSSProperties } from "react";
import { safeColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaCortaMes, fechaPuntos, firstNumber, fitSize, formatDate, formatTime, hora24, lines, oneLine } from "./format";
import type { TemplateProps } from "./types";
import "./01-moderno.css";

const ACCENT = "#2B3BFF";

/** Líneas del título gigante: el festejado y cada palabra del evento (o las líneas indicadas con saltos). */
function titleLines(festejado: string, eventoTitulo: string): string[] {
  let evento: string[];
  if (eventoTitulo.includes("\n")) evento = lines(eventoTitulo).map((l) => l.trim());
  else {
    const words = eventoTitulo.trim().split(/\s+/).filter(Boolean);
    // Como el diseño: una palabra por renglón. Con títulos de muchas palabras se agrupan (hasta ~12 letras por renglón).
    if (words.length <= 3) evento = words;
    else {
      evento = [];
      for (const w of words) {
        const last = evento[evento.length - 1];
        if (last && (last + " " + w).length <= 12) evento[evento.length - 1] = `${last} ${w}`;
        else evento.push(w);
      }
    }
  }
  return [festejado.trim(), ...evento].filter(Boolean);
}

const label: CSSProperties = { fontSize: "calc(12px * var(--ivt-fit, 1))", letterSpacing: "0.12em", textTransform: "uppercase", color: "#4A4A4A" };
const value: CSSProperties = { fontSize: "calc(20px * var(--ivt-fit, 1))", fontWeight: "700", marginTop: "4px", overflowWrap: "anywhere" };

/** Plantilla 01 · referencia: disenos/01-moderno.html */
export function Moderno({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const accent = safeColor(content.colorAcento, ACCENT);
  const title = titleLines(content.festejado, content.eventoTitulo);
  // 112px en el diseño (unas 7 letras por línea); con más líneas o líneas más largas, encoge.
  const titleSize = Math.min(fitSize(112, title.join("\n"), 7, 44), title.length > 4 ? (112 * 4) / title.length : 112);
  const numero = firstNumber(content.eventoTitulo);
  const zona = (content.direccion.split(",")[0] || content.lugar).trim();
  const tickerItems = [oneLine(`${content.festejado} ${content.eventoTitulo}`), "Fiesta", formatDate(content.fecha, fechaPuntos), zona]
    .filter(Boolean)
    .map((t) => t.toUpperCase());
  // Igual que el diseño: «TEXTO &nbsp;✶&nbsp; » (espacio, nbsp, estrella, nbsp, espacio).
  const ticker = [...tickerItems, ...tickerItems].map((t) => `${t}  ✶  `).join("");
  const details = [
    { label: "Fecha", value: formatDate(content.fecha, fechaCortaMes) },
    { label: "Hora", value: content.hora ? `${formatTime(content.hora, hora24)} h` : "" },
    { label: "Lugar", value: content.lugar },
    { label: "Dress code", value: content.dressCode },
  ].filter((d) => d.value);

  return (
    <div ref={fitRef} className="ivt-root ivt01" style={{ width: "540px", height: "960px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: "#EDEBE6", fontFamily: "var(--font-space-grotesk), sans-serif", color: "#111111", ["--ivt01-accent" as string]: accent }}>
      <div aria-hidden="true" style={{ position: "absolute", top: "-120px", right: "-140px", width: "420px", height: "420px", borderRadius: "50%", background: accent, animation: "ivt01-pulse 6s ease-in-out infinite" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "-150px", right: "-170px", width: "480px", height: "480px", borderRadius: "50%", border: "2px dashed #111111", animation: "ivt01-spin 30s linear infinite" }}>
        <div style={{ position: "absolute", top: "50%", left: "-11px", width: "22px", height: "22px", borderRadius: "50%", background: "#FF5A36" }}></div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", top: "60px", left: "-110px", width: "220px", height: "220px", background: "#FF5A36", transform: "rotate(18deg)", animation: "ivt01-floaty 7s ease-in-out infinite" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "400px", right: "48px", width: "110px", height: "110px", border: "3px solid #111111", borderRadius: "50%", animation: "ivt01-pulse 3s ease-in-out infinite" }}></div>
      <svg aria-hidden="true" width="60" height="24" viewBox="0 0 60 24" style={{ position: "absolute", top: "560px", right: "70px", animation: "ivt01-bob 4s ease-in-out infinite" }}><path d="M2 12c7-12 12 12 19 0s12 12 19 0 12 12 18 0" stroke="#FF5A36" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>
      <svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34" style={{ position: "absolute", top: "120px", left: "250px", animation: "ivt01-bob 5s ease-in-out infinite 1s" }}><path d="M17 2l15 28H2z" fill="#111111" /></svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" style={{ position: "absolute", top: "150px", left: "140px", animation: "ivt01-spin 6s linear infinite" }}><path d="M13 0v26M0 13h26M4 4l18 18M22 4L4 22" stroke={accent} strokeWidth="3" /></svg>
      <div aria-hidden="true" style={{ position: "absolute", top: "222px", left: "-40px", width: "640px", height: "46px", background: "#111111", transform: "rotate(-6deg)", overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", whiteSpace: "nowrap", animation: "ivt01-ticker 12s linear infinite", fontSize: "calc(20px * var(--ivt-fit, 1))", fontWeight: "700", letterSpacing: "0.08em", color: "#EDEBE6" }}>
          <span>{ticker}</span>
          <span>{ticker}</span>
        </div>
      </div>
      <div data-ivt-content style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: "48px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(14px * var(--ivt-fit, 1))", fontWeight: "500", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          <span>Invitación</span>
          {numero && <span style={{ color: "#FFFFFF" }}>N.º {numero.padStart(3, "0")}</span>}
        </div>
        {/* Espacio mínimo para que el texto nunca suba hasta la cinta diagonal. */}
        <div style={{ flexGrow: "1", minHeight: "250px" }}></div>
        {content.subtitulo && <p style={{ margin: "0 0 8px", fontSize: "calc(18px * var(--ivt-fit, 1))", fontWeight: "500", animation: "ivt01-fadeup 0.8s ease-out both" }}>{oneLine(content.subtitulo)}</p>}
        <h1 style={{ margin: "0", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "0.88", fontWeight: "700", letterSpacing: "-0.04em" }}>
          {title.map((line, i) => (
            <span key={i} style={{ display: "block", overflow: "hidden", paddingBottom: "6px" }}>
              <span style={{ display: "block", overflowWrap: "anywhere", animation: `ivt01-rise 0.9s cubic-bezier(.2,.8,.2,1) both ${(0.1 + i * 0.15).toFixed(2)}s` }}>
                {line}
                {i === title.length - 1 && <span style={{ color: "#FF5A36" }}>.</span>}
              </span>
            </span>
          ))}
        </h1>
        <div style={{ height: "3px", background: "#111111", margin: "26px 0 22px", transformOrigin: "left", animation: "ivt01-fadeup 1s ease-out both 0.6s" }}></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "18px 24px", animation: "ivt01-fadeup 1s ease-out both 0.8s" }}>
          {details.map((d) => (
            <div key={d.label}>
              <div style={label}>{d.label}</div>
              <div style={value}>{d.value}</div>
            </div>
          ))}
        </div>
        <Cta onConfirm={onConfirm} className="ivt01-shine" style={{ marginTop: "28px", display: "flex", justifyContent: "space-between", alignItems: "center", height: "60px", padding: "0 24px", background: "#111111", color: "#EDEBE6", textDecoration: "none", fontSize: "calc(18px * var(--ivt-fit, 1))", fontWeight: "700" }}>
          <span>{content.textoBoton}</span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ animation: "ivt01-nudge 1.4s ease-in-out infinite" }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Cta>
      </div>
    </div>
  );
}
