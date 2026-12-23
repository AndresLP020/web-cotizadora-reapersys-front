/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/33-ferreteria.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#E4E6E9",
  labelInk: "#4E5560",
  materialInk: "#4E5560",
  font: "'Inter', sans-serif",
  pageBg: "#16191D",
  pageInk: "#EEF0F2",
  toast: { bg: "#FF6A13", ink: "#111", check: "#111" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: linear-gradient(135deg, #3A4048, #24282D 50%, #31363D)")}><span aria-hidden style={css("position: absolute; left: 18px; top: 18px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><span aria-hidden style={css("position: absolute; right: 18px; top: 18px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><span aria-hidden style={css("position: absolute; left: 18px; bottom: 36px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><span aria-hidden style={css("position: absolute; right: 18px; bottom: 36px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><div aria-hidden style={css("position: absolute; left: 0; right: 0; bottom: 0; height: 22px; background: repeating-linear-gradient(135deg, #111 0 14px, #FF6A13 14px 28px)")} /><div style={css("position: absolute; left: 40px; top: 70px")}><p style={{ ...css("margin: 0; font-family: 'Big Shoulders Display', sans-serif; font-weight: 800; line-height: .8; letter-spacing: 0.02em; color: #EEF0F2"), fontSize: fitSize(c.nombreNegocio, 76, 7, 12) }}>{upper(c.nombreNegocio)}</p><p style={css("margin: 14px 0 0; font-size: 10px; letter-spacing: 0.42em; color: #FF6A13")}>{upper(c.eslogan)}</p></div><div style={css("position: absolute; right: 40px; top: 150px")}><Svg w={76} h={76} viewBox="0 0 100 100"><polygon points="50,4 90,27 90,73 50,96 10,73 10,27" fill="#5B636D" stroke="#FF6A13" strokeWidth="3" /><circle cx="50" cy="50" r="20" fill="#1A1D21" stroke="#FF6A13" strokeWidth="3" /><path d="M38 44 a14 14 0 0 1 24 0" stroke="#8A939E" strokeWidth="2" fill="none" /></Svg></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #FF6A13; padding: 40px 44px; color: #111")}><p style={{ ...css("margin: 0; font-family: 'Big Shoulders Display', sans-serif; font-weight: 800; line-height: 1"), fontSize: fitSize(nombreTarjeta(c), 38, 19, 36) }}>{upper(nombreTarjeta(c))}</p><p style={css("margin: 8px 0 0; font-size: 10px; font-weight: 700; letter-spacing: 0.34em")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 500")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={32} h={32} viewBox="0 0 40 40" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round"><path d="M14 12a12 12 0 0 1 0 16" /><path d="M20 8a18 18 0 0 1 0 24" /><path d="M26 4a24 24 0 0 1 0 32" /><circle cx="9" cy="20" r="2.5" fill="#111" stroke="none" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: linear-gradient(135deg, #3A4048, #24282D 50%, #31363D); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #EEF0F2")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; align-items: center; justify-content: center")}><div aria-hidden style={css("position: absolute; left: 20px; right: 20px; top: 210px; height: 16px; background: repeating-linear-gradient(135deg, #111 0 14px, #FF6A13 14px 28px); border-radius: 2px")} /><div style={css("animation: tn33-screw 2.4s cubic-bezier(.5,0,.3,1) infinite")}><Svg w={150} h={150} viewBox="0 0 100 100"><polygon points="50,4 90,27 90,73 50,96 10,73 10,27" fill="#5B636D" stroke="#FF6A13" strokeWidth="3" /><circle cx="50" cy="50" r="20" fill="#1A1D21" stroke="#FF6A13" strokeWidth="3" /><path d="M38 44 a14 14 0 0 1 24 0" stroke="#8A939E" strokeWidth="2" fill="none" /></Svg></div>{([[11, 33, 85, 0.35], [8, -20, 127, 1.52], [16, -74, 123, 1.13], [16, 18, 120, 0.8], [15, -43, 108, 0.02], [10, 29, 99, 1.15], [8, -46, 73, 0.89], [9, 18, 96, 0.54], [11, 31, 106, 0.82], [15, 11, 133, 0.52], [14, -40, 104, 0.5], [14, 52, 133, 1.25], [14, 41, 65, 1.01], [14, -23, 112, 1.32], [8, -67, 101, 1.57], [16, 35, 96, 0.13]] as [number, number, number, number][]).map(([a, b, d, e], i) => (<span key={i} aria-hidden style={css(`position: absolute; left: 150px; top: 200px; width: 3px; height: ${a}px; background: #FFD08A; box-shadow: 0 0 6px #FF6A13; transform-origin: 50% 0; --a: ${b}deg; --d: ${d}px; animation: tn33-spark .8s ease-out ${e}s infinite`)} />))}</div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Big Shoulders Display', sans-serif; font-weight: 800; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 64, 10, 18) }}>{upper(c.nombreNegocio)}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #9AA2AC")}>Acerca la tarjeta y cotiza tu material</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #FF6A13; border-radius: 4px; background: #FF6A13; color: #111; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(135deg, #3A4048, #24282D 50%, #31363D); animation: tn33-plate 1.3s cubic-bezier(.6,0,.3,1) both")}><span aria-hidden style={css("position: absolute; left: 18px; top: 18px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><span aria-hidden style={css("position: absolute; right: 18px; top: 18px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><span aria-hidden style={css("position: absolute; left: 18px; bottom: 36px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><span aria-hidden style={css("position: absolute; right: 18px; bottom: 36px; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #AEB6C0, #4A5058)")} /><div style={css("position: absolute; left: 0; right: 0; top: 0; height: 22px; background: repeating-linear-gradient(135deg, #111 0 14px, #FF6A13 14px 28px)")} /></div><div aria-hidden style={css("position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, #FFFFFF, #9CD6FF 30%, transparent 65%); animation: tn33-weld .7s ease-out both")} /></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#16191D",
  ink: "#EEF0F2",
  photoBg: "linear-gradient(150deg, #4A525C, #1E2226)",
  photoInk: "#C7CDD4",
  photoLabel: "Foto de tu mostrador o bodega",
  shade: "rgba(22,25,29,.92)",
  displayFont: "'Big Shoulders Display', sans-serif",
  titleInk: "#EEF0F2",
  title: [52.0, 13, 24],
  titleStyle: "font-weight: 800; line-height: .9",
  titleUpper: true,
  subtitleInk: "#FF6A13",
  muted: "#9AA2AC",
  linkRadius: "50%",
  line: "#2E333A",
  ctaBg: "#FF6A13",
  ctaInk: "#111",
  radius: 4,
  ctaIcon: "documento",
  tagLine: "#3A4048",
  tagRadius: 4.0,
  price: "#EEF0F2",
};
