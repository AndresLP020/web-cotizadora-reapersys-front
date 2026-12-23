import type { ReactNode } from "react";
import { css, fitSize, rawCss, Svg, upper } from "../css";
import { Icon, NfcMark } from "../icons";
import { ctaUrl, displayPhone } from "../links";
import { ActionLink, dotted, Footer, Grow, QuickLinks } from "../parts";
import { scheduleLines } from "../schedule";
import type { CardDesign } from "../types";

const SERIF = "'Fraunces', serif";

/** Taza de la marca; en la portada el vapor sube. */
function Cup({ size, children }: { size: number; children?: ReactNode }) {
  return (
    <Svg w={size} h={size} viewBox="0 0 80 80" fill="none" stroke="#F6EDE1" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 34h44v10a22 22 0 0 1-44 0z" />
      <path d="M58 38h4a7 7 0 0 1 0 14h-6" />
      <path d="M10 72h56" />
      {children ?? <path d="M28 26c-3-4 3-6 0-12M38 26c-3-4 3-6 0-12M48 26c-3-4 3-6 0-12" />}
    </Svg>
  );
}

/** Dibujo de cada favorito: taza, pan y vaso, en el orden del diseño. */
const FAVORITES = ["M8 10h16v6a8 8 0 0 1-16 0z", "M6 20a10 8 0 0 1 20 0z M10 16h12", "M10 6h12l-2 20h-8z M10 12h12"];

