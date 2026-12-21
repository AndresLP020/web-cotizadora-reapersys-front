"use client";

import { withBreaks } from "./breaks";
import { safeColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaDiaMesCorto, fitSize, formatDate, formatTime, hora12, oneLine } from "./format";
import { useSvgIds } from "./svg-ids";
import type { TemplateProps } from "./types";
import "./06-fiesta-mexicana.css";

const ACCENT = "#C8245A";

/** Plantilla 06 · referencia: disenos/06-fiesta-mexicana.html */
export function FiestaMexicana({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const accent = safeColor(content.colorAcento, ACCENT);
  const ids = useSvgIds("ppflag", "marigold");
  // 96px en el diseño (unas 8 letras por línea).
  const titleSize = fitSize(96, content.eventoTitulo, 8, 38);
  // Los datos de las tarjetas encogen si son más largos que los del diseño.
  const cardSize = (text: string) => fitSize(28, text, 10, 16);
  const cuando = formatDate(content.fecha, fechaDiaMesCorto);
  return (
    <div ref={fitRef} className="ivt-root ivt06" style={{ width: "540px", height: "960px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: "#FFF4E0", fontFamily: "var(--ivf-bitter), serif", color: "#3A1D10" }}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <symbol id={ids.ppflag} viewBox="0 0 76 100">
            <path d="M0 0h76v86l-9.5 10-9.5-10-9.5 10-9.5-10-9.5 10-9.5-10-9.5 10-9.5-10z" fill="currentColor" />
            <g fill="#FFF4E0"><circle cx="38" cy="36" r="13" /><circle cx="38" cy="36" r="5" fill="currentColor" /><path d="M14 14l6 6-6 6-6-6zM62 14l6 6-6 6-6-6zM14 56l6 6-6 6-6-6zM62 56l6 6-6 6-6-6z" /><path d="M26 66q12 10 24 0" stroke="#FFF4E0" strokeWidth="4" fill="none" /></g>
          </symbol>
          <symbol id={ids.marigold} viewBox="0 0 100 100">
            <g fill="#FF8A1F"><ellipse cx="50" cy="20" rx="12" ry="20" /><ellipse cx="50" cy="80" rx="12" ry="20" /><ellipse cx="20" cy="50" rx="20" ry="12" /><ellipse cx="80" cy="50" rx="20" ry="12" /></g>
            <g fill="#FFB21F" transform="rotate(45 50 50)"><ellipse cx="50" cy="22" rx="11" ry="18" /><ellipse cx="50" cy="78" rx="11" ry="18" /><ellipse cx="22" cy="50" rx="18" ry="11" /><ellipse cx="78" cy="50" rx="18" ry="11" /></g>
            <circle cx="50" cy="50" r="16" fill="#E8336E" /><circle cx="50" cy="50" r="7" fill="#FFC31F" />
          </symbol>
        </defs>
      </svg>
      <svg aria-hidden="true" width="540" height="40" viewBox="0 0 540 40" style={{ position: "absolute", top: "0", left: "0" }}><path d="M0 14 Q270 22 540 14" stroke="#3A1D10" strokeWidth="1.5" fill="none" /></svg>
      <svg className="ivt06-pp" aria-hidden="true" width="76" height="100" style={{ left: "6px", color: "#E8336E" }}><use href={`#${ids.ppflag}`} /></svg>
      <svg className="ivt06-pp" aria-hidden="true" width="76" height="100" style={{ left: "94px", color: "#FF8A1F", animationDelay: "-0.5s" }}><use href={`#${ids.ppflag}`} /></svg>
      <svg className="ivt06-pp" aria-hidden="true" width="76" height="100" style={{ left: "182px", color: "#2AA876", animationDelay: "-1s" }}><use href={`#${ids.ppflag}`} /></svg>
      <svg className="ivt06-pp" aria-hidden="true" width="76" height="100" style={{ left: "270px", color: "#1FA3C4", animationDelay: "-1.5s" }}><use href={`#${ids.ppflag}`} /></svg>
      <svg className="ivt06-pp" aria-hidden="true" width="76" height="100" style={{ left: "358px", color: "#8B3FC9", animationDelay: "-2s" }}><use href={`#${ids.ppflag}`} /></svg>
      <svg className="ivt06-pp" aria-hidden="true" width="76" height="100" style={{ left: "446px", color: "#FFC31F", animationDelay: "-2.5s" }}><use href={`#${ids.ppflag}`} /></svg>
      <div aria-hidden="true">
        <span className="ivt06-conf" style={{ left: "30px", background: "#E8336E", animationDelay: "-1s" }}></span>
        <span className="ivt06-conf" style={{ left: "90px", background: "#2AA876", animationDelay: "-4s", animationDuration: "8s" }}></span>
        <span className="ivt06-conf" style={{ left: "160px", background: "#FFC31F", animationDelay: "-2.5s" }}></span>
        <span className="ivt06-conf" style={{ left: "230px", background: "#1FA3C4", animationDelay: "-5.5s", animationDuration: "9s" }}></span>
        <span className="ivt06-conf" style={{ left: "300px", background: "#8B3FC9", animationDelay: "-0.5s" }}></span>
        <span className="ivt06-conf" style={{ left: "370px", background: "#FF8A1F", animationDelay: "-3.2s", animationDuration: "8.5s" }}></span>
        <span className="ivt06-conf" style={{ left: "440px", background: "#E8336E", animationDelay: "-6s" }}></span>
        <span className="ivt06-conf" style={{ left: "505px", background: "#2AA876", animationDelay: "-2s", animationDuration: "7.5s" }}></span>
      </div>
      <svg className="ivt06-flor" aria-hidden="true" width="150" height="150" style={{ left: "-50px", bottom: "-40px" }}><use href={`#${ids.marigold}`} /></svg>
      <svg className="ivt06-flor" aria-hidden="true" width="110" height="110" style={{ right: "-30px", bottom: "90px", animationDirection: "reverse" }}><use href={`#${ids.marigold}`} /></svg>
      <svg className="ivt06-flor" aria-hidden="true" width="70" height="70" style={{ right: "-14px", top: "128px", animationDuration: "12s" }}><use href={`#${ids.marigold}`} /></svg>
      <svg className="ivt06-flor" aria-hidden="true" width="56" height="56" style={{ left: "18px", top: "380px", animationDuration: "10s", animationDirection: "reverse" }}><use href={`#${ids.marigold}`} /></svg>
      <div data-ivt-content style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: "168px 40px 40px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <p style={{ margin: "0", fontSize: "calc(20px * var(--ivt-fit, 1))", fontWeight: "700", letterSpacing: "0.2em", textTransform: "uppercase", color: accent, animation: "ivt06-shake 3s ease-in-out infinite" }}>{oneLine(content.subtitulo)}</p>
        <h1 style={{ margin: "12px 0 0", fontFamily: "var(--ivf-abril), serif", fontWeight: "400", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "0.92", color: "#3A1D10", textShadow: "0.04167em 0.04167em 0 #FFC31F, 0.08333em 0.08333em 0 #E8336E", animation: "ivt06-stamp 0.9s cubic-bezier(.2,.8,.2,1) both" , overflowWrap: "anywhere" }}>{withBreaks(content.eventoTitulo)}</h1>
        <svg width="220" height="24" viewBox="0 0 220 24" aria-hidden="true" style={{ marginTop: "22px" }}><path d="M0 12h80M140 12h80" stroke="#3A1D10" strokeWidth="1.5" /><path d="M110 2l4 6 7 1-5 5 1 7-7-3-7 3 1-7-5-5 7-1z" fill="#E8336E" /><circle cx="92" cy="12" r="3" fill="#2AA876" /><circle cx="128" cy="12" r="3" fill="#FF8A1F" /></svg>
        {content.notaExtra && <p style={{ margin: "16px 0 0", fontSize: "calc(20px * var(--ivt-fit, 1))", lineHeight: "1.5", fontWeight: "500" }}>{withBreaks(content.notaExtra)}</p>}
        <div style={{ marginTop: "28px", width: "100%", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "14px" }}>
          <div style={{ background: "#1E7F57", color: "#FFFFFF", borderRadius: "16px", padding: "18px 14px", boxShadow: "0 6px 0 #145A3D", animation: "ivt06-float 3s ease-in-out infinite" }}>
            <div style={{ fontSize: "calc(13px * var(--ivt-fit, 1))", letterSpacing: "0.18em", textTransform: "uppercase" }}>Cuándo</div>
            <div style={{ fontFamily: "var(--ivf-abril), serif", fontSize: `calc(${cardSize(cuando)}px * var(--ivt-fit, 1))`, marginTop: "6px", overflowWrap: "anywhere" }}>{cuando}</div>
            {content.hora && <div style={{ fontSize: "calc(17px * var(--ivt-fit, 1))", marginTop: "2px" }}>{formatTime(content.hora, hora12)}</div>}
          </div>
          <div style={{ background: "#1FA3C4", color: "#0B2A33", borderRadius: "16px", padding: "18px 14px", boxShadow: "0 6px 0 #157A93", animation: "ivt06-float 3s ease-in-out infinite -1.5s" }}>
            <div style={{ fontSize: "calc(13px * var(--ivt-fit, 1))", letterSpacing: "0.18em", textTransform: "uppercase" }}>Dónde</div>
            <div style={{ fontFamily: "var(--ivf-abril), serif", fontSize: `calc(${cardSize(content.lugar)}px * var(--ivt-fit, 1))`, marginTop: "6px", overflowWrap: "anywhere" }}>{content.lugar}</div>
            {content.direccion && <div style={{ fontSize: "calc(17px * var(--ivt-fit, 1))", marginTop: "2px", overflowWrap: "anywhere" }}>{content.direccion}</div>}
          </div>
        </div>
        {content.dressCode && <p style={{ margin: "22px 0 0", fontSize: "calc(17px * var(--ivt-fit, 1))", fontWeight: "500" }}>{oneLine(content.dressCode)}</p>}
        <div style={{ flexGrow: "1" }}></div>
        <Cta onConfirm={onConfirm} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", height: "60px", padding: "0 40px", background: accent, borderRadius: "999px", boxShadow: "0 6px 0 #3A1D10", fontSize: "calc(20px * var(--ivt-fit, 1))", fontWeight: "700", textDecoration: "none", animation: "ivt06-wiggle 2.5s ease-in-out infinite" }}>{content.textoBoton}</Cta>
      </div>
    </div>
  );
}
