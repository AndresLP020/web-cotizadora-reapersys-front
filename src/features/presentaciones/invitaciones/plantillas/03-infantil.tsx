"use client";

import { lighten, safeColor, sameColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaLarga, fitSize, formatDate, hora12, hora12Sola, oneLine, parseTime } from "./format";
import type { TemplateProps } from "./types";
import "./03-infantil.css";

const SKY = "#7CC6FE";

/** «De 4:00 a 7:00 PM» (rango) o «4:00 PM». */
function horario(inicio: string, fin: string): string {
  const a = parseTime(inicio);
  const b = parseTime(fin);
  if (!a) return inicio;
  if (!b) return hora12(a);
  const mismoPeriodo = a.h < 12 === b.h < 12;
  return `De ${mismoPeriodo ? hora12Sola(a) : hora12(a)} a ${hora12(b)}`;
}

/** «cumple 5 años» → antes del número, el número (va en el círculo) y lo que sigue. */
function edad(eventoTitulo: string) {
  const m = /^(.*?)(\d+)(.*)$/s.exec(oneLine(eventoTitulo));
  return m ? { antes: m[1]!.trim(), numero: m[2]!, despues: m[3]!.trim() } : null;
}

/** Plantilla 03 · referencia: disenos/03-infantil.html */
export function Infantil({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const sky = safeColor(content.colorAcento, SKY);
  const skyLight = sameColor(sky, SKY) ? "#B9E2FF" : lighten(sky, 0.5);
  const nombre = content.festejado.trim();
  // 96px en el diseño (unas 7 letras); los nombres más largos encogen.
  const nameSize = fitSize(96, nombre, 7, 36);
  // Las letras ondean una por una; cada palabra va junta para que solo se parta entre palabras.
  const palabras = nombre.split(/\s+/).filter(Boolean);
  const inicio = palabras.map((_, w) => palabras.slice(0, w).reduce((n, p) => n + p.length, 0));
  const e = edad(content.eventoTitulo);
  const numSize = e && e.numero.length > 2 ? 52 : 72;
  const datos = [
    { icon: "fecha", text: formatDate(content.fecha, fechaLarga) },
    { icon: "hora", text: content.hora ? horario(content.hora, content.horaFin) : "" },
    { icon: "lugar", text: content.lugar },
  ].filter((d) => d.text);
  return (
    <div ref={fitRef} className="ivt-root ivt03" style={{ width: "540px", height: "960px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: `linear-gradient(180deg, ${sky} 0%, ${skyLight} 100%)`, fontFamily: "var(--ivf-nunito), sans-serif", color: "#1E2A78" }}>
      <svg aria-hidden="true" width="150" height="60" viewBox="0 0 150 60" style={{ position: "absolute", top: "40px", left: "200px", animation: "ivt03-cloud 9s ease-in-out infinite" }}><path d="M20 55a20 20 0 0 1 4-39 28 28 0 0 1 52-6 22 22 0 0 1 40 10 18 18 0 0 1 14 35z" fill="#FFFFFF" opacity="0.9" /></svg>
      <svg aria-hidden="true" width="110" height="44" viewBox="0 0 150 60" style={{ position: "absolute", top: "200px", left: "330px", animation: "ivt03-cloud 12s ease-in-out infinite -4s" }}><path d="M20 55a20 20 0 0 1 4-39 28 28 0 0 1 52-6 22 22 0 0 1 40 10 18 18 0 0 1 14 35z" fill="#FFFFFF" opacity="0.8" /></svg>
      <svg className="ivt03-bal" aria-hidden="true" width="100" height="250" viewBox="0 0 100 250" style={{ top: "20px", left: "30px" }}><path d="M50 116 q-10 60 6 130" stroke="#1E2A78" strokeWidth="2" fill="none" /><ellipse cx="50" cy="60" rx="46" ry="56" fill="#FF6B9A" /><ellipse cx="34" cy="40" rx="9" ry="16" fill="#FFFFFF" opacity="0.45" /><path d="M44 120l6-8 6 8z" fill="#FF6B9A" /></svg>
      <svg className="ivt03-bal" aria-hidden="true" width="90" height="240" viewBox="0 0 90 240" style={{ top: "0", left: "120px", animationDelay: "-1.3s" }}><path d="M45 104 q12 70 -4 134" stroke="#1E2A78" strokeWidth="2" fill="none" /><ellipse cx="45" cy="54" rx="40" ry="48" fill="#FFD23F" /><ellipse cx="31" cy="36" rx="8" ry="14" fill="#FFFFFF" opacity="0.5" /><path d="M39 108l6-8 6 8z" fill="#FFD23F" /></svg>
      <svg className="ivt03-bal" aria-hidden="true" width="96" height="250" viewBox="0 0 96 250" style={{ top: "24px", left: "410px", animationDelay: "-2.4s" }}><path d="M48 114 q-10 60 4 132" stroke="#1E2A78" strokeWidth="2" fill="none" /><ellipse cx="48" cy="58" rx="44" ry="54" fill="#3DDC97" /><ellipse cx="33" cy="38" rx="9" ry="15" fill="#FFFFFF" opacity="0.45" /><path d="M42 118l6-8 6 8z" fill="#3DDC97" /></svg>
      <svg className="ivt03-bal" aria-hidden="true" width="80" height="220" viewBox="0 0 90 240" style={{ top: "70px", left: "330px", animationDelay: "-0.7s" }}><path d="M45 104 q12 70 -4 134" stroke="#1E2A78" strokeWidth="2" fill="none" /><ellipse cx="45" cy="54" rx="40" ry="48" fill="#A78BFA" /><ellipse cx="31" cy="36" rx="8" ry="14" fill="#FFFFFF" opacity="0.5" /><path d="M39 108l6-8 6 8z" fill="#A78BFA" /></svg>
      <svg aria-hidden="true" width="540" height="300" viewBox="0 0 540 300" style={{ position: "absolute", top: "0", left: "0" }}>
        <path className="ivt03-star" d="M290 30l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#FFD23F" />
        <path className="ivt03-star" style={{ animationDelay: "-0.6s" }} d="M240 200l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#FFFFFF" />
        <path className="ivt03-star" style={{ animationDelay: "-1.2s" }} d="M30 250l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#FFFFFF" />
        <path className="ivt03-star" style={{ animationDelay: "-0.9s" }} d="M500 250l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#FFD23F" />
      </svg>
      <div aria-hidden="true">
        <span className="ivt03-conf" style={{ left: "20px", background: "#FF6B9A", animationDelay: "-1s" }}></span>
        <span className="ivt03-conf" style={{ left: "70px", background: "#FFD23F", animationDelay: "-3.5s", animationDuration: "7s" }}></span>
        <span className="ivt03-conf" style={{ left: "130px", background: "#3DDC97", animationDelay: "-5s" }}></span>
        <span className="ivt03-conf" style={{ left: "190px", background: "#A78BFA", animationDelay: "-2s", animationDuration: "8s" }}></span>
        <span className="ivt03-conf" style={{ left: "260px", background: "#FF6B9A", animationDelay: "-4.2s", animationDuration: "6.5s" }}></span>
        <span className="ivt03-conf" style={{ left: "320px", background: "#FFFFFF", animationDelay: "-0.5s" }}></span>
        <span className="ivt03-conf" style={{ left: "380px", background: "#FFD23F", animationDelay: "-2.8s", animationDuration: "7.5s" }}></span>
        <span className="ivt03-conf" style={{ left: "440px", background: "#3DDC97", animationDelay: "-4.8s" }}></span>
        <span className="ivt03-conf" style={{ left: "500px", background: "#FF6B9A", animationDelay: "-1.8s", animationDuration: "6.8s" }}></span>
      </div>
      <div data-ivt-content style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: "270px 40px 44px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <p style={{ margin: "0", fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: "calc(26px * var(--ivt-fit, 1))", fontWeight: "600", animation: "ivt03-pop 0.6s ease-out both" }}>{oneLine(content.subtitulo)}</p>
        <h1 style={{ margin: "4px 0 0", fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: `calc(${nameSize}px * var(--ivt-fit, 1))`, fontWeight: "700", lineHeight: "1", color: "#FFFFFF", WebkitTextStroke: "3px #1E2A78", paintOrder: "stroke fill", textShadow: "5px 5px 0 #1E2A78" }}>{palabras.map((palabra, w) => (
            <span key={w} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
              {[...palabra].map((letra, j) => {
                const i = inicio[w]! + j;
                return (
                  <span key={j} className="ivt03-l" style={i ? { animationDelay: `${(i * 0.12).toFixed(2)}s` } : undefined}>
                    {letra}
                  </span>
                );
              })}
              {w < palabras.length - 1 && "\u00a0"}
            </span>
          ))}</h1>
        {e ? (
          <div style={{ marginTop: "34px", display: "flex", alignItems: "center", gap: "16px" }}>
            {e.antes && <span style={{ fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: "calc(28px * var(--ivt-fit, 1))", fontWeight: "600" }}>{e.antes}</span>}
            <span style={{ position: "relative", display: "inline-block", width: "110px", height: "110px", flexShrink: 0 }}>
              <svg aria-hidden="true" width="56" height="52" viewBox="0 0 56 52" style={{ position: "absolute", top: "-34px", left: "52px", transform: "rotate(22deg)" }}><path d="M28 2L52 48H4z" fill="#FFD23F" stroke="#1E2A78" strokeWidth="3" strokeLinejoin="round" /><path d="M16 26l24 0M10 38l36 0" stroke="#FF6B9A" strokeWidth="4" /><circle cx="28" cy="4" r="6" fill="#3DDC97" stroke="#1E2A78" strokeWidth="2" /></svg>
              <span style={{ position: "absolute", inset: "0", borderRadius: "50%", background: "#FF6B9A", border: "4px solid #1E2A78", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: `calc(${numSize}px * var(--ivt-fit, 1))`, fontWeight: "700", color: "#FFFFFF", boxShadow: "5px 5px 0 #1E2A78", animation: "ivt03-wobble 2.4s ease-in-out infinite" }}>{e.numero}</span>
            </span>
            {e.despues && <span style={{ fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: "calc(28px * var(--ivt-fit, 1))", fontWeight: "600" }}>{e.despues}</span>}
          </div>
        ) : (
          content.eventoTitulo && <p style={{ margin: "34px 0 0", fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: "calc(28px * var(--ivt-fit, 1))", fontWeight: "600" }}>{oneLine(content.eventoTitulo)}</p>
        )}
        <div style={{ marginTop: "30px", width: "100%", boxSizing: "border-box", background: "#FFFFFF", border: "4px solid #1E2A78", borderRadius: "28px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "14px", boxShadow: "6px 6px 0 #1E2A78", animation: "ivt03-pop 0.7s cubic-bezier(.3,1.6,.5,1) both 0.3s" }}>
          {datos.map((d) => (
            <div key={d.icon} style={{ display: "flex", alignItems: "center", gap: "14px", textAlign: "left" }}>
              {d.icon === "fecha" ? (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1E2A78" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
              ) : d.icon === "hora" ? (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1E2A78" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1E2A78" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
              )}
              <span style={{ fontSize: "calc(20px * var(--ivt-fit, 1))", fontWeight: "800", overflowWrap: "anywhere" }}>{d.text}</span>
            </div>
          ))}
        </div>
        {content.notaExtra && <p style={{ margin: "20px 0 0", fontSize: "calc(17px * var(--ivt-fit, 1))", fontWeight: "800" }}>{oneLine(content.notaExtra)}</p>}
        <div style={{ flexGrow: "1" }}></div>
        <Cta onConfirm={onConfirm} style={{ display: "inline-flex", alignItems: "center", gap: "10px", justifyContent: "center", height: "60px", padding: "0 40px", background: "#FFD23F", border: "4px solid #1E2A78", borderRadius: "999px", boxShadow: "4px 4px 0 #1E2A78", fontFamily: "var(--ivf-fredoka), sans-serif", fontSize: "calc(22px * var(--ivt-fit, 1))", fontWeight: "700", textDecoration: "none", animation: "ivt03-pulse 1.6s ease-in-out infinite" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="#FF6B9A" stroke="#1E2A78" strokeWidth="2" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" /></svg>
          {content.textoBoton}
        </Cta>
      </div>
    </div>
  );
}