/** 03 · Cafetería. */
const design: CardDesign = {
  canvas: "#EDE3D6",
  labelInk: "#6E5A48",
  materialInk: "#6E5A48",
  font: "'DM Sans', sans-serif",
  pageBg: "#F6EDE1",
  pageInk: "#3B2417",
  toast: { bg: "#3B2417", ink: "#F6EDE1", check: "#7FD4A0" },

  Front: ({ content: c }) => (
    <div
      style={css(
        "position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #B5523B; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; padding: 0 30px",
      )}
    >
      <div aria-hidden style={css("position: absolute; left: -60px; bottom: -80px; width: 260px; height: 260px; border-radius: 50%; background: #A3462F")} />
      <div style={css("position: relative")}>
        <Cup size={86} />
      </div>
      <p style={{ ...css(`position: relative; margin: 0; font-family: ${SERIF}; font-weight: 600; line-height: 1; color: #F6EDE1`), fontSize: fitSize(c.nombreNegocio, 52, 13, 26) }}>{c.nombreNegocio}</p>
      <p style={css("position: relative; margin: 0; font-size: 11px; font-weight: 600; letter-spacing: 0.36em; color: #F3C9A8")}>{upper(c.eslogan)}</p>
    </div>
  ),

  Back: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; overflow: hidden; box-sizing: border-box; background: #F6EDE1; padding: 34px 36px; color: #3B2417")}>
      <p style={{ ...css(`margin: 0; font-family: ${SERIF}; font-weight: 600; line-height: 1`), fontSize: fitSize(c.nombrePersona, 36, 18, 24) }}>{c.nombrePersona}</p>
      <p style={css("margin: 8px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0.18em; color: #B5523B")}>{upper(c.cargo)}</p>
      <div style={css("margin-top: 24px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; max-width: 290px")}>
        {[displayPhone(c.telefono), c.correo, c.direccionCorta || c.direccion].filter(Boolean).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div style={css("position: absolute; right: 30px; bottom: 26px; display: flex; flex-direction: column; align-items: center; gap: 6px")}>
        <NfcMark color="#B5523B" />
        <span style={css("font-size: 9px; font-weight: 700; letter-spacing: 0.16em; color: #B5523B")}>{upper(c.textoChip)}</span>
      </div>
    </div>
  ),

  Cover: ({ onOpen }) => (
    <div
      style={css(
        "position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 120px 30px 56px; box-sizing: border-box; text-align: center; background: radial-gradient(ellipse at 50% 35%, #FBF4EA 0%, #EEDCCB 80%)",
      )}
    >
      <div style={css("position: relative; width: 170px; height: 170px; border-radius: 50%; background: #B5523B; display: flex; align-items: center; justify-content: center")}>
        <Cup size={110}>
          <path d="M28 26c-3-4 3-6 0-12" style={rawCss("animation: tn03-steam 2s ease-out infinite")} />
          <path d="M38 26c-3-4 3-6 0-12" style={rawCss("animation: tn03-steam 2s ease-out .6s infinite")} />
          <path d="M48 26c-3-4 3-6 0-12" style={rawCss("animation: tn03-steam 2s ease-out 1.2s infinite")} />
        </Cup>
      </div>
      <p style={css(`margin: 50px 0 0; font-family: ${SERIF}; font-size: 34px; font-weight: 600; line-height: 1.1`)}>Acerca la tarjeta y sírvete el menú</p>
      <p style={css("margin: 10px 0 0; font-size: 14px; color: #7A6250")}>Sin apps: se abre al tocar tu celular.</p>
      <Grow />
      <button type="button" onClick={onOpen} style={css("height: 54px; padding: 0 30px; border: none; border-radius: 999px; background: #3B2417; color: #F6EDE1; font-size: 15px; font-weight: 700")}>
        Simular toque NFC
      </button>
    </div>
  ),

  Page: ({ content: c, status, sample, onSave, onReset, onHours }) => {
    const count = c.seccionItems.length;
    return (
      <div style={css("position: relative; min-height: var(--alto); display: flex; flex-direction: column; padding: 0 0 22px; box-sizing: border-box")}>
        <div
          style={css(
            "height: 210px; flex-shrink: 0; background: #B5523B; border-radius: 0 0 40px 40px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #F6EDE1; text-align: center",
          )}
        >
          <Cup size={58} />
          <h1 style={{ ...css(`margin: 8px 0 0; font-family: ${SERIF}; font-weight: 600; line-height: 1; animation: tn-up .7s ease-out 1.3s both`), fontSize: fitSize(c.nombreNegocio, 36, 18, 40) }}>{c.nombreNegocio}</h1>
          <p style={css("margin: 6px 0 0; font-size: 13px; color: #F3C9A8; animation: tn-up .7s ease-out 1.4s both")}>{dotted(c.nombrePersona, c.cargo)}</p>
        </div>
        <div style={css("padding: 0 22px")}>
          {status.text && (
            <div
              data-status={status.open ? "open" : "closed"}
              style={css(
                "margin: -20px auto 0; width: max-content; max-width: 100%; box-sizing: border-box; padding: 9px 16px; border-radius: 999px; background: #FFF; box-shadow: 0 6px 16px rgba(59,36,23,.15); display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; position: relative; animation: tn-up .6s ease-out 1.5s both",
              )}
            >
              <span
                style={css(
                  `width: 9px; height: 9px; flex-shrink: 0; border-radius: 50%; background: ${status.open ? "#22A05A; animation: tn03-blink 1.6s ease-in-out infinite" : "#9CA3AF"}`,
                )}
              />
              {status.text}
            </div>
          )}
          {c.ctaTexto && (ctaUrl(c) || sample) && (
            <ActionLink
              href={ctaUrl(c)}
              style={css(
                "margin-top: 18px; height: 54px; border-radius: 16px; background: #3B2417; color: #F6EDE1; text-decoration: none; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .6s ease-out 1.6s both",
              )}
            >
              <Icon name="menu" stroke="#F6EDE1" />
              {c.ctaTexto}
            </ActionLink>
          )}
          <QuickLinks
            content={c}
            sample={sample}
            onHours={onHours}
            row="margin-top: 16px; display: flex; justify-content: space-between; animation: tn-up .6s ease-out 1.65s both"
            item="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-align: center; text-decoration: none; color: #3B2417; font-size: 12px; font-weight: 500"
            icon="width: 50px; height: 50px; border-radius: 50%; background: #EEDCCB; display: flex; align-items: center; justify-content: center"
            stroke="#3B2417"
          />
          {count > 0 && (
            <>
              <p style={css(`margin: 22px 0 10px; font-family: ${SERIF}; font-size: 20px; font-weight: 600`)}>{c.seccionTitulo}</p>
              <div style={css(`display: grid; grid-template-columns: repeat(${count === 2 || count === 4 ? 2 : 3}, minmax(0, 1fr)); gap: 10px`)}>
                {c.seccionItems.map((item, i) => (
                  <div
                    key={i}
                    style={css(`padding: 14px 10px; border-radius: 16px; background: #FFF; text-align: center; animation: tn03-flip .7s cubic-bezier(.3,1.4,.5,1) ${(1.7 + i * 0.12).toFixed(2)}s both`)}
                  >
                    <Svg w={34} h={34} viewBox="0 0 32 32" fill="none" stroke="#B5523B" strokeWidth="1.8" strokeLinejoin="round">
                      <path d={FAVORITES[i % FAVORITES.length]} />
                    </Svg>
                    <p style={css("margin: 8px 0 0; font-size: 13px; font-weight: 600; line-height: 1.2; color: #3B2417")}>{item.nombre}</p>
                    <p style={css(`margin: 4px 0 0; font-family: ${SERIF}; font-size: 16px; font-weight: 500; color: #B5523B`)}>{item.detalle}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={onSave}
            style={css(
              "margin-top: 18px; width: 100%; height: 50px; border: 1.5px solid #3B2417; border-radius: 16px; background: transparent; color: #3B2417; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .6s ease-out 2.1s both",
            )}
          >
            <Icon name="guardar" stroke="#3B2417" />
            Guardar contacto
          </button>
          <p style={css("margin: 16px 0 0; text-align: center; font-size: 13px; line-height: 1.5; color: #7A6250; animation: tn-fade .6s ease-out 2.2s both")}>
            {[c.direccion, ...scheduleLines(c.horario)].filter(Boolean).map((line, i) => (
              <span key={i} style={css("display: block")}>
                {line}
              </span>
            ))}
          </p>
        </div>
        <Grow />
        <Footer onReset={onReset} padding="padding: 0 22px; " line="#D9C4AE" muted="#7A6250" brand="#8A7360" />
      </div>
    );
  },

  Entrance: () => (
    <div style={css("position: absolute; left: -10px; right: -10px; top: -40px; height: calc(var(--alto) + 96px); animation: tn03-pour 1.4s cubic-bezier(.6,0,.3,1) both")}>
      <Svg w={410} h={40} viewBox="0 0 410 40" preserveAspectRatio="none" style={css("display: block")}>
        <path d="M0 40 C60 0 120 0 205 20 C290 40 350 40 410 10 V40z" fill="#3B2417" />
      </Svg>
      <div style={css("height: calc(100% - 40px); background: #3B2417")} />
    </div>
  ),
};

export default design;
