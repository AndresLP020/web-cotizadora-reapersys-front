import { css, fitSize, Svg, upper } from "../css";
import { Icon, NfcMark } from "../icons";
import { ctaUrl, displayPhone, safeUrl, socialHandle } from "../links";
import { ActionLink, dotted, Footer, Grow, initialsOf, Photo, QuickLinks } from "../parts";
import type { CardDesign, PhotoSlot } from "../types";

const SERIF = "'Bodoni Moda', serif";
const LOOKS: { slot: PhotoSlot; label: string; bg: string; delay: string }[] = [
  { slot: "look1", label: "Look 1", bg: "#EBC6BA", delay: "1.70s" },
  { slot: "look2", label: "Look 2", bg: "#E3B6A8", delay: "1.82s" },
  { slot: "look3", label: "Look 3", bg: "#D9A595", delay: "1.94s" },
];

function Spark({ size, style }: { size: number; style: string }) {
  return (
    <Svg w={size} h={size} viewBox="0 0 20 20" style={css(style)}>
      <path d="M10 0l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="#B58A5A" />
    </Svg>
  );
}

/** 04 · Boutique. */
const design: CardDesign = {
  canvas: "#F7EFEA",
  labelInk: "#7A5A63",
  materialInk: "#7A5A63",
  font: "'Jost', sans-serif",
  pageBg: "#F3DCD4",
  pageInk: "#3E1F2B",
  toast: { bg: "#3E1F2B", ink: "#F3DCD4", check: "#D9B48A" },

  Front: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #F3DCD4; display: flex; align-items: center; justify-content: center")}>
      {/* Sin mezclar border y border-bottom: al copiar la tarjeta para imprimirla, el navegador pierde esa combinación. */}
      <div style={css("position: absolute; left: 155px; top: 34px; width: 150px; height: 256px; border-radius: 75px 75px 0 0; border-style: solid; border-color: #B58A5A; border-width: 1.5px 1.5px 0")} />
      <div style={css("position: relative; text-align: center; padding: 0 30px")}>
        <p style={{ ...css(`margin: 0; font-family: ${SERIF}; font-style: italic; font-weight: 500; line-height: 1; color: #3E1F2B`), fontSize: fitSize(c.nombreNegocio, 76, 9, 14) }}>{c.nombreNegocio}</p>
        <p style={css("margin: 8px 0 0; font-size: 12px; font-weight: 600; letter-spacing: 0.5em; color: #7A5530")}>{upper(c.eslogan)}</p>
      </div>
    </div>
  ),

  Back: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; overflow: hidden; box-sizing: border-box; background: #3E1F2B; padding: 34px 36px; color: #F3DCD4")}>
      <p style={{ ...css(`margin: 0; font-family: ${SERIF}; font-weight: 500; line-height: 1`), fontSize: fitSize(c.nombrePersona, 34, 18, 24) }}>{c.nombrePersona}</p>
      <p style={css("margin: 8px 0 0; font-size: 12px; font-weight: 600; letter-spacing: 0.2em; color: #D9B48A")}>{upper(c.cargo)}</p>
      <div style={css("margin-top: 24px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #E6CFC8; max-width: 290px")}>
        {[displayPhone(c.telefono), c.correo, socialHandle(c.instagram)].filter(Boolean).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div style={css("position: absolute; right: 30px; bottom: 26px; display: flex; flex-direction: column; align-items: center; gap: 6px")}>
        <NfcMark color="#D9B48A" />
        <span style={css("font-size: 9px; font-weight: 600; letter-spacing: 0.18em; color: #D9B48A")}>{upper(c.textoChip)}</span>
      </div>
    </div>
  ),

  Cover: ({ content: c, onOpen }) => (
    <div
      style={css(
        "position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 100px 30px 56px; box-sizing: border-box; text-align: center; background: linear-gradient(180deg, #F8E9E3, #F3DCD4)",
      )}
    >
      <div style={css("position: relative; animation: tn04-float 3s ease-in-out infinite")}>
        <div
          aria-hidden
          style={css("width: 170px; height: 240px; border-radius: 85px 85px 0 0; border: 1.5px solid #B58A5A; border-bottom: none; display: flex; align-items: center; justify-content: center")}
        />
        <p style={{ ...css(`position: absolute; left: 0; right: 0; top: 110px; margin: 0; font-family: ${SERIF}; font-style: italic; font-weight: 500; color: #3E1F2B`), fontSize: fitSize(c.nombreNegocio, 52, 6, 9) }}>{c.nombreNegocio}</p>
        <Spark size={18} style="position: absolute; left: -24px; top: 40px; animation: tn04-spark 2s ease-in-out infinite" />
        <Spark size={14} style="position: absolute; right: -20px; top: 120px; animation: tn04-spark 2s ease-in-out .8s infinite" />
      </div>
      <p style={css(`margin: 44px 0 0; font-family: ${SERIF}; font-size: 30px; font-weight: 500; line-height: 1.15`)}>Acerca la tarjeta y conoce la colección</p>
      <Grow />
      <button
        type="button"
        onClick={onOpen}
        style={css("height: 54px; padding: 0 32px; border: none; border-radius: 999px; background: #3E1F2B; color: #F3DCD4; font-size: 14px; font-weight: 600; letter-spacing: 0.14em")}
      >
        SIMULAR TOQUE NFC
      </button>
    </div>
  ),

  Page: ({ content: c, photos, sample, onSave, onReset, onHours }) => {
    const looks = LOOKS.filter(({ slot }) => sample || photos[slot]);
    const all = safeUrl(c.galeriaUrl || c.sitioWeb);
    return (
      <div
        style={css(
          "position: relative; min-height: var(--alto); display: flex; flex-direction: column; padding: 44px 24px 22px; box-sizing: border-box; background: #FBF3EF; animation: tn04-archIn 1.3s cubic-bezier(.6,0,.2,1) both",
        )}
      >
        <div style={css("display: flex; align-items: center; gap: 16px; animation: tn-up .7s ease-out 1.1s both")}>
          <Photo
            src={photos.foto}
            label="Foto"
            fallback={initialsOf(c.nombrePersona)}
            sample={sample}
            style="width: 92px; height: 120px; flex-shrink: 0; border-radius: 46px 46px 10px 10px; background: #EBC6BA; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #3E1F2B"
          />
          <div style={css("min-width: 0")}>
            <p style={css("margin: 0; font-size: 11px; font-weight: 600; letter-spacing: 0.4em; color: #7A5530")}>{upper(`${c.eslogan} ${c.nombreNegocio}`.trim())}</p>
            <h1 style={{ ...css(`margin: 6px 0 0; font-family: ${SERIF}; font-weight: 500; line-height: 1.05`), fontSize: fitSize(c.nombrePersona, 32, 13, 30) }}>{c.nombrePersona}</h1>
            <p style={css("margin: 6px 0 0; font-size: 13px; color: #7A5A63")}>{c.descripcion || c.cargo}</p>
          </div>
        </div>
        <QuickLinks
          content={c}
          sample={sample}
          onHours={onHours}
          row="margin-top: 22px; display: flex; justify-content: space-between; animation: tn-up .7s ease-out 1.25s both"
          item="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-align: center; text-decoration: none; color: #3E1F2B; font-size: 12px; font-weight: 500"
          icon="width: 50px; height: 50px; border-radius: 25px 25px 8px 8px; border: 1px solid #D8B4A8; display: flex; align-items: center; justify-content: center"
          stroke="#3E1F2B"
        />
        {c.ctaTexto && (ctaUrl(c) || sample) && (
          <ActionLink
            href={ctaUrl(c)}
            style={css(
              "margin-top: 18px; height: 52px; flex-shrink: 0; border-radius: 999px; background: #3E1F2B; color: #F3DCD4; text-decoration: none; font-size: 14px; font-weight: 600; letter-spacing: 0.06em; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .7s ease-out 1.4s both",
            )}
          >
            <Icon name="calendario" stroke="#F3DCD4" />
            {c.ctaTexto}
          </ActionLink>
        )}
        {looks.length > 0 && (
          <>
            <div style={css("margin-top: 22px; display: flex; justify-content: space-between; align-items: baseline")}>
              <p style={css(`margin: 0; font-family: ${SERIF}; font-style: italic; font-weight: 500; font-size: 22px`)}>{c.galeriaTitulo}</p>
              {(all || sample) && (
                <ActionLink href={all} style={css("font-size: 12px; font-weight: 600; color: #7A5530")}>
                  Ver todo
                </ActionLink>
              )}
            </div>
            <div style={css("margin-top: 12px; display: flex; gap: 10px")}>
              {looks.map(({ slot, label, bg, delay }) => (
                <Photo
                  key={slot}
                  src={photos[slot]}
                  label={label}
                  fallback=""
                  sample={sample}
                  style={`flex: 1; height: 150px; border-radius: 60px 60px 10px 10px; background: ${bg}; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #3E1F2B; animation: tn-up .7s ease-out ${delay} both`}
                />
              ))}
            </div>
          </>
        )}
        <button
          type="button"
          onClick={onSave}
          style={css(
            "margin-top: 20px; height: 50px; flex-shrink: 0; border: 1px solid #D8B4A8; border-radius: 999px; background: #FFF; color: #3E1F2B; font-size: 14px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .7s ease-out 2.1s both",
          )}
        >
          <Icon name="guardar" stroke="#3E1F2B" />
          Guardar contacto
        </button>
        <p style={css("margin: 14px 0 0; text-align: center; font-size: 13px; color: #7A5A63; animation: tn-fade .7s ease-out 2.2s both")}>{dotted(c.notaDireccion, c.direccion)}</p>
        <Grow />
        <Footer onReset={onReset} padding="" line="#E2C6BD" muted="#7A5A63" brand="#8E6F78" />
      </div>
    );
  },

  // La entrada es el propio arco que se abre sobre la página (tn04-archIn).
  Entrance: () => null,
};

export default design;
