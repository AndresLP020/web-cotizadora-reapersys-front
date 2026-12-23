/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/32-fruteria.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#EEF0E6",
  labelInk: "#5D6E5F",
  materialInk: "#5D6E5F",
  font: "'Inter', sans-serif",
  pageBg: "#FFFDF8",
  pageInk: "#1F4D2B",
  toast: { bg: "#1F4D2B", ink: "#FFFDF8", check: "#FDBA5C" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #FFFDF8")}><div style={css("position: absolute; right: -50px; top: 30px")}><Svg w={250} h={250} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#F28C28" /><circle cx="50" cy="50" r="42" fill="#FFF6E5" /><circle cx="50" cy="50" r="40" fill="#FDBA5C" />{([[90, 50], [82.4, 73.5], [62.4, 88], [37.6, 88], [17.6, 73.5], [10, 50], [17.6, 26.5], [37.6, 12], [62.4, 12], [82.4, 26.5]] as [number, number][]).map(([a, b], i) => (<path key={i} d={`M50 50 L${a} ${b}`} stroke="#FFF6E5" strokeWidth="2.2" />))}<circle cx="50" cy="50" r="4" fill="#FFF6E5" /></Svg></div><div style={css("position: absolute; left: 40px; bottom: 44px")}><p style={{ ...css("margin: 0; font-family: 'Instrument Serif', serif; line-height: .9; color: #1F4D2B"), fontSize: fitSize(c.nombreNegocio, 60, 9, 16) }}>{c.nombreNegocio}</p><p style={css("margin: 12px 0 0; font-size: 10px; letter-spacing: 0.42em; color: #5D6E5F")}>{upper(c.eslogan)}</p></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #1F4D2B; padding: 40px 44px; color: #FFFDF8")}><p style={{ ...css("margin: 0; font-family: 'Instrument Serif', serif"), fontSize: fitSize(nombreTarjeta(c), 36, 24, 46) }}>{nombreTarjeta(c)}</p><p style={css("margin: 8px 0 0; font-size: 10px; letter-spacing: 0.34em; color: #C9E59D")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #D8E6D6")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 36px")}><Svg w={48} h={48} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#7FB23A" /><circle cx="50" cy="50" r="42" fill="#FFF6E5" /><circle cx="50" cy="50" r="40" fill="#D7EBA0" />{([[90, 50], [82.4, 73.5], [62.4, 88], [37.6, 88], [17.6, 73.5], [10, 50], [17.6, 26.5], [37.6, 12], [62.4, 12], [82.4, 26.5]] as [number, number][]).map(([a, b], i) => (<path key={i} d={`M50 50 L${a} ${b}`} stroke="#FFF6E5" strokeWidth="2.2" />))}<circle cx="50" cy="50" r="4" fill="#FFF6E5" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 38%, #FFFFFF, #FFF1DC 75%); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #1F4D2B")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("animation: tn32-spin 14s linear infinite")}><Svg w={210} h={210} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#F28C28" /><circle cx="50" cy="50" r="42" fill="#FFF6E5" /><circle cx="50" cy="50" r="40" fill="#FDBA5C" />{([[90, 50], [82.4, 73.5], [62.4, 88], [37.6, 88], [17.6, 73.5], [10, 50], [17.6, 26.5], [37.6, 12], [62.4, 12], [82.4, 26.5]] as [number, number][]).map(([a, b], i) => (<path key={i} d={`M50 50 L${a} ${b}`} stroke="#FFF6E5" strokeWidth="2.2" />))}<circle cx="50" cy="50" r="4" fill="#FFF6E5" /></Svg></div>{([[161, 2.2, 0.7], [107, 1.9, 1.1], [238, 1.4, 0.7], [178, 1.5, 2], [91, 2, 1.2], [173, 1.7, 1.3], [95, 1.6, 0.2], [146, 1.4, 1.8]] as [number, number, number][]).map(([a, b, d], i) => (<span key={i} aria-hidden style={css(`position: absolute; left: ${a}px; top: 210px; width: 6px; height: 9px; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #F28C28; animation: tn32-drip ${b}s ease-in ${d}s infinite`)} />))}</div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Instrument Serif', serif; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 50, 15, 28) }}>{c.nombreNegocio}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #5D6E5F")}>Acerca la tarjeta y arma tu pedido</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #1F4D2B; border-radius: 999px; background: #1F4D2B; color: #FFFDF8; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; overflow: hidden")}><div style={css("position: absolute; left: -230px; top: -50px; width: 425px; height: 944px; overflow: hidden; animation: tn32-cutL 1.3s cubic-bezier(.6,0,.3,1) both")}><div style={css("position: absolute; left: 0; top: 0; width: 850px; height: 944px; border-radius: 50%; background: radial-gradient(circle, #FDBA5C 0 70%, #FFF6E5 70% 73%, #F28C28 73%)")} /></div><div style={css("position: absolute; left: 195px; top: -50px; width: 425px; height: 944px; overflow: hidden; animation: tn32-cutR 1.3s cubic-bezier(.6,0,.3,1) both")}><div style={css("position: absolute; left: -425px; top: 0; width: 850px; height: 944px; border-radius: 50%; background: radial-gradient(circle, #FDBA5C 0 70%, #FFF6E5 70% 73%, #F28C28 73%)")} /></div></div></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#FFFDF8",
  ink: "#1F4D2B",
  photoBg: "linear-gradient(150deg, #FBD38D, #F28C28)",
  photoInk: "#1F4D2B",
  photoLabel: "Foto de tu puesto",
  shade: "rgba(31,77,43,.85)",
  displayFont: "'Instrument Serif', serif",
  titleInk: "#FFFDF8",
  title: [46.0, 17, 32],
  titleStyle: "line-height: 1",
  titleUpper: false,
  subtitleInk: "#FDE7C2",
  muted: "#5D6E5F",
  linkRadius: "50%",
  line: "#E6E9DC",
  ctaBg: "#1F4D2B",
  ctaInk: "#FFFDF8",
  radius: 999,
  ctaIcon: "whatsapp",
  price: "#C2410C",
  tagLine: "#E6E9DC",
  tagRadius: 999,
};
