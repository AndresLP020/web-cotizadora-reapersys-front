/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/27-abarrotes.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#ECE8DE",
  labelInk: "#5D6478",
  materialInk: "#5D6478",
  font: "'Inter', sans-serif",
  pageBg: "#FBF6EC",
  pageInk: "#14213D",
  toast: { bg: "#1F3A8A", ink: "#FFF", check: "#E0A82E" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #FBF6EC")}><div style={css("position: absolute; left: 0; right: 0; top: 0")}><div style={css("width: 460px; transform-origin: 50% 0")}><div style={css("height: 83px; background: repeating-linear-gradient(90deg, #1F3A8A 0 58px, #FBF6EC 58px 115px)")} /><div style={css("height: 37px; background: radial-gradient(circle at 50% 0, #1F3A8A 0 29px, transparent 30px) 0 0/58px 100% repeat-x, radial-gradient(circle at 50% 0, #FBF6EC 0 29px, transparent 30px) 29px 0/58px 100% repeat-x")} /></div></div><div style={css("position: absolute; left: 40px; bottom: 40px")}><p style={{ ...css("margin: 0; font-family: 'Young Serif', serif; line-height: .95; color: #14213D"), fontSize: fitSize(c.nombreNegocio, 50, 11, 20) }}>{c.nombreNegocio}</p><p style={css("margin: 10px 0 0; font-size: 10px; letter-spacing: 0.4em; color: #1F3A8A")}>{upper(c.eslogan)}</p></div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={56} h={60} viewBox="0 0 56 60" fill="none" stroke="#E0A82E" strokeWidth="2.4" strokeLinejoin="round"><path d="M28 2 V8" /><path d="M10 44 C10 20 18 10 28 10 C38 10 46 20 46 44z" /><path d="M6 44 H50" /><circle cx="28" cy="52" r="5" fill="#E0A82E" /></Svg></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #1F3A8A; padding: 40px 44px; color: #FFF")}><p style={{ ...css("margin: 0; font-family: 'Young Serif', serif"), fontSize: fitSize(nombreTarjeta(c), 32, 20, 38) }}>{nombreTarjeta(c)}</p><p style={css("margin: 10px 0 0; font-size: 10px; font-weight: 600; letter-spacing: 0.34em; color: #E0A82E")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #DCE3F7")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={32} h={32} viewBox="0 0 40 40" fill="none" stroke="#E0A82E" strokeWidth="2.4" strokeLinecap="round"><path d="M14 12a12 12 0 0 1 0 16" /><path d="M20 8a18 18 0 0 1 0 24" /><path d="M26 4a24 24 0 0 1 0 32" /><circle cx="9" cy="20" r="2.5" fill="#E0A82E" stroke="none" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: linear-gradient(180deg, #EEF1FB, #FBF6EC); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #14213D")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; flex-direction: column; align-items: center")}><div style={css("width: 300px; transform-origin: 50% 0; animation: tn27-unroll 1s cubic-bezier(.3,1.3,.5,1) both")}><div style={css("height: 54px; background: repeating-linear-gradient(90deg, #1F3A8A 0 38px, #FBF6EC 38px 75px)")} /><div style={css("height: 24px; background: radial-gradient(circle at 50% 0, #1F3A8A 0 19px, transparent 20px) 0 0/38px 100% repeat-x, radial-gradient(circle at 50% 0, #FBF6EC 0 19px, transparent 20px) 19px 0/38px 100% repeat-x")} /></div><div style={css("margin-top: 40px; transform-origin: 50% 0; animation: tn27-ring 1.4s ease-in-out 1s infinite")}><Svg w={56} h={60} viewBox="0 0 56 60" fill="none" stroke="#E0A82E" strokeWidth="2.4" strokeLinejoin="round"><path d="M28 2 V8" /><path d="M10 44 C10 20 18 10 28 10 C38 10 46 20 46 44z" /><path d="M6 44 H50" /><circle cx="28" cy="52" r="5" fill="#E0A82E" /></Svg></div><div style={css("margin-top: 26px; padding: 8px 18px; border: 2px solid #1F3A8A; border-radius: 8px; font-family: 'Young Serif', serif; font-size: 22px; color: #1F3A8A; animation: tn27-swing 2.4s ease-in-out infinite; transform-origin: 50% -20px")}>Abierto</div></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Young Serif', serif; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 40, 14, 26) }}>{c.nombreNegocio}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #5D6478")}>Acerca la tarjeta y haz tu pedido</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #1F3A8A; border-radius: 12px; background: #1F3A8A; color: #FFF; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: ({ content: c }) => (
    <><div aria-hidden style={css("position: absolute; left: 40px; right: 40px; top: 0; height: 844px; background: #FFFFFF; box-shadow: 0 10px 40px rgba(0,0,0,.2); animation: tn27-ticket 1.4s cubic-bezier(.6,0,.3,1) both; font-family: 'Courier New', monospace; color: #14213D; padding: 60px 28px; box-sizing: border-box; font-size: 14px; line-height: 2")}><p style={css("margin: 0; text-align: center; font-weight: 700")}>{upper(c.nombreNegocio)}</p><p style={css("margin: 0; text-align: center")}>{upper(c.eslogan)}</p><p style={css("margin: 10px 0 0")}>--------------------------</p><p style={css("margin: 0")}>1 x BIENVENIDA ...... $0.00</p><p style={css("margin: 0")}>1 x BUEN TRATO ...... $0.00</p><p style={css("margin: 0")}>--------------------------</p><p style={css("margin: 0; font-weight: 700")}>GRACIAS POR SU VISITA</p></div></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#FBF6EC",
  ink: "#14213D",
  photoBg: "linear-gradient(150deg, #C9D3EE, #8A9BCB)",
  photoInk: "#14213D",
  photoLabel: "Foto del mostrador",
  shade: "rgba(20,33,61,.85)",
  displayFont: "'Young Serif', serif",
  titleInk: "#FFF",
  title: [38.0, 15, 28],
  titleStyle: "line-height: 1",
  titleUpper: false,
  subtitleInk: "#E0A82E",
  muted: "#5D6478",
  linkRadius: "50%",
  line: "#E3DCCB",
  ctaBg: "#1F3A8A",
  ctaInk: "#FFF",
  radius: 12,
  ctaIcon: "whatsapp",
  tagLine: "#D9D1BE",
  tagRadius: 10.0,
  price: "#14213D",
};
