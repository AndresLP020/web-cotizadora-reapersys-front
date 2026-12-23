/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/26-taqueria.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#ECE5DA",
  labelInk: "#6A5F52",
  materialInk: "#6A5F52",
  font: "'Inter', sans-serif",
  pageBg: "#0E0C0A",
  pageInk: "#F3E9DA",
  toast: { bg: "#F3E9DA", ink: "#0E0C0A", check: "#C2552E" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #0E0C0A; display: flex; align-items: center; padding: 0 40px; gap: 30px")}><div aria-hidden style={css("position: absolute; right: 0; top: 0; bottom: 0; width: 110px; display: grid; grid-template-columns: repeat(2, 55px); opacity: .55")}>{Array.from({ length: 12 }, (_, i) => (<Svg key={i} w={55} h={55} viewBox="0 0 40 40" fill="none" stroke="#C2552E" strokeWidth="1.2"><rect x="1" y="1" width="38" height="38" /><path d="M20 4 L36 20 L20 36 L4 20z" /><circle cx="20" cy="20" r="6" /><path d="M1 1 L10 10M39 1 L30 10M1 39 L10 30M39 39 L30 30" /></Svg>))}</div><Svg w={84} h={118} viewBox="0 0 120 168" fill="none" stroke="#E9C9A8" strokeWidth="1.6" strokeLinejoin="round"><path d="M60 4 V164" /><path d="M38 30 Q60 20 82 30 L100 92 Q92 150 60 158 Q28 150 20 92z" />{([[38, 30, 44], [29, 46, 62], [23, 62, 74], [20, 78, 80], [22, 94, 76], [27, 110, 66], [34, 126, 52], [41, 142, 38]] as [number, number, number][]).map(([a, b, d], i) => (<path key={i} d={`M${a} ${b} h${d}`} stroke="#E9C9A8" strokeWidth="1.6" />))}<path d="M46 12 Q60 0 74 12 L70 26 H50z" /><path d="M52 8 L56 2 M60 6 V0 M68 8 L64 2" /></Svg><div><p style={{ ...css("margin: 0; font-family: 'DM Serif Display', serif; line-height: .95; color: #F3E9DA"), fontSize: fitSize(c.nombreNegocio, 48, 10, 18) }}>{c.nombreNegocio}</p><p style={css("margin: 10px 0 0; font-size: 10px; letter-spacing: 0.4em; color: #E08A62")}>{upper(c.eslogan)}</p></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F3E9DA; padding: 40px 44px; color: #0E0C0A")}><div aria-hidden style={css("position: absolute; left: 0; right: 0; bottom: 0; height: 26px; display: flex; opacity: .8")}>{Array.from({ length: 18 }, (_, i) => (<Svg key={i} w={26} h={26} viewBox="0 0 40 40" fill="none" stroke="#C2552E" strokeWidth="1.2"><rect x="1" y="1" width="38" height="38" /><path d="M20 4 L36 20 L20 36 L4 20z" /><circle cx="20" cy="20" r="6" /><path d="M1 1 L10 10M39 1 L30 10M1 39 L10 30M39 39 L30 30" /></Svg>))}</div><p style={{ ...css("margin: 0; font-family: 'DM Serif Display', serif"), fontSize: fitSize(nombreTarjeta(c), 32, 23, 44) }}>{nombreTarjeta(c)}</p><p style={css("margin: 10px 0 0; font-size: 10px; font-weight: 600; letter-spacing: 0.34em; color: #C2552E")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #3A322A")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 44px")}><Svg w={32} h={32} viewBox="0 0 40 40" fill="none" stroke="#C2552E" strokeWidth="2.4" strokeLinecap="round"><path d="M14 12a12 12 0 0 1 0 16" /><path d="M20 8a18 18 0 0 1 0 24" /><path d="M26 4a24 24 0 0 1 0 32" /><circle cx="9" cy="20" r="2.5" fill="#C2552E" stroke="none" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 70%, #3A1C10, #0E0C0A 70%); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #F3E9DA")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 220px; height: 300px; display: flex; align-items: center; justify-content: center")}><div aria-hidden style={css("position: absolute; bottom: 10px; width: 180px; height: 60px; border-radius: 50%; background: radial-gradient(ellipse, rgba(255,120,40,.55), transparent 70%); animation: tn26-coal 1.6s ease-in-out infinite")} /><div style={css("animation: tn26-turn 3s ease-in-out infinite")}><Svg w={170} h={238} viewBox="0 0 120 168" fill="none" stroke="#E9C9A8" strokeWidth="1.6" strokeLinejoin="round"><path d="M60 4 V164" /><path d="M38 30 Q60 20 82 30 L100 92 Q92 150 60 158 Q28 150 20 92z" />{([[38, 30, 44], [29, 46, 62], [23, 62, 74], [20, 78, 80], [22, 94, 76], [27, 110, 66], [34, 126, 52], [41, 142, 38]] as [number, number, number][]).map(([a, b, d], i) => (<path key={i} d={`M${a} ${b} h${d}`} stroke="#E9C9A8" strokeWidth="1.6" />))}<path d="M46 12 Q60 0 74 12 L70 26 H50z" /><path d="M52 8 L56 2 M60 6 V0 M68 8 L64 2" /></Svg></div><Svg w={10} h={10} viewBox="0 0 20 20" style={css("position: absolute; left: 30px; top: 200px; animation: tn26-twinkle 2.2s ease-in-out 0s infinite")}><path d="M10 0 L11.5 8.5 L20 10 L11.5 11.5 L10 20 L8.5 11.5 L0 10 L8.5 8.5z" fill="#FFB070" /></Svg><Svg w={8} h={8} viewBox="0 0 20 20" style={css("position: absolute; left: 170px; top: 230px; animation: tn26-twinkle 2.2s ease-in-out 0.7s infinite")}><path d="M10 0 L11.5 8.5 L20 10 L11.5 11.5 L10 20 L8.5 11.5 L0 10 L8.5 8.5z" fill="#FFB070" /></Svg><Svg w={7} h={7} viewBox="0 0 20 20" style={css("position: absolute; left: 60px; top: 250px; animation: tn26-twinkle 2.2s ease-in-out 1.3s infinite")}><path d="M10 0 L11.5 8.5 L20 10 L11.5 11.5 L10 20 L8.5 11.5 L0 10 L8.5 8.5z" fill="#FFB070" /></Svg></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'DM Serif Display', serif; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 42, 15, 28) }}>{c.nombreNegocio}</p><p style={css("margin: 8px 0 0; font-size: 10px; letter-spacing: 0.42em; color: #E08A62")}>{upper(c.eslogan)}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #A89B88")}>Acerca la tarjeta y mira el menú</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #C2552E; border-radius: 999px; background: transparent; color: #F0B394; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; display: flex; flex-wrap: wrap; align-content: flex-start")}>{([[0], [0.05], [0.1], [0.15], [0.2], [0.25], [0.05], [0.1], [0.15], [0.2], [0.25], [0.3], [0.1], [0.15], [0.2], [0.25], [0.3], [0.35], [0.15], [0.2], [0.25], [0.3], [0.35], [0.4], [0.2], [0.25], [0.3], [0.35], [0.4], [0.45], [0.25], [0.3], [0.35], [0.4], [0.45], [0.5], [0.3], [0.35], [0.4], [0.45], [0.5], [0.55], [0.35], [0.4], [0.45], [0.5], [0.55], [0.6], [0.4], [0.45], [0.5], [0.55], [0.6], [0.65], [0.45], [0.5], [0.55], [0.6], [0.65], [0.7], [0.5], [0.55], [0.6], [0.65], [0.7], [0.75], [0.55], [0.6], [0.65], [0.7], [0.75], [0.8], [0.6], [0.65], [0.7], [0.75], [0.8], [0.85]] as [number][]).map(([a], i) => (<div key={i} style={css(`width: 65px; height: 65px; background: #F3E9DA; display: flex; align-items: center; justify-content: center; animation: tn26-flip .5s ease-in ${a}s both`)}><Svg w={52} h={52} viewBox="0 0 40 40" fill="none" stroke="#C2552E" strokeWidth="1.2"><rect x="1" y="1" width="38" height="38" /><path d="M20 4 L36 20 L20 36 L4 20z" /><circle cx="20" cy="20" r="6" /><path d="M1 1 L10 10M39 1 L30 10M1 39 L10 30M39 39 L30 30" /></Svg></div>))}</div></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#0E0C0A",
  ink: "#F3E9DA",
  photoBg: "linear-gradient(150deg, #5A2A18, #1E120C)",
  photoInk: "#C9A88E",
  photoLabel: "Foto del trompo o de tus tacos",
  shade: "rgba(14,12,10,.92)",
  displayFont: "'DM Serif Display', serif",
  titleInk: "#F3E9DA",
  title: [40.0, 17, 32],
  titleStyle: "line-height: 1",
  titleUpper: false,
  subtitleInk: "#E08A62",
  muted: "#A89B88",
  linkRadius: "50%",
  line: "#2E2822",
  ctaBg: "#C2552E",
  ctaInk: "#FFF",
  radius: 999,
  ctaIcon: "whatsapp",
  price: "#E08A62",
  tagLine: "#2E2822",
  tagRadius: 999,
};
