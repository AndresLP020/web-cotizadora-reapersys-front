/* Archivo generado por scripts/tarjetas-nfc/generar-premium.py a partir de negocios/34-papeleria.html: no editar a mano. */
import { css, fitSize, upper } from "../../../css";
import { cargoTarjeta, nombreTarjeta, renglones } from "../comunes";
import type { PremiumPieces, PremiumTheme } from "../tipos";

export const piezas: PremiumPieces = {
  canvas: "#ECEBE6",
  labelInk: "#5B6283",
  materialInk: "#5B6283",
  font: "'Inter', sans-serif",
  pageBg: "#FBFAF6",
  pageInk: "#1B2A6B",
  toast: { bg: "#1B2A6B", ink: "#FBFAF6", check: "#FFD23F" },
  Front: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #FBFAF6")}><span aria-hidden style={css("position: absolute; left: 14px; top: 14px; width: 14px; height: 14px; border-left: 1px solid #1B2A6B; border-top: 1px solid #1B2A6B")} /><span aria-hidden style={css("position: absolute; right: 14px; top: 14px; width: 14px; height: 14px; border-right: 1px solid #1B2A6B; border-top: 1px solid #1B2A6B")} /><span aria-hidden style={css("position: absolute; left: 14px; bottom: 14px; width: 14px; height: 14px; border-left: 1px solid #1B2A6B; border-bottom: 1px solid #1B2A6B")} /><span aria-hidden style={css("position: absolute; right: 14px; bottom: 14px; width: 14px; height: 14px; border-right: 1px solid #1B2A6B; border-bottom: 1px solid #1B2A6B")} /><div style={css("position: absolute; left: 40px; top: 44px; display: flex")}><span style={css("width: 26px; height: 26px; border-radius: 50%; background: #2BB6E8; mix-blend-mode: multiply; margin-left: 0px")} /><span style={css("width: 26px; height: 26px; border-radius: 50%; background: #FF5E8A; mix-blend-mode: multiply; margin-left: -9px")} /><span style={css("width: 26px; height: 26px; border-radius: 50%; background: #FFD23F; mix-blend-mode: multiply; margin-left: -9px")} /></div><div style={css("position: absolute; left: 40px; bottom: 44px")}><p style={{ ...css("margin: 0; font-family: 'Libre Caslon Text', serif; font-style: italic; line-height: .9; color: #1B2A6B"), fontSize: fitSize(c.nombreNegocio, 64, 8, 14) }}>{c.nombreNegocio}</p><p style={css("margin: 12px 0 0; font-size: 10px; letter-spacing: 0.42em; color: #5B6283")}>{upper(c.eslogan)}</p></div><div aria-hidden style={css("position: absolute; right: 40px; top: 40px; bottom: 40px; width: 16px; display: flex; flex-direction: column")}>{([["#2BB6E8"], ["#FF5E8A"], ["#FFD23F"], ["#111"]] as [string][]).map(([a], i) => (<span key={i} style={css(`flex: 1; background: ${a}`)} />))}</div></div></>
  ),
  Back: ({ content: c }) => (
    <><div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #1B2A6B; padding: 40px 44px; color: #FBFAF6")}><p style={{ ...css("margin: 0; font-family: 'Libre Caslon Text', serif"), fontSize: fitSize(nombreTarjeta(c), 30, 23, 44) }}>{nombreTarjeta(c)}</p><p style={css("margin: 10px 0 0; font-size: 10px; letter-spacing: 0.34em; color: #FFD23F")}>{upper(cargoTarjeta(c))}</p><div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #D8DCF0")}>{renglones(c, "correo-direccion").map((line) => <span key={line} style={css("max-width: 300px")}>{line}</span>)}</div><div style={css("position: absolute; right: 40px; bottom: 40px; display: flex")}><span style={css("width: 22px; height: 22px; border-radius: 50%; background: #2BB6E8; mix-blend-mode: screen; margin-left: 0px")} /><span style={css("width: 22px; height: 22px; border-radius: 50%; background: #FF5E8A; mix-blend-mode: screen; margin-left: -8px")} /><span style={css("width: 22px; height: 22px; border-radius: 50%; background: #FFD23F; mix-blend-mode: screen; margin-left: -8px")} /></div></div></>
  ),
  Cover: ({ content: c, onOpen }) => (
    <><div style={css("position: absolute; inset: 0; background: #FBFAF6; display: flex; flex-direction: column; align-items: center; padding: 100px 26px 56px; box-sizing: border-box; text-align: center; color: #1B2A6B")}><div style={css("height: 300px; display: flex; align-items: center; justify-content: center")}><div style={css("position: relative; width: 300px; height: 300px; display: flex; flex-direction: column; align-items: center")}><div aria-hidden style={css("width: 260px; height: 70px; border-radius: 14px; background: #2B2E3A; box-shadow: inset 0 -8px 0 #1C1E27; position: relative; z-index: 1")}><div style={css("position: absolute; left: 30px; right: 30px; bottom: 14px; height: 6px; border-radius: 3px; background: #0E0F14")} /><span style={css("position: absolute; right: 22px; top: 16px; width: 8px; height: 8px; border-radius: 50%; background: #3BE08A; box-shadow: 0 0 6px #3BE08A")} /></div><div style={css("width: 190px; height: 220px; margin-top: -10px; overflow: hidden")}><div style={css("width: 190px; height: 210px; background: #FFF; box-shadow: 0 6px 14px rgba(0,0,0,.12); padding: 18px; box-sizing: border-box; animation: tn34-feed 2.8s ease-out infinite")}>{([["#2BB6E8", 8], ["#FF5E8A", 8], ["#FFD23F", 8], ["#111", 14]] as [string, number][]).map(([a, b], i) => (<div key={i} style={css(`height: 16px; background: ${a}; margin-bottom: ${b}px`)} />))}<p style={{ ...css("margin: 0; font-family: 'Libre Caslon Text', serif; font-style: italic; color: #1B2A6B"), fontSize: fitSize(c.nombreNegocio, 30, 20, 38) }}>{c.nombreNegocio}</p></div></div></div></div><div style={css("margin-top: 26px")}><p style={{ ...css("margin: 0; font-family: 'Libre Caslon Text', serif; font-style: italic; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 52, 11, 20) }}>{c.nombreNegocio}</p></div><p style={css("margin: 12px 0 0; font-size: 14px; font-weight: 300; color: #5B6283")}>Acerca la tarjeta y manda a imprimir</p><div style={css("flex-grow: 1")} /><button type="button" onClick={onOpen} style={css("height: 52px; padding: 0 30px; border: 1px solid #1B2A6B; border-radius: 6px; background: #1B2A6B; color: #FBFAF6; font-size: 12px; font-weight: 600; letter-spacing: 0.28em")}>SIMULAR TOQUE NFC</button></div></>
  ),
  Entrance: () => (
    <><div aria-hidden style={css("position: absolute; inset: 0; overflow: hidden")}><div style={css("position: absolute; inset: 0; background: #FFD23F; mix-blend-mode: multiply; animation: tn34-plY 1.3s cubic-bezier(.6,0,.3,1) both")} /><div style={css("position: absolute; inset: 0; background: #FF5E8A; mix-blend-mode: multiply; animation: tn34-plM 1.3s cubic-bezier(.6,0,.3,1) .05s both")} /><div style={css("position: absolute; inset: 0; background: #2BB6E8; mix-blend-mode: multiply; animation: tn34-plC 1.3s cubic-bezier(.6,0,.3,1) .1s both")} /></div></>
  ),
};

export const tema: PremiumTheme = {
  bg: "#FBFAF6",
  ink: "#1B2A6B",
  photoBg: "linear-gradient(150deg, #FFE38A, #FF5E8A 55%, #2BB6E8)",
  photoInk: "#1B2A6B",
  photoLabel: "Foto de tus trabajos impresos",
  shade: "rgba(27,42,107,.85)",
  displayFont: "'Libre Caslon Text', serif",
  titleInk: "#FBFAF6",
  title: [46.0, 13, 24],
  titleStyle: "font-style: italic; line-height: 1",
  titleUpper: false,
  subtitleInk: "#FFD23F",
  muted: "#5B6283",
  linkRadius: "50%",
  line: "#E4E2DA",
  ctaBg: "#1B2A6B",
  ctaInk: "#FBFAF6",
  radius: 6,
  ctaIcon: "documento",
  price: "#FF5E8A",
  tagLine: "#E4E2DA",
  tagRadius: 6,
};
