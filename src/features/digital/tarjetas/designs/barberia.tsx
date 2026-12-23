import { css, fitSize, Svg, upper } from "../css";
import { Icon, NfcMark } from "../icons";
import { ctaUrl, displayPhone, socialHandle } from "../links";
import { ActionLink, Footer, Grow, initialsOf, Photo, QuickLinks } from "../parts";
import { scheduleLines } from "../schedule";
import type { CardDesign } from "../types";

const BEBAS = "'Bebas Neue', sans-serif";
/** Franja de barbería. */
const STRIPES = "repeating-linear-gradient(135deg, #C8323A 0 18px, #F1E6D2 18px 36px, #1F4E8C 36px 54px, #F1E6D2 54px 72px)";

/** 02 · Barbería. */
const design: CardDesign = {
  canvas: "#DCD6CB",
  labelInk: "#5E5547",
  materialInk: "#5E5547",
  font: "'Inter', sans-serif",
  pageBg: "#111A2C",
  pageInk: "#F1E6D2",
  toast: { bg: "#F1E6D2", ink: "#111A2C", check: "#C8323A" },

  Front: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #111A2C; display: flex")}>
      <div style={css(`width: 70px; flex-shrink: 0; background: ${STRIPES}`)} />
      <div style={css("flex-grow: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 20px")}>
        <Svg w={40} h={40} viewBox="0 0 24 24" fill="none" stroke="#F1E6D2" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="7" r="3" />
          <circle cx="6" cy="17" r="3" />
          <path d="M8.5 8.5L20 18M8.5 15.5L20 6" />
        </Svg>
        <p style={{ ...css(`margin: 10px 0 0; font-family: ${BEBAS}; line-height: .9; letter-spacing: 0.04em; color: #F1E6D2`), fontSize: fitSize(c.nombreNegocio, 78, 10, 16) }}>{upper(c.nombreNegocio)}</p>
        <p style={css("margin: 6px 0 0; font-size: 11px; font-weight: 600; letter-spacing: 0.4em; color: #E0636A")}>{upper(c.eslogan)}</p>
      </div>
    </div>
  ),

  Back: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; overflow: hidden; box-sizing: border-box; background: #F1E6D2; padding: 34px 36px; color: #111A2C")}>
      <p style={{ ...css(`margin: 0; font-family: ${BEBAS}; line-height: .9`), fontSize: fitSize(c.nombrePersona, 46, 18, 22) }}>{upper(c.nombrePersona)}</p>
      <p style={css("margin: 6px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0.2em; color: #C8323A")}>{upper(c.cargo)}</p>
      <div style={css("margin-top: 24px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 500; max-width: 290px")}>
        {[displayPhone(c.telefono), c.direccionCorta || c.direccion, socialHandle(c.instagram)].filter(Boolean).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div style={css("position: absolute; right: 30px; bottom: 26px; display: flex; flex-direction: column; align-items: center; gap: 6px")}>
        <NfcMark color="#111A2C" />
        <span style={css("font-size: 9px; font-weight: 700; letter-spacing: 0.16em")}>{upper(c.textoChip)}</span>
      </div>
      <div style={css(`position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: ${STRIPES}`)} />
    </div>
  ),

  Cover: ({ onOpen }) => (
    <div style={css("position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 90px 30px 56px; box-sizing: border-box; text-align: center")}>
      <div aria-hidden style={css("width: 26px; height: 18px; border-radius: 13px 13px 0 0; background: #D9DDE5")} />
      <div
        aria-hidden
        style={css(
          "width: 64px; height: 230px; border-radius: 8px; border: 4px solid #D9DDE5; background: repeating-linear-gradient(160deg, #C8323A 0 17px, #F1E6D2 17px 34px, #2F6BC0 34px 51px, #F1E6D2 51px 68px); background-size: 100% 102px; box-shadow: inset 10px 0 14px rgba(0,0,0,.25), inset -10px 0 14px rgba(0,0,0,.25), 0 0 40px rgba(200,50,58,.3); animation: tn02-pole 1.2s linear infinite",
        )}
      />
      <div aria-hidden style={css("width: 26px; height: 18px; border-radius: 0 0 13px 13px; background: #D9DDE5")} />
      <p style={css(`margin: 44px 0 0; font-family: ${BEBAS}; font-size: 42px; line-height: 1; letter-spacing: 0.04em`)}>ACERCA LA TARJETA</p>
      <p style={css("margin: 8px 0 0; font-size: 14px; color: #A9B2C3")}>Toca tu celular con la tarjeta y agenda tu corte.</p>
      <Grow />
      <button
        type="button"
        onClick={onOpen}
        style={css("height: 54px; padding: 0 30px; border: none; border-radius: 12px; background: #C8323A; color: #FFF; font-size: 15px; font-weight: 700; letter-spacing: 0.08em")}
      >
        SIMULAR TOQUE NFC
      </button>
    </div>
  ),

  Page: ({ content: c, photos, sample, onSave, onReset, onHours }) => (
    <div style={css("position: relative; min-height: var(--alto); display: flex; flex-direction: column; padding: 0 0 22px; box-sizing: border-box")}>
      <div style={css(`height: 150px; flex-shrink: 0; background: ${STRIPES}; position: relative; animation: tn-fade .3s ease-out .9s both`)}>
        <div style={css("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(17,26,44,.2), #111A2C)")} />
        <p style={css(`position: absolute; left: 24px; top: 28px; margin: 0; font-family: ${BEBAS}; font-size: 30px; letter-spacing: 0.06em; color: #F1E6D2; text-shadow: 0 2px 8px rgba(0,0,0,.4)`)}>{upper(c.nombreNegocio)}</p>
      </div>
      <div style={css("padding: 0 24px; margin-top: -56px; position: relative; display: flex; align-items: flex-end; gap: 16px; animation: tn02-slideL .7s ease-out 1.1s both")}>
        <Photo
          src={photos.foto}
          label="Foto"
          fallback={initialsOf(c.nombrePersona)}
          sample={sample}
          style="width: 104px; height: 104px; flex-shrink: 0; border-radius: 22px; background: #2A3654; border: 4px solid #111A2C; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #A9B2C3"
        />
        <div style={css("padding-bottom: 6px; min-width: 0")}>
          <h1 style={{ ...css(`margin: 0; font-family: ${BEBAS}; font-weight: 400; line-height: .9`), fontSize: fitSize(c.nombrePersona, 40, 13, 26) }}>{upper(c.nombrePersona)}</h1>
          <p style={css("margin: 6px 0 0; font-size: 13px; font-weight: 600; color: #E0636A")}>{c.descripcion || c.cargo}</p>
        </div>
      </div>
      <div style={css("padding: 0 24px")}>
        <QuickLinks
          content={c}
          sample={sample}
          onHours={onHours}
          row="margin-top: 20px; display: flex; justify-content: space-between; animation: tn02-slideL .7s ease-out 1.25s both"
          item="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-align: center; text-decoration: none; color: #F1E6D2; font-size: 12px"
          icon="width: 50px; height: 50px; border-radius: 12px; background: #1B2740; display: flex; align-items: center; justify-content: center"
          stroke="#F1E6D2"
        />
        <div style={css("margin-top: 18px; display: flex; gap: 10px; animation: tn02-slideL .7s ease-out 1.4s both")}>
          <ActionLink
            href={ctaUrl(c)}
            style={css("flex-grow: 1; height: 52px; border-radius: 12px; background: #C8323A; color: #FFF; text-decoration: none; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px")}
          >
            <Icon name="calendario" stroke="#FFF" />
            {c.ctaTexto}
          </ActionLink>
          <button
            type="button"
            onClick={onSave}
            aria-label="Guardar contacto"
            style={css("width: 52px; height: 52px; flex-shrink: 0; border: 1px solid #33405A; border-radius: 12px; background: #1B2740; display: flex; align-items: center; justify-content: center")}
          >
            <Icon name="guardar" stroke="#F1E6D2" />
          </button>
        </div>
        {c.seccionItems.length > 0 && (
          <>
            <p style={css("margin: 22px 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.24em; color: #8B95A8; animation: tn-fade .6s ease-out 1.5s both")}>{upper(c.seccionTitulo)}</p>
            {c.seccionItems.map((item, i) => (
              <div
                key={i}
                style={css(
                  `display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 12px 0; border-bottom: 1px dashed #33405A; font-size: 15px; animation: tn02-slideL .6s ease-out ${(1.55 + i * 0.1).toFixed(2)}s both`,
                )}
              >
                <span>{item.nombre}</span>
                <span style={css(`font-family: ${BEBAS}; font-size: 22px; text-align: right; color: #E0636A`)}>{item.detalle}</span>
              </div>
            ))}
          </>
        )}
        <p style={css("margin: 16px 0 0; font-size: 13px; line-height: 1.5; color: #A9B2C3; animation: tn-fade .6s ease-out 2s both")}>
          {[...scheduleLines(c.horario), c.direccion].filter(Boolean).map((line, i) => (
            <span key={i} style={css("display: block")}>
              {line}
            </span>
          ))}
        </p>
      </div>
      <Grow />
      <Footer onReset={onReset} padding="padding: 0 24px; " line="#33405A" muted="#A9B2C3" brand="#8B95A8" />
    </div>
  ),

  Entrance: () => <div style={css(`position: absolute; top: -40px; bottom: -40px; left: -60px; width: 520px; background: ${STRIPES}; animation: tn02-sweep 1.1s cubic-bezier(.6,0,.3,1) both`)} />,
};

export default design;
