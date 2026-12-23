/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/31-tortilleria.html: no editar a mano. */
import { css, fitSize, Svg, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#ECE5D2",
  labelInk: "#5C5A72",
  materialInk: "#5C5A72",
  font: "'Inter', sans-serif",
  pageBg: "#F3E3B5",
  pageInk: "#2B2A4C",
  toast: { bg: "#2B2A4C", ink: "#F3E3B5", check: "#F3E3B5" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F3E3B5; display: flex; align-items: center; padding: 0 44px; gap: 28px")}><Svg w={58} h={116} viewBox="0 0 50 100" fill="none" stroke="#2B2A4C" strokeWidth="1.5" strokeLinejoin="round"><path d="M25 8 C38 8 40 30 38 54 C36 72 32 80 25 80 C18 80 14 72 12 54 C10 30 12 8 25 8z" />{([[20], [30], [40], [50], [60], [70]] as [number][]).map(([a], i) => (<path key={i} d={`M14 ${a} H36`} />))}<path d="M25 8 V80" /><path d="M25 80 C14 84 6 76 4 60 C10 66 16 70 25 80z M25 80 C36 84 44 76 46 60 C40 66 34 70 25 80z M25 80 V98" /></Svg><div><p style={{ ...css("margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 700; line-height: .9; letter-spacing: -0.02em; color: #2B2A4C"), fontSize: fitSize(c.nombreNegocio, 54, 13, 24) }}>{c.nombreNegocio}</p><p style={css("margin: 12px 0 0; font-size: 10px; letter-spacing: 0.4em; color: #4C7A3A")}>{upper(c.eslogan)}</p></div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #2B2A4C; padding: 40px 44px; color: #F3E3B5")}><p style={{ ...css("margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 700"), fontSize: fitSize(nombreTarjeta(c), 32, 22, 42) }}>{nombreTarjeta(c)}</p><p style={css("margin: 10px 0 0; font-size: 10px; letter-spacing: 0.34em; color: #E9C97A")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #DCD8EE")}>{renglones(c, "negocio").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px")}><Svg w={32} h={32} viewBox="0 0 40 40" fill="none" stroke="#E9C97A" strokeWidth="2.4" strokeLinecap="round"><path d="M14 12a12 12 0 0 1 0 16" /><path d="M20 8a18 18 0 0 1 0 24" /><path d="M26 4a24 24 0 0 1 0 32" /><circle cx="9" cy="20" r="2.5" fill="#E9C97A" stroke="none" /></Svg></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, #3B3A63, #2B2A4C 70%); display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #F3E3B5")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; align-items: center; justify-content: center")}><span aria-hidden style={css("position: absolute; left: 110px; top: 60px; width: 5px; height: 50px; border-radius: 3px; background: rgba(255,255,255,.6); animation: tn31-steam 2.2s ease-out 0.0s infinite")} /><span aria-hidden style={css("position: absolute; left: 140px; top: 60px; width: 5px; height: 50px; border-radius: 3px; background: rgba(255,255,255,.6); animation: tn31-steam 2.2s ease-out 0.5s infinite")} /><span aria-hidden style={css("position: absolute; left: 170px; top: 60px; width: 5px; height: 50px; border-radius: 3px; background: rgba(255,255,255,.6); animation: tn31-steam 2.2s ease-out 1.0s infinite")} /><div aria-hidden style={css("position: absolute; top: 160px; width: 280px; height: 70px; border-radius: 50%; background: radial-gradient(ellipse, #1A1930, #0F0E1E); box-shadow: 0 10px 30px rgba(0,0,0,.5)")} /><div aria-hidden style={css("position: absolute; top: 152px; width: 200px; height: 50px; border-radius: 50%; background: radial-gradient(ellipse at 40% 40%, #F7E7B8, #E2C27A); box-shadow: inset 0 -4px 0 rgba(0,0,0,.08); animation: tn31-inflate 2.4s ease-in-out infinite")} /></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 700; letter-spacing: -0.02em"), fontSize: fitSize(c.nombreNegocio, 46, 14, 26) }}>{c.nombreNegocio}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #C9C4E0")}>Acerca la tarjeta y pide tus tortillas</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #F3E3B5; border-radius: 14px; background: #F3E3B5; color: #2B2A4C; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; left: 0; right: 0; top: 0; height: 50%; background: #2B2A4C; border-bottom: 3px solid #E9C97A; animation: tn31-pressT 1.3s cubic-bezier(.6,0,.3,1) both")} /><div aria-hidden style={css("position: absolute; left: 0; right: 0; bottom: 0; height: 50%; background: #2B2A4C; border-top: 3px solid #E9C97A; animation: tn31-pressB 1.3s cubic-bezier(.6,0,.3,1) both")} /></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#F3E3B5",
  ink: "#2B2A4C",
  photoBg: "linear-gradient(150deg, #E9C97A, #B9893A)",
  photoInk: "#2B2A4C",
  photoLabel: "Foto de tus tortillas",
  shade: "rgba(43,42,76,.88)",
  displayFont: "'Bricolage Grotesque', sans-serif",
  titleInk: "#F3E3B5",
  title: [42.0, 16, 30],
  titleStyle: "font-weight: 700; line-height: 1; letter-spacing: -0.02em",
  titleUpper: false,
  subtitleInk: "#E9C97A",
  muted: "#5C5A72",
  linkRadius: "50%",
  line: "#E0CC98",
  ctaBg: "#2B2A4C",
  ctaInk: "#F3E3B5",
  radius: 14,
  ctaIcon: "domicilio",
  price: "#2B2A4C",
  tagLine: "#E0CC98",
  tagRadius: 14,
};
