import { css, fitSize, upper } from "../css";
import { Icon, NfcMark } from "../icons";
import { ctaUrl, displayPhone, displayUrl, safeUrl } from "../links";
import { ActionLink, Footer, Grow, initialsOf, Photo, QuickLinks } from "../parts";
import type { CardDesign } from "../types";

/** Foil holográfico. */
const HOLO = "conic-gradient(from 200deg at 30% 40%, #7CF5FF, #B69CFF, #FF9AD5, #FFE28A, #8DFFB5, #7CF5FF)";
const TILES = ["#7CF5FF", "#FFB36B", "#B69CFF", "#FF9AD5", "#FFE28A", "#8DFFB5"];
const monogram = (c: { siglas: string; nombrePersona: string }) => c.siglas || initialsOf(c.nombrePersona);
const monogramSize = (text: string, size: number) => `calc(var(--u) * ${text.length > 2 ? Math.round((size * 2.2) / text.length) : size})`;

/** 05 · Creativo holográfico. */
const design: CardDesign = {
  canvas: "#14141C",
  labelInk: "#9A9AB0",
  materialInk: "#9A9AB0",
  font: "'Space Grotesk', sans-serif",
  pageBg: "#0B0B12",
  pageInk: "#F2F2F7",
  toast: { bg: "#F2F2F7", ink: "#0B0B12", check: "#5B3BFF" },

  Front: ({ content: c }) => (
    <div style={css(`position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: ${HOLO}; padding: 30px 34px; color: #0B0B12`)}>
      <div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(120deg, rgba(255,255,255,.5), transparent 40%, rgba(255,255,255,.35) 70%, transparent)")} />
      <p style={{ ...css("position: relative; margin: 0; font-weight: 700; line-height: .8; letter-spacing: -0.06em"), fontSize: monogramSize(monogram(c), 150) }}>{monogram(c)}</p>
      <p style={css("position: absolute; left: 34px; bottom: 28px; margin: 0; font-size: 15px; font-weight: 600; max-width: 330px")}>{c.eslogan}</p>
      <div style={css("position: absolute; right: 30px; bottom: 24px")}>
        <NfcMark color="#0B0B12" size={38} />
      </div>
    </div>
  ),

  Back: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; overflow: hidden; box-sizing: border-box; background: #0B0B12; padding: 34px 36px; color: #F2F2F7; border: 1px solid #2A2A3A")}>
      <p style={{ ...css("margin: 0; font-weight: 700; letter-spacing: -0.02em; line-height: 1"), fontSize: fitSize(c.nombrePersona, 34, 18, 24) }}>{c.nombrePersona}</p>
      <p style={css("margin: 8px 0 0; font-size: 13px; color: #B69CFF")}>{c.cargo}</p>
      <div style={css("margin-top: 24px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #9A9AB0; max-width: 290px")}>
        {[c.correo, displayUrl(c.sitioWeb), displayPhone(c.telefono)].filter(Boolean).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div aria-hidden style={css(`position: absolute; right: 30px; bottom: 28px; width: 64px; height: 64px; border-radius: 14px; background: ${HOLO}`)} />
    </div>
  ),

  Cover: ({ content: c, onOpen }) => (
    <div style={css("position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 130px 30px 56px; box-sizing: border-box; text-align: center")}>
      <div aria-hidden style={css("position: absolute; left: -60px; top: 80px; width: 260px; height: 260px; border-radius: 50%; background: #5B3BFF; filter: blur(80px); opacity: .5; animation: tn05-blob 6s ease-in-out infinite")} />
      <div
        style={css(
          `position: relative; width: 250px; height: 158px; border-radius: 14px; overflow: hidden; background: ${HOLO}; animation: tn05-tilt 4s ease-in-out infinite; box-shadow: 0 30px 60px rgba(91,59,255,.35)`,
        )}
      >
        <p style={{ ...css("margin: 0; padding: 18px 20px; font-weight: 700; line-height: .8; letter-spacing: -0.06em; color: #0B0B12"), fontSize: monogramSize(monogram(c), 80) }}>{monogram(c)}</p>
        <div aria-hidden style={css("position: absolute; top: -40px; bottom: -40px; width: 60px; background: rgba(255,255,255,.55); filter: blur(6px); animation: tn05-sheen 2.6s ease-in-out infinite")} />
      </div>
      <p style={css("position: relative; margin: 70px 0 0; font-size: 30px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1")}>
        Acerca la tarjeta.
        <br />
        Lo demás pasa solo.
      </p>
      <Grow />
      <button type="button" onClick={onOpen} style={css("position: relative; height: 54px; padding: 0 30px; border: none; border-radius: 16px; background: #F2F2F7; color: #0B0B12; font-size: 15px; font-weight: 700")}>
        Simular toque NFC
      </button>
    </div>
  ),

  Page: ({ content: c, photos, sample, onSave, onReset, onHours }) => {
    const site = safeUrl(c.sitioWeb);
    return (
      <div style={css("position: relative; min-height: var(--alto); display: flex; flex-direction: column; padding: 48px 22px 22px; box-sizing: border-box")}>
        <div aria-hidden style={css("position: absolute; right: -80px; top: -60px; width: 300px; height: 300px; border-radius: 50%; background: #5B3BFF; filter: blur(90px); opacity: .45; animation: tn05-blob 7s ease-in-out infinite")} />
        <div style={css("position: relative; display: flex; align-items: center; gap: 16px")}>
          <div style={css("position: relative; width: 96px; height: 96px; flex-shrink: 0; animation: tn05-pop .7s cubic-bezier(.3,1.6,.5,1) 1.2s both")}>
            <div aria-hidden style={css(`position: absolute; inset: 0; border-radius: 50%; background: ${HOLO}; animation: tn05-spin 5s linear infinite`)} />
            <Photo
              src={photos.foto}
              label="Foto"
              fallback={initialsOf(c.nombrePersona)}
              sample={sample}
              style="position: absolute; inset: 4px; border-radius: 50%; background: #1E1E2A; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #9A9AB0"
            />
          </div>
          <div style={css("min-width: 0; animation: tn-up .6s ease-out 1.35s both")}>
            <h1 style={{ ...css("margin: 0; font-weight: 700; letter-spacing: -0.03em; line-height: 1"), fontSize: fitSize(c.nombrePersona, 32, 13, 30) }}>{c.nombrePersona}</h1>
            <p style={css("margin: 6px 0 0; font-size: 14px; color: #B69CFF")}>{c.descripcion || c.cargo}</p>
          </div>
        </div>
        {c.etiquetas.length > 0 && (
          <div style={css("position: relative; margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px; animation: tn-up .6s ease-out 1.45s both")}>
            {c.etiquetas.map((tag, i) => (
              <span key={i} style={css("padding: 6px 12px; border-radius: 999px; border: 1px solid #33334A; font-size: 12px")}>
                {tag}
              </span>
            ))}
          </div>
        )}
        <QuickLinks
          content={c}
          sample={sample}
          onHours={onHours}
          row="position: relative; margin-top: 18px; display: flex; justify-content: space-between; animation: tn-up .6s ease-out 1.55s both"
          item="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-align: center; text-decoration: none; color: #D6D6E4; font-size: 12px"
          icon="width: 50px; height: 50px; border-radius: 16px; background: #15151F; border: 1px solid #262636; display: flex; align-items: center; justify-content: center"
          stroke="#F2F2F7"
        />
        {c.seccionItems.length > 0 && (
          <>
            <p style={css("position: relative; margin: 22px 0 10px; font-size: 12px; font-weight: 600; letter-spacing: 0.2em; color: #9A9AB0")}>{upper(c.seccionTitulo)}</p>
            <div style={css("position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px")}>
              {c.seccionItems.map((item, i) => (
                <ActionLink
                  key={i}
                  href={site}
                  style={css(
                    `min-height: 96px; padding: 12px; box-sizing: border-box; border-radius: 16px; background: #15151F; border: 1px solid #262636; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between; animation: tn05-pop .6s cubic-bezier(.3,1.6,.5,1) ${(1.8 + i * 0.1).toFixed(2)}s both`,
                  )}
                >
                  <span style={css(`width: 26px; height: 26px; flex-shrink: 0; border-radius: 8px; background: ${TILES[i % TILES.length]}`)} />
                  <span>
                    <span style={css("display: block; font-size: 14px; font-weight: 600; color: #F2F2F7")}>{item.nombre}</span>
                    <span style={css("font-size: 12px; color: #9A9AB0")}>{item.detalle}</span>
                  </span>
                </ActionLink>
              ))}
            </div>
          </>
        )}
        <div style={css("position: relative; margin-top: 18px; display: flex; gap: 10px; animation: tn-up .6s ease-out 2.2s both")}>
          <ActionLink
            href={ctaUrl(c)}
            style={css(
              `flex-grow: 1; height: 52px; border-radius: 16px; background: ${HOLO}; color: #0B0B12; text-decoration: none; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px`,
            )}
          >
            <Icon name="calendario" stroke="#0B0B12" />
            {c.ctaTexto}
          </ActionLink>
          <button
            type="button"
            onClick={onSave}
            aria-label="Guardar contacto"
            style={css("width: 52px; height: 52px; flex-shrink: 0; border: 1px solid #33334A; border-radius: 16px; background: #15151F; display: flex; align-items: center; justify-content: center")}
          >
            <Icon name="guardar" stroke="#F2F2F7" />
          </button>
        </div>
        <Grow />
        <Footer onReset={onReset} padding="" line="#33334A" muted="#9A9AB0" />
      </div>
    );
  },

  // 13 filas de 6 mosaicos que desaparecen en diagonal (y las que hagan falta en pantallas más altas).
  Entrance: () => (
    <div style={css("position: absolute; inset: 0; display: flex; flex-wrap: wrap; align-content: flex-start")}>
      {Array.from({ length: 16 * 6 }, (_, i) => (
        <span key={i} style={css(`width: 65px; height: 65px; background: #0B0B12; animation: tn05-tile .5s ease-in ${(0.1 + (Math.floor(i / 6) + (i % 6)) * 0.05).toFixed(2)}s both`)} />
      ))}
    </div>
  ),
};

export default design;
