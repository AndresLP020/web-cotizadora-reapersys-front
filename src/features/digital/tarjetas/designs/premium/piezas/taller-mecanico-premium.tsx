/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/35-taller-mecanico.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#E4E4E2",
  labelInk: "#55585E",
  materialInk: "#55585E",
  font: "'Inter', sans-serif",
  pageBg: "#0B0C0E",
  pageInk: "#F2F2F2",
  toast: { bg: "#F5C518", ink: "#111", check: "#111" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: repeating-conic-gradient(#15171A 0 25%, #0E0F11 0 50%) 0 0/10px 10px")}><div aria-hidden style={css("position: absolute; left: 0; top: 0; bottom: 0; width: 18px; background: #F5C518")} /><div aria-hidden style={css("position: absolute; left: 26px; top: 0; bottom: 0; width: 6px; background: #F5C518")} /><div style={css("position: absolute; left: 60px; top: 60px")}><p style={{ ...css("margin: 0; font-family: 'Saira Extra Condensed', sans-serif; font-weight: 800; font-style: italic; line-height: .85; letter-spacing: 0.02em; color: #F2F2F2"), fontSize: fitSize(c.nombreNegocio, 64, 12, 22) }}>{upper(c.nombreNegocio)}</p><p style={css("margin: 12px 0 0; font-size: 10px; letter-spacing: 0.42em; color: #F5C518")}>{upper(c.eslogan)}</p></div><div style={css("position: absolute; right: 30px; bottom: 26px; opacity: .9")}><Svg w={150} h={75} viewBox="0 0 240 120" fill="none" stroke="#6B6F76" strokeWidth="2" strokeLinejoin="round"><path d="M20 90 L30 60 Q40 36 70 32 L170 32 Q200 36 210 60 L220 90 Z" /><path d="M50 58 L64 40 H176 L190 58 Z" /><path d="M20 90 V104 H50 V92 M220 90 V104 H190 V92" /><path d="M90 78 H150" /><path d="M95 86 H145" /><ellipse cx="44" cy="74" rx="14" ry="8" /><ellipse cx="196" cy="74" rx="14" ry="8" /></Svg></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F5C518; padding: 40px 44px; color: #111")}><p style={{ ...css("margin: 0; font-family: 'Saira Extra Condensed', sans-serif; font-weight: 800; font-style: italic; line-height: 1"), fontSize: fitSize(nombreTarjeta(c), 46, 18, 34) }}>{upper(nombreTarjeta(c))}</p><p style={css("margin: 6px 0 0; font-size: 10px; font-weight: 700; letter-spacing: 0.34em")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 500")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={32} h={32} viewBox="0 0 40 40" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round"><path d="M14 12a12 12 0 0 1 0 16" /><path d="M20 8a18 18 0 0 1 0 24" /><path d="M26 4a24 24 0 0 1 0 32" /><circle cx="9" cy="20" r="2.5" fill="#111" stroke="none" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, #1E2024, #0B0C0E 70%); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #F2F2F2")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 340px; height: 300px; display: flex; justify-content: center")}><div aria-hidden style={css("position: absolute; top: 168px; left: 20px; width: 170px; height: 220px; background: linear-gradient(180deg, rgba(255,240,180,.55), transparent 80%); clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); transform-origin: 50% 0; animation: tn35-beam 2.6s ease-in-out 0s infinite")} /><div aria-hidden style={css("position: absolute; top: 168px; right: 20px; width: 170px; height: 220px; background: linear-gradient(180deg, rgba(255,240,180,.55), transparent 80%); clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); transform-origin: 50% 0; animation: tn35-beam 2.6s ease-in-out 0s infinite")} /><div style={css("position: absolute; top: 80px")}><Svg w={300} h={150} viewBox="0 0 240 120" fill="none" stroke="#C9CCD2" strokeWidth="2" strokeLinejoin="round"><path d="M20 90 L30 60 Q40 36 70 32 L170 32 Q200 36 210 60 L220 90 Z" /><path d="M50 58 L64 40 H176 L190 58 Z" /><path d="M20 90 V104 H50 V92 M220 90 V104 H190 V92" /><path d="M90 78 H150" /><path d="M95 86 H145" /><ellipse cx="44" cy="74" rx="14" ry="8" /><ellipse cx="196" cy="74" rx="14" ry="8" /></Svg></div><span aria-hidden style={css("position: absolute; left: 60px; top: 222px; width: 34px; height: 18px; border-radius: 50%; background: #FFF4C2; box-shadow: 0 0 20px 6px rgba(255,240,180,.8); animation: tn35-hl 2.6s ease-in-out infinite")} /><span aria-hidden style={css("position: absolute; right: 60px; top: 222px; width: 34px; height: 18px; border-radius: 50%; background: #FFF4C2; box-shadow: 0 0 20px 6px rgba(255,240,180,.8); animation: tn35-hl 2.6s ease-in-out infinite")} /></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Saira Extra Condensed', sans-serif; font-weight: 800; font-style: italic; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 50, 15, 28) }}>{upper(c.nombreNegocio)}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #9A9DA3")}>Acerca la tarjeta y agenda tu servicio</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #F5C518; border-radius: 3px; background: #F5C518; color: #111; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 30% 40%, #FFFBE6, transparent 45%), radial-gradient(ellipse at 70% 40%, #FFFBE6, transparent 45%), #0B0C0E; animation: tn35-highbeam 1.2s ease-out both")} /><div aria-hidden style={css("position: absolute; top: 0; bottom: 0; left: 0; width: 140px; background: #F5C518; animation: tn35-stripe .9s cubic-bezier(.6,0,.3,1) .2s both")} /></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#0B0C0E",
  ink: "#F2F2F2",
  photoBg: "linear-gradient(150deg, #3A3D44, #121316)",
  photoInk: "#B9BCC2",
  photoLabel: "Foto del taller",
  shade: "rgba(11,12,14,.94)",
  displayFont: "'Saira Extra Condensed', sans-serif",
  titleInk: "#F2F2F2",
  title: [46.0, 16, 30],
  titleStyle: "font-weight: 800; font-style: italic; line-height: .9",
  titleUpper: true,
  subtitleInk: "#F5C518",
  muted: "#9A9DA3",
  linkRadius: "50%",
  line: "#24262A",
  ctaBg: "#F5C518",
  ctaInk: "#111",
  radius: 3,
  ctaIcon: "calendario",
  price: "#F5C518",
  tagLine: "#24262A",
  tagRadius: 3,
};
