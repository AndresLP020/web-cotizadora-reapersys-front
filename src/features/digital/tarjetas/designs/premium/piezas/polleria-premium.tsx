/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/28-polleria.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#E9E3DA",
  labelInk: "#5E564C",
  materialInk: "#5E564C",
  font: "'Inter', sans-serif",
  pageBg: "#121110",
  pageInk: "#F5EDE3",
  toast: { bg: "#F26B1D", ink: "#FFF", check: "#FFF" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: radial-gradient(ellipse at 20% 110%, rgba(242,107,29,.55), transparent 55%), #121110; padding: 40px")}><div style={css("position: absolute; right: 44px; top: 50%; margin-top: -60px")}><Svg w={90} h={117} viewBox="0 0 60 78" fill="none" stroke="#F26B1D" strokeWidth="2" strokeLinejoin="round"><path d="M30 76 C10 76 4 60 8 46 C12 34 22 30 20 14 C32 22 36 32 34 42 C40 38 42 32 40 24 C52 34 56 50 52 60 C48 72 40 76 30 76z" /><path d="M30 76 C22 76 18 68 22 60 C26 54 30 52 30 44 C36 50 40 58 38 66 C36 72 34 76 30 76z" /></Svg></div><p style={{ ...css("margin: 40px 0 0; font-family: 'Anton', sans-serif; line-height: .9; letter-spacing: 0.02em; color: #F5EDE3"), fontSize: fitSize(c.nombreNegocio, 72, 9, 16) }}>{upper(c.nombreNegocio)}</p><p style={css("margin: 10px 0 0; font-size: 10px; letter-spacing: 0.42em; color: #F5B041")}>{upper(c.eslogan)}</p></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F26B1D; padding: 40px 44px; color: #FFF")}><p style={{ ...css("margin: 0; font-family: 'Anton', sans-serif; letter-spacing: 0.02em"), fontSize: fitSize(nombreTarjeta(c), 38, 17, 32) }}>{upper(nombreTarjeta(c))}</p><p style={css("margin: 8px 0 0; font-size: 10px; font-weight: 600; letter-spacing: 0.34em; color: #2A1206")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #FFF3E8")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={44} h={57} viewBox="0 0 60 78" fill="none" stroke="#2A1206" strokeWidth="2" strokeLinejoin="round"><path d="M30 76 C10 76 4 60 8 46 C12 34 22 30 20 14 C32 22 36 32 34 42 C40 38 42 32 40 24 C52 34 56 50 52 60 C48 72 40 76 30 76z" /><path d="M30 76 C22 76 18 68 22 60 C26 54 30 52 30 44 C36 50 40 58 38 66 C36 72 34 76 30 76z" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 80%, #4A1E08, #121110 65%); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #F5EDE3")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; align-items: flex-end; justify-content: center")}>{([[105, 5, 3, "#F5B041", 3, 2.6, 28], [115, 5, 5, "#FFD58A", 2.7, 2.1, 21], [247, 4, 5, "#FFD58A", 2.3, 1.2, 26], [274, 3, 5, "#FFD58A", 3.6, 2, -5], [183, 5, 5, "#F26B1D", 2.4, 0.2, -4], [129, 3, 5, "#F5B041", 2.4, 1, -9], [159, 4, 3, "#F5B041", 3, 0.9, 10], [219, 3, 5, "#F26B1D", 3.6, 1.1, 40], [83, 3, 3, "#F26B1D", 2.4, 0.9, -33], [229, 4, 4, "#F26B1D", 3.6, 2, 9], [254, 5, 4, "#F5B041", 3.1, 1.4, -1], [268, 3, 3, "#F5B041", 2.8, 2.3, 6], [76, 5, 3, "#F26B1D", 3.7, 1.9, 0], [103, 4, 5, "#FFD58A", 3, 2.1, 37], [164, 4, 4, "#F5B041", 3.7, 1.2, 20], [266, 4, 3, "#F5B041", 2.7, 2.9, -19], [74, 3, 5, "#F5B041", 3.2, 0.9, 39], [108, 5, 4, "#F5B041", 2.9, 2.4, 7], [37, 5, 5, "#FFD58A", 2.2, 1.4, -6], [60, 5, 3, "#F26B1D", 3.6, 0.6, 37], [56, 3, 5, "#F26B1D", 3.1, 3, 7], [23, 3, 4, "#F26B1D", 3.7, 2.4, -23], [253, 3, 3, "#FFD58A", 3.4, 2.4, -11], [77, 4, 4, "#F26B1D", 3.5, 2.2, -1], [35, 5, 3, "#F26B1D", 3, 0.9, 2], [187, 5, 3, "#FFD58A", 2.7, 1, 23]] as [number, number, number, string, number, number, number][]).map(([a, b, d, e, f, g, h], i) => (<span key={i} aria-hidden style={css(`position: absolute; left: ${a}px; bottom: 40px; width: ${b}px; height: ${d}px; border-radius: 50%; background: ${e}; box-shadow: 0 0 8px #F26B1D; animation: tn28-ember ${f}s ease-out ${g}s infinite; --dx: ${h}px`)} />))}<div aria-hidden style={css("position: absolute; bottom: 0; width: 260px; height: 50px; border-radius: 50%; background: radial-gradient(ellipse, #F26B1D, rgba(242,107,29,.2) 50%, transparent 72%); animation: tn28-glow 1.8s ease-in-out infinite")} /><div style={css("margin-bottom: 40px; animation: tn28-lick 1.2s ease-in-out infinite; transform-origin: 50% 100%")}><Svg w={140} h={182} viewBox="0 0 60 78" fill="none" stroke="#F5B041" strokeWidth="2" strokeLinejoin="round"><path d="M30 76 C10 76 4 60 8 46 C12 34 22 30 20 14 C32 22 36 32 34 42 C40 38 42 32 40 24 C52 34 56 50 52 60 C48 72 40 76 30 76z" /><path d="M30 76 C22 76 18 68 22 60 C26 54 30 52 30 44 C36 50 40 58 38 66 C36 72 34 76 30 76z" /></Svg></div></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Anton', sans-serif; line-height: 1; letter-spacing: 0.02em"), fontSize: fitSize(c.nombreNegocio, 54, 11, 20) }}>{upper(c.nombreNegocio)}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #A39A8E")}>Acerca la tarjeta y aparta tu pollo</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #F26B1D; border-radius: 4px; background: #F26B1D; color: #FFF; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(0deg, #FFD58A, #F5B041 25%, #F26B1D 55%, #7A1E05); animation: tn28-flare 1.3s cubic-bezier(.6,0,.3,1) both")} /></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#121110",
  ink: "#F5EDE3",
  photoBg: "linear-gradient(150deg, #6A2A0E, #231109)",
  photoInk: "#E0B596",
  photoLabel: "Foto del asador",
  shade: "rgba(18,17,16,.92)",
  displayFont: "'Anton', sans-serif",
  titleInk: "#F5EDE3",
  title: [50.0, 12, 22],
  titleStyle: "line-height: .95",
  titleUpper: true,
  subtitleInk: "#F5B041",
  muted: "#A39A8E",
  linkRadius: "50%",
  line: "#2C2824",
  ctaBg: "#F26B1D",
  ctaInk: "#FFF",
  radius: 4,
  ctaIcon: "whatsapp",
  price: "#F5B041",
  tagLine: "#2C2824",
  tagRadius: 4,
};
