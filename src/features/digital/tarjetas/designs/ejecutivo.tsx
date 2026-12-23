import { css, fitSize, rawCss, Svg, upper } from "../css";
import { Icon, NfcMark } from "../icons";
import { ctaUrl, displayPhone, displayUrl } from "../links";
import { ActionLink, Footer, Grow, initialsOf, QuickLinks } from "../parts";
import { scheduleLines } from "../schedule";
import type { CardDesign } from "../types";

const SERIF = "'Cormorant Garamond', serif";
const monogram = (c: { siglas: string; nombrePersona: string }) => c.siglas || initialsOf(c.nombrePersona);

/** 01 · Ejecutivo negro y oro. */
const design: CardDesign = {
  canvas: "#E9E6E0",
  labelInk: "#6B655A",
  materialInk: "#6B655A",
  font: "'Manrope', sans-serif",
  pageBg: "#0C0C0D",
  pageInk: "#EDE6D6",
  toast: { bg: "#1C1914", ink: "#EDE6D6", check: "#E3C77E", border: "1px solid #6E5B33" },

  Front: ({ content: c }) => (
    <div
      style={css(
        "position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: radial-gradient(ellipse at 30% 20%, #262626 0%, #0C0C0D 70%); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 0 34px",
      )}
    >
      <Svg w={92} h={92} viewBox="0 0 92 92">
        <circle cx="46" cy="46" r="43" fill="none" stroke="#C9A55A" strokeWidth="1.5" />
        <circle cx="46" cy="46" r="37" fill="none" stroke="#C9A55A" strokeWidth=".8" />
        <text x="46" y="56" textAnchor="middle" style={rawCss(`font-family: ${SERIF}`)} fontSize={monogram(c).length > 2 ? 26 : 32} fontWeight="600" fill="#D8B76A">
          {monogram(c)}
        </text>
      </Svg>
      <p style={css("margin: 0; font-size: 13px; font-weight: 600; letter-spacing: 0.42em; text-align: center; color: #D8B76A")}>{upper(c.nombreNegocio)}</p>
    </div>
  ),

  Back: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; overflow: hidden; box-sizing: border-box; padding: 34px 36px; background: #0C0C0D; color: #EDE6D6")}>
      <p style={{ ...css(`margin: 0; font-family: ${SERIF}; font-weight: 600; line-height: 1`), fontSize: fitSize(c.nombrePersona, 34, 18, 26) }}>{c.nombrePersona}</p>
      <p style={css("margin: 8px 0 0; font-size: 12px; letter-spacing: 0.16em; color: #C9A55A")}>{upper(c.cargo)}</p>
      <div style={css("margin-top: 26px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #BDB3A0; max-width: 290px")}>
        {[displayPhone(c.telefono), c.correo, displayUrl(c.sitioWeb)].filter(Boolean).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div style={css("position: absolute; right: 30px; bottom: 28px; display: flex; flex-direction: column; align-items: center; gap: 6px")}>
        <NfcMark color="#C9A55A" width={2} />
        <span style={css("font-size: 9px; letter-spacing: 0.2em; color: #C9A55A")}>{upper(c.textoChip)}</span>
      </div>
    </div>
  ),

  Cover: ({ content: c, onOpen }) => (
    <div
      style={css(
        "position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 110px 30px 56px; box-sizing: border-box; text-align: center; background: radial-gradient(ellipse at 50% 70%, #1F1B14 0%, #0C0C0D 70%)",
      )}
    >
      <div
        style={css(
          "width: 230px; height: 145px; border-radius: 12px; background: radial-gradient(ellipse at 30% 20%, #262626, #0C0C0D 70%); border: 1px solid #3A3226; box-shadow: 0 20px 40px rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; animation: tn01-hover 2.6s ease-in-out infinite",
        )}
      >
        <span style={css(`font-family: ${SERIF}; font-size: 34px; font-weight: 600; color: #D8B76A`)}>{monogram(c)}</span>
      </div>
      <div aria-hidden style={css("position: relative; width: 120px; height: 120px; margin-top: 70px")}>
        <span style={css("position: absolute; inset: 0; border-radius: 50%; border: 2px solid #C9A55A; animation: tn01-wave 2s ease-out infinite")} />
        <span style={css("position: absolute; inset: 0; border-radius: 50%; border: 2px solid #C9A55A; animation: tn01-wave 2s ease-out 1s infinite")} />
      </div>
      <p style={css("margin: 40px 0 0; font-size: 18px; font-weight: 600")}>Acerca la tarjeta a tu celular</p>
      <p style={css("margin: 8px 0 0; font-size: 14px; color: #A39883")}>Se abre sola, sin descargar ninguna app.</p>
      <Grow />
      <button
        type="button"
        onClick={onOpen}
        style={css("height: 54px; padding: 0 30px; border: 1px solid #C9A55A; border-radius: 999px; background: transparent; color: #D8B76A; font-size: 14px; font-weight: 600; letter-spacing: 0.12em")}
      >
        SIMULAR TOQUE NFC
      </button>
    </div>
  ),

  Page: ({ content: c, sample, onSave, onReset, onHours }) => (
    <div
      style={css(
        "position: relative; min-height: var(--alto); padding: 54px 28px 26px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center",
      )}
    >
      <Svg w={86} h={86} viewBox="0 0 86 86" style={css("flex-shrink: 0")}>
        <circle cx="43" cy="43" r="40" pathLength="1" fill="none" stroke="#C9A55A" strokeWidth="1.5" strokeDasharray="1" style={rawCss("animation: tn-draw 1.4s ease-out .9s both")} />
        <text x="43" y="53" textAnchor="middle" fontSize={monogram(c).length > 2 ? 24 : 30} fontWeight="600" fill="#D8B76A" style={rawCss(`font-family: ${SERIF}; animation: tn-fade .8s ease-out 1.6s both`)}>
          {monogram(c)}
        </text>
      </Svg>
      <h1
        style={{
          ...css(
            `margin: 16px 0 0; font-family: ${SERIF}; font-weight: 600; line-height: 1; background: linear-gradient(90deg, #EDE6D6 30%, #F6E2A8 50%, #EDE6D6 70%); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: tn-up .8s ease-out 1.5s both, tn01-shine 4s linear 2.4s infinite`,
          ),
          fontSize: fitSize(c.nombrePersona, 40, 18, 40),
        }}
      >
        {c.nombrePersona}
      </h1>
      <p style={css("margin: 10px 0 0; font-size: 14px; color: #BDB3A0; animation: tn-up .8s ease-out 1.65s both")}>{c.descripcion || c.cargo}</p>
      <p style={css("margin: 6px 0 0; font-size: 12px; font-weight: 600; letter-spacing: 0.34em; color: #C9A55A; animation: tn-up .8s ease-out 1.75s both")}>{upper(c.nombreNegocio)}</p>
      <QuickLinks
        content={c}
        sample={sample}
        onHours={onHours}
        row="margin-top: 26px; display: flex; gap: 6px; animation: tn-up .8s ease-out 1.9s both"
        item="display: flex; flex-direction: column; align-items: center; gap: 8px; width: 72px; padding: 0; border: none; background: none; color: #D9C9A0; font-size: 12px; text-decoration: none"
        icon="width: 52px; height: 52px; border-radius: 50%; border: 1px solid #6E5B33; display: flex; align-items: center; justify-content: center"
        stroke="#D8B76A"
        strokeWidth={1.6}
        cap={false}
      />
      <button
        type="button"
        onClick={onSave}
        style={css(
          "margin-top: 22px; width: 100%; height: 54px; flex-shrink: 0; border: none; border-radius: 14px; background: linear-gradient(90deg, #B8914A, #E3C77E, #B8914A); color: #14110B; font-size: 15px; font-weight: 700; letter-spacing: 0.04em; display: flex; align-items: center; justify-content: center; gap: 10px; animation: tn-up .8s ease-out 2.05s both",
        )}
      >
        <Icon name="guardar" stroke="#14110B" width={2} />
        Guardar contacto
      </button>
      {c.ctaTexto && (ctaUrl(c) || sample) && (
        <ActionLink
          href={ctaUrl(c)}
          style={css(
            "margin-top: 10px; width: 100%; height: 48px; box-sizing: border-box; border: 1px solid #6E5B33; border-radius: 14px; color: #D8B76A; text-decoration: none; font-size: 14px; font-weight: 600; display: flex; align-items: center; justify-content: center; animation: tn-up .8s ease-out 2.1s both",
          )}
        >
          {c.ctaTexto}
        </ActionLink>
      )}
      {c.seccionItems.length > 0 && (
        <div style={css("margin-top: 22px; width: 100%; text-align: left; animation: tn-up .8s ease-out 2.2s both")}>
          <p style={css("margin: 0 0 4px; font-size: 11px; font-weight: 700; letter-spacing: 0.24em; color: #8C806A")}>{upper(c.seccionTitulo)}</p>
          {c.seccionItems.map((item, i) => (
            <div key={i} style={css("display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid #2A2722; font-size: 15px; color: #EDE6D6")}>
              <span>{item.nombre}</span>
              <span style={css("color: #C9A55A")}>{item.detalle || "—"}</span>
            </div>
          ))}
        </div>
      )}
      <p style={css("margin: 18px 0 0; width: 100%; text-align: left; font-size: 13px; line-height: 1.55; color: #A39883; animation: tn-up .8s ease-out 2.35s both")}>
        {[c.direccion, ...scheduleLines(c.horario)].filter(Boolean).map((line, i) => (
          <span key={i} style={css("display: block")}>
            {line}
          </span>
        ))}
      </p>
      <Grow />
      <div style={css("width: 100%; animation: tn-fade 1s ease-out 2.5s both")}>
        <Footer onReset={onReset} padding="" line="#3A3226" muted="#A39883" brand="#6B6253" />
      </div>
    </div>
  ),

  Entrance: () => (
    <>
      <div style={css("position: absolute; left: 0; right: 0; top: 0; height: 50%; background: #000; border-bottom: 1px solid #C9A55A; animation: tn01-splitU 1.3s cubic-bezier(.7,0,.2,1) both")} />
      <div style={css("position: absolute; left: 0; right: 0; bottom: 0; height: 50%; background: #000; border-top: 1px solid #C9A55A; animation: tn01-splitD 1.3s cubic-bezier(.7,0,.2,1) both")} />
      <div
        style={css(
          "position: absolute; left: 0; right: 0; top: calc(50% - 1px); height: 2px; background: #E3C77E; box-shadow: 0 0 16px #E3C77E; animation: tn01-line .5s ease-out both, tn-fade .4s ease-out .9s reverse both",
        )}
      />
    </>
  ),
};

export default design;
