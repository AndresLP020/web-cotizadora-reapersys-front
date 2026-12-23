/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/29-carniceria.html: no editar a mano. */
import { css, fitSize, rawCss, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#E8E1D4",
  labelInk: "#6A5A4C",
  materialInk: "#6A5A4C",
  font: "'Inter', sans-serif",
  pageBg: "#F2EBDD",
  pageInk: "#3E0D11",
  toast: { bg: "#3E0D11", ink: "#F2EBDD", check: "#B08A4E" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F2EBDD; display: flex; flex-direction: column; align-items: center; justify-content: center")}><div aria-hidden style={css("position: absolute; inset: 14px; border: 1px solid #B08A4E")} /><Svg w={170} h={102} viewBox="0 0 200 120" fill="none" stroke="#3E0D11" strokeWidth="1.5" strokeLinejoin="round"><path d="M20 40 Q18 24 34 22 L44 18 Q52 14 60 20 L150 22 Q176 22 182 40 L186 60 Q188 70 180 72 L176 100 H166 L164 76 H70 L66 100 H56 L54 74 Q36 70 30 56 Q16 56 14 48z" /><path d="M60 20 V72" /><path d="M90 22 V76" /><path d="M120 22 V76" /><path d="M150 22 Q156 50 164 76" /><path d="M60 48 H150" /></Svg><p style={{ ...css("margin: 12px 0 0; font-family: 'Playfair Display', serif; font-weight: 600; color: #3E0D11"), fontSize: fitSize(c.nombreNegocio, 36, 20, 38) }}>{c.nombreNegocio}</p><p style={css("margin: 6px 0 0; font-size: 10px; letter-spacing: 0.44em; color: #6A5A4C")}>{upper(c.eslogan)}</p></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #3E0D11; padding: 40px 44px; color: #F2EBDD")}><p style={{ ...css("margin: 0; font-family: 'Playfair Display', serif; font-weight: 600"), fontSize: fitSize(nombreTarjeta(c), 32, 22, 42) }}>{nombreTarjeta(c)}</p><p style={css("margin: 10px 0 0; font-size: 10px; font-weight: 600; letter-spacing: 0.34em; color: #E8D2A8")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #E8DCD0")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={32} h={32} viewBox="0 0 40 40" fill="none" stroke="#E8D2A8" strokeWidth="2.4" strokeLinecap="round"><path d="M14 12a12 12 0 0 1 0 16" /><path d="M20 8a18 18 0 0 1 0 24" /><path d="M26 4a24 24 0 0 1 0 32" /><circle cx="9" cy="20" r="2.5" fill="#E8D2A8" stroke="none" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, #5A1A1F, #3E0D11 70%); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #F2EBDD")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("padding: 20px; border: 1px solid #B08A4E")}><Svg w={260} h={156} viewBox="0 0 200 120" fill="none" stroke="#E8D2A8" strokeWidth="1.5" strokeLinejoin="round"><path d="M20 40 Q18 24 34 22 L44 18 Q52 14 60 20 L150 22 Q176 22 182 40 L186 60 Q188 70 180 72 L176 100 H166 L164 76 H70 L66 100 H56 L54 74 Q36 70 30 56 Q16 56 14 48z" /><path d="M60 20 V72" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .7s ease-out 0.40s both")} /><path d="M90 22 V76" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .7s ease-out 0.65s both")} /><path d="M120 22 V76" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .7s ease-out 0.90s both")} /><path d="M150 22 Q156 50 164 76" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .7s ease-out 1.15s both")} /><path d="M60 48 H150" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .7s ease-out 1.40s both")} /></Svg></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Playfair Display', serif; font-weight: 600"), fontSize: fitSize(c.nombreNegocio, 40, 15, 28) }}>{c.nombreNegocio}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #D8C3B6")}>Acerca la tarjeta y aparta tus cortes</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #B08A4E; border-radius: 2px; background: transparent; color: #E8D2A8; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; left: 0; top: 0; bottom: 0; width: 50%; transform-origin: 0 50%; background: #C9A47A repeating-linear-gradient(90deg, rgba(0,0,0,.03) 0 2px, transparent 2px 6px); animation: tn29-flapL 1.2s cubic-bezier(.6,0,.3,1) both")} /><div aria-hidden style={css("position: absolute; right: 0; top: 0; bottom: 0; width: 50%; transform-origin: 100% 50%; background: #C9A47A repeating-linear-gradient(90deg, rgba(0,0,0,.03) 0 2px, transparent 2px 6px); animation: tn29-flapR 1.2s cubic-bezier(.6,0,.3,1) both")} /><div aria-hidden style={css("position: absolute; left: 0; right: 0; top: 410px; height: 22px; background: #3E0D11; animation: tn-fade .3s ease-out .4s reverse both")} /></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#F2EBDD",
  ink: "#3E0D11",
  photoBg: "linear-gradient(150deg, #8A3A33, #3E0D11)",
  photoInk: "#E8D2C6",
  photoLabel: "Foto de tus cortes",
  shade: "rgba(62,13,17,.9)",
  displayFont: "'Playfair Display', serif",
  titleInk: "#F2EBDD",
  title: [38.0, 17, 32],
  titleStyle: "font-weight: 600; line-height: 1",
  titleUpper: false,
  subtitleInk: "#E8D2A8",
  muted: "#7A6458",
  linkRadius: "50%",
  line: "#DDD2BF",
  ctaBg: "#3E0D11",
  ctaInk: "#F2EBDD",
  radius: 2,
  ctaIcon: "whatsapp",
  price: "#3E0D11",
  tagLine: "#DDD2BF",
  tagRadius: 2,
};
