/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/30-panaderia.html: no editar a mano. */
import { css, fitSize, rawCss, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#EDE5D9",
  labelInk: "#7D6450",
  materialInk: "#7D6450",
  font: "'Jost', sans-serif",
  pageBg: "#F7EFE3",
  pageInk: "#3A2412",
  toast: { bg: "#6B3E1F", ink: "#F7EFE3", check: "#F2D9B4" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F7EFE3; display: flex; align-items: center; padding: 0 44px; gap: 28px")}><Svg w={52} h={104} viewBox="0 0 40 80" fill="none" stroke="#6B3E1F" strokeWidth="1.4"><path d="M20 80 V8" />{([[26, 24, 16, 12, 20], [38, 36, 28, 24, 32], [50, 48, 40, 36, 44], [62, 60, 52, 48, 56]] as [number, number, number, number, number][]).map(([a, b, d, e, f], i) => (<path key={i} d={`M20 ${a} C12 ${b} 10 ${d} 12 ${e} C18 ${d} 20 ${f} 20 ${a}z M20 ${a} C28 ${b} 30 ${d} 28 ${e} C22 ${d} 20 ${f} 20 ${a}z`} />))}<path d="M20 14 C16 10 16 4 20 0 C24 4 24 10 20 14z" /></Svg><div><p style={{ ...css("margin: 0; font-family: 'Gloock', serif; line-height: .95; color: #3A2412"), fontSize: fitSize(c.nombreNegocio, 50, 11, 20) }}>{c.nombreNegocio}</p><p style={css("margin: 12px 0 0; font-size: 10px; letter-spacing: 0.44em; color: #6B3E1F")}>{upper(c.eslogan)}</p></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #6B3E1F; padding: 40px 44px; color: #F7EFE3")}><p style={{ ...css("margin: 0; font-family: 'Gloock', serif"), fontSize: fitSize(nombreTarjeta(c), 32, 21, 40) }}>{nombreTarjeta(c)}</p><p style={css("margin: 10px 0 0; font-size: 10px; letter-spacing: 0.36em; color: #F2D9B4")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 300; color: #F2E4D0")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 44px; bottom: 30px; opacity: .8")}><Svg w={30} h={60} viewBox="0 0 40 80" fill="none" stroke="#F2D9B4" strokeWidth="1.4"><path d="M20 80 V8" />{([[26, 24, 16, 12, 20], [38, 36, 28, 24, 32], [50, 48, 40, 36, 44], [62, 60, 52, 48, 56]] as [number, number, number, number, number][]).map(([a, b, d, e, f], i) => (<path key={i} d={`M20 ${a} C12 ${b} 10 ${d} 12 ${e} C18 ${d} 20 ${f} 20 ${a}z M20 ${a} C28 ${b} 30 ${d} 28 ${e} C22 ${d} 20 ${f} 20 ${a}z`} />))}<path d="M20 14 C16 10 16 4 20 0 C24 4 24 10 20 14z" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: linear-gradient(180deg, #3A2412, #5A3A20); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #F7EFE3")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; align-items: center; justify-content: center; overflow: hidden")}>{([[230, 3, 2, 4.7, 2.1], [65, 3, 2, 3.3, 2.1], [70, 3, 4, 3.9, 1.3], [120, 2, 2, 3, 0.6], [95, 3, 4, 3.5, 1.2], [4, 3, 3, 4.2, 2.3], [137, 2, 2, 3.6, 1.6], [13, 3, 2, 3.2, 3.9], [196, 3, 2, 4.6, 0.2], [121, 4, 2, 4, 3.2], [197, 4, 2, 4.7, 2], [102, 3, 4, 3.6, 2.9], [159, 4, 3, 3.5, 2.7], [193, 3, 3, 4.3, 3.9], [188, 3, 2, 3.6, 3.3], [53, 2, 2, 3.8, 1.9], [89, 3, 2, 4.5, 0.4], [69, 4, 3, 4.8, 3.7], [291, 4, 2, 4.6, 1.6], [48, 4, 4, 3.9, 0], [49, 3, 3, 3.4, 3.4], [92, 4, 4, 3.9, 2.4], [120, 3, 3, 3, 0.7], [247, 3, 2, 4.9, 3.5], [99, 3, 3, 3.1, 3.8], [129, 4, 3, 4.7, 3.7], [179, 4, 2, 3.4, 1.7], [124, 4, 4, 3.6, 3.3], [168, 4, 3, 3.7, 1.2], [58, 2, 4, 4.8, 0.1]] as [number, number, number, number, number][]).map(([a, b, d, e, f], i) => (<span key={i} aria-hidden style={css(`position: absolute; left: ${a}px; top: -10px; width: ${b}px; height: ${d}px; border-radius: 50%; background: #FFFFFF; animation: tn30-dust ${e}s linear ${f}s infinite`)} />))}<div style={css("animation: tn30-rise 3s ease-in-out infinite; transform-origin: 50% 100%")}><Svg w={230} h={138} viewBox="0 0 200 120"><path d="M10 100 C0 50 50 14 100 14 C150 14 200 50 190 100z" fill="#C98A4B" /><path d="M10 100 h180 v4 a8 8 0 0 1 -8 8 H18 a8 8 0 0 1 -8 -8z" fill="#9A5E2A" /><g stroke="#F2D3A8" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M60 40 L80 80" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .5s ease-out .4s both")} /><path d="M95 32 L115 78" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .5s ease-out .7s both")} /><path d="M130 38 L148 76" pathLength="1" strokeDasharray="1" style={rawCss("animation: tn-draw .5s ease-out 1s both")} /></g></Svg></div></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Gloock', serif"), fontSize: fitSize(c.nombreNegocio, 42, 14, 26) }}>{c.nombreNegocio}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #D9C3A8")}>Acerca la tarjeta: hay pan recién horneado</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #E8C79A; border-radius: 999px; background: transparent; color: #F2D9B4; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; overflow: hidden")}>{([[-40, 100, 0], [150, 60, 0.1], [60, 300, 0.15], [-60, 480, 0.05], [170, 420, 0.2], [40, 620, 0.1]] as [number, number, number][]).map(([a, b, d], i) => (<span key={i} aria-hidden style={css(`position: absolute; left: ${a}px; top: ${b}px; width: 260px; height: 260px; border-radius: 50%; background: #FFFFFF; filter: blur(30px); animation: tn30-puff 1.3s ease-out ${d}s both`)} />))}</div></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#F7EFE3",
  ink: "#3A2412",
  photoBg: "linear-gradient(150deg, #E2B987, #9A6534)",
  photoInk: "#3A2412",
  photoLabel: "Foto del pan del día",
  shade: "rgba(58,36,18,.85)",
  displayFont: "'Gloock', serif",
  titleInk: "#F7EFE3",
  title: [40.0, 16, 30],
  titleStyle: "line-height: 1",
  titleUpper: false,
  subtitleInk: "#F2D9B4",
  muted: "#7D6450",
  linkRadius: "50%",
  line: "#E6D7C2",
  ctaBg: "#6B3E1F",
  ctaInk: "#F7EFE3",
  radius: 999,
  ctaIcon: "whatsapp",
  price: "#6B3E1F",
  tagLine: "#E6D7C2",
  tagRadius: 999,
};
