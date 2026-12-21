"use client";

import type { CSSProperties } from "react";
import { withBreaks } from "./breaks";
import { alpha, safeColor } from "./color";
import { useAutoFit } from "./auto-fit";
import { Cta } from "./cta";
import { fechaLarga, fitSize, formatDate, formatTime, horaConPeriodo, oneLine } from "./format";
import type { TemplateProps } from "./types";
import "./07-botanico-baby-shower.css";

const LEAF = "#5E7458";

/** Plantilla 07 · referencia: disenos/07-botanico-baby-shower.html */
export function BotanicoBabyShower({ content, onConfirm }: TemplateProps) {
  const fitRef = useAutoFit<HTMLDivElement>([content]);
  const leaf = safeColor(content.colorAcento, LEAF);
  const vars = { "--h-a40": alpha(leaf, 0.4), "--h-a0": alpha(leaf, 0) } as CSSProperties;
  // 96px en el diseño para «Oh, baby!» (unas 9 letras en Pinyon Script).
  const titleSize = fitSize(96, content.eventoTitulo, 9, 40);
  const nameSize = fitSize(34, content.festejado, 20, 20);
  const lugar = [content.lugar, content.direccion].filter(Boolean).join("\n");
  return (
    <div ref={fitRef} className="ivt-root ivt07" style={{ width: "540px", height: "960px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: "radial-gradient(ellipse at 50% 45%, #FBF8F1 0%, #F1EADB 100%)", fontFamily: "var(--ivf-lora), serif", color: "#2F3A2E", ...vars }}>
      <div className="ivt07-bk" aria-hidden="true" style={{ left: "380px", top: "120px", width: "90px", height: "90px", background: "radial-gradient(closest-side, #F3D3C4, transparent)" }}></div>
      <div className="ivt07-bk" aria-hidden="true" style={{ left: "40px", top: "620px", width: "120px", height: "120px", background: "radial-gradient(closest-side, #E4EBD9, transparent)", animationDelay: "-2s" }}></div>
      <div className="ivt07-bk" aria-hidden="true" style={{ left: "300px", top: "820px", width: "70px", height: "70px", background: "radial-gradient(closest-side, #F3D3C4, transparent)", animationDelay: "-3.5s" }}></div>
      <svg className="ivt07-br" aria-hidden="true" width="220" height="290" viewBox="0 0 220 290" fill="none" stroke={leaf} strokeWidth="1.6" strokeLinecap="round" style={{ left: "-20px", top: "-20px", transformOrigin: "0 100%" }}>
        <path d="M10 280 C80 220 130 140 140 40" />
        <path d="M60 220c-30-6-48-26-50-50 28 2 46 22 50 50zM90 180c-28-10-42-32-40-56 26 6 40 28 40 56zM115 130c-24-14-34-38-28-60 24 10 34 34 28 60zM80 210c26-16 52-16 70 0-22 18-48 18-70 0zM110 160c24-18 50-20 70-6-20 20-46 22-70 6zM130 100c20-20 46-26 66-14-18 22-44 28-66 14z" fill="#E4EBD9" />
        <circle cx="170" cy="80" r="7" fill="#E9C8B8" stroke="none" /><circle cx="40" cy="160" r="5" fill="#E9C8B8" stroke="none" />
      </svg>
      <div aria-hidden="true" style={{ position: "absolute", right: "-30px", bottom: "-30px", width: "220px", height: "290px", transform: "scale(-1)" }}>
      <svg className="ivt07-br" aria-hidden="true" width="220" height="290" viewBox="0 0 220 290" fill="none" stroke={leaf} strokeWidth="1.6" strokeLinecap="round" style={{ left: "0", top: "0", transformOrigin: "0 100%", animationDelay: "-3s" }}>
        <path d="M10 280 C80 220 130 140 140 40" />
        <path d="M60 220c-30-6-48-26-50-50 28 2 46 22 50 50zM90 180c-28-10-42-32-40-56 26 6 40 28 40 56zM115 130c-24-14-34-38-28-60 24 10 34 34 28 60zM80 210c26-16 52-16 70 0-22 18-48 18-70 0zM110 160c24-18 50-20 70-6-20 20-46 22-70 6z" fill="#E4EBD9" />
        <circle cx="170" cy="80" r="7" fill="#E9C8B8" stroke="none" />
      </svg>
      </div>
      <div aria-hidden="true">
        <span className="ivt07-pt" style={{ left: "60px", background: "#EBC3B3" }}></span>
        <span className="ivt07-pt" style={{ left: "180px", background: "#F0D6C8", animationDelay: "-3s", animationDuration: "13s" }}></span>
        <span className="ivt07-pt" style={{ left: "300px", background: "#EBC3B3", animationDelay: "-6s" }}></span>
        <span className="ivt07-pt" style={{ left: "420px", background: "#E4EBD9", animationDelay: "-8.5s", animationDuration: "12s" }}></span>
        <span className="ivt07-pt" style={{ left: "490px", background: "#F0D6C8", animationDelay: "-1.5s", animationDuration: "14s" }}></span>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: "360px", top: "190px", animation: "ivt07-fly 8s ease-in-out infinite" }}>
        <svg width="54" height="40" viewBox="0 0 54 40">
          <g className="ivt07-wing"><path d="M26 20C18 2 4 0 2 8s8 12 24 12z" fill="#E9B8A4" /><path d="M26 22C14 24 6 32 10 37s12-3 16-15z" fill="#D99A84" /></g>
          <g className="ivt07-wing2"><path d="M28 20C36 2 50 0 52 8s-8 12-24 12z" fill="#E9B8A4" /><path d="M28 22c12 2 20 10 16 15s-12-3-16-15z" fill="#D99A84" /></g>
          <path d="M27 12v20" stroke="#5A4A3A" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
      <div data-ivt-content style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: "250px 56px 48px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <p style={{ margin: "0", fontSize: "calc(14px * var(--ivt-fit, 1))", letterSpacing: "0.32em", textTransform: "uppercase", color: "#6B5D4F", animation: "ivt07-fade 1s ease-out both" }}>{oneLine(content.subtitulo)}</p>
        <h1 style={{ margin: "18px 0 0", padding: "0 12px", fontFamily: "var(--ivf-pinyon), cursive", fontWeight: "400", fontSize: `calc(${titleSize}px * var(--ivt-fit, 1))`, lineHeight: "1.05", color: "#2F3A2E", animation: "ivt07-write 2.4s ease-in-out both 0.3s", overflowWrap: "anywhere" }}>{withBreaks(content.eventoTitulo)}</h1>
        <p style={{ margin: "12px 0 0", fontSize: "calc(22px * var(--ivt-fit, 1))", fontStyle: "italic", color: "#4A5A47", animation: "ivt07-fade 1s ease-out both 1.6s" }}>Baby shower de</p>
        {content.festejado && <p style={{ margin: "6px 0 0", fontSize: `calc(${nameSize}px * var(--ivt-fit, 1))`, fontWeight: "500", letterSpacing: "0.04em", animation: "ivt07-fade 1s ease-out both 1.8s", overflowWrap: "anywhere" }}>{content.festejado}</p>}
        <svg width="120" height="20" viewBox="0 0 120 20" aria-hidden="true" style={{ margin: "28px 0" }}><path d="M0 10h44M76 10h44" stroke="#6B5D4F" strokeWidth="1" /><path d="M60 3c6 4 6 10 0 14-6-4-6-10 0-14z" fill={leaf} /></svg>
        <p style={{ margin: "0", fontSize: "calc(18px * var(--ivt-fit, 1))", letterSpacing: "0.22em", textTransform: "uppercase" }}>{formatDate(content.fecha, fechaLarga)}</p>
        {content.hora && <p style={{ margin: "10px 0 0", fontSize: "calc(20px * var(--ivt-fit, 1))" }}>{formatTime(content.hora, horaConPeriodo)}</p>}
        {lugar && <p style={{ margin: "18px 0 0", fontSize: "calc(19px * var(--ivt-fit, 1))", lineHeight: "1.5", color: "#4A5A47" }}>{withBreaks(lugar)}</p>}
        {content.notaExtra && <p style={{ margin: "20px 0 0", fontSize: "calc(16px * var(--ivt-fit, 1))", fontStyle: "italic", color: "#6B5D4F" }}>{withBreaks(content.notaExtra)}</p>}
        <div style={{ flexGrow: "1" }}></div>
        <Cta onConfirm={onConfirm} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", height: "54px", padding: "0 40px", background: leaf, borderRadius: "999px", fontSize: "calc(16px * var(--ivt-fit, 1))", letterSpacing: "0.2em", textTransform: "uppercase", textDecoration: "none", animation: "ivt07-breathe 2.8s ease-in-out infinite" }}>{content.textoBoton}</Cta>
      </div>
    </div>
  );
}
