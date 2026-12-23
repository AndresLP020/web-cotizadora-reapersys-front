import type { ReactNode } from "react";
import { css, fitSize, Svg, upper } from "../css";
import { Icon, type IconName, NfcMark } from "../icons";
import { ctaUrl, displayPhone, socialHandle } from "../links";
import { ActionLink, dotted, Footer, Grow, QuickLinks } from "../parts";
import type { CardContent, CardDesign, PageProps } from "../types";

/** Valores de un tema de PyME, tomados de su archivo aprobado (pyme-themes.tsx). */
export interface PymeTheme {
  /** Fondo del lienzo del archivo. */
  canvas: string;
  bodyFont: string;
  displayFont: string;
  frontBg: string;
  frontName: string;
  frontTagline: string;
  backBg: string;
  backInk: string;
  backAccent: string;
  materialInk: string;
  pageBg: string;
  ink: string;
  coverBg: string;
  coverInk: string;
  coverMuted: string;
  coverTitle: string;
  ctaBg: string;
  ctaInk: string;
  ctaIcon: IconName;
  headerBg: string;
  headerInk: string;
  headerMuted: string;
  /** Fondo de los accesos rápidos, la cuadrícula y las etiquetas. */
  soft: string;
  iconInk: string;
  muted: string;
  line: string;
  /** Color de los precios. */
  accent: string;
  toastBg: string;
  toastInk: string;
  toastCheck: string;
  /** Segundo en que aparece el encabezado; el resto entra después, con los mismos intervalos. */
  delay: number;
  /** Entrada aplicada a la página completa (tortillería y ferretería). */
  pageAnimation: string | null;
  /** Ilustración (viewBox 100×100). */
  art: ReactNode;
  cover: ReactNode;
  entrance: ReactNode;
}

/** Los 10 diseños de PyMEs: misma estructura, cada uno con su tema. */
export function pymeDesign(t: PymeTheme): CardDesign {
  const at = (offset: number) => `${(t.delay + offset).toFixed(2)}s`;
  const face = "position: absolute; inset: 0; box-sizing: border-box; overflow: hidden;";
  const art = (size: number) => (
    <Svg w={size} h={size} viewBox="0 0 100 100">
      {t.art}
    </Svg>
  );

  return {
    canvas: t.canvas,
    labelInk: t.materialInk,
    materialInk: t.materialInk,
    font: t.bodyFont,
    pageBg: t.pageBg,
    pageInk: t.ink,
    toast: { bg: t.toastBg, ink: t.toastInk, check: t.toastCheck },

    Front: ({ content: c }) => (
      <div style={css(`${face} background: ${t.frontBg}; display: flex; align-items: center; gap: 24px; padding: 0 40px`)}>
        <div style={css("flex-shrink: 0")}>{art(130)}</div>
        {/* Sin min-width: 0: una palabra larga usa el margen de la tarjeta, como en el archivo, en vez de partirse. */}
        <div>
          <p style={{ ...css(`margin: 0; font-family: ${t.displayFont}; line-height: .98; color: ${t.frontName}`), fontSize: fitSize(c.nombreNegocio, 40, 11, 26) }}>{c.nombreNegocio}</p>
          <p style={css(`margin: 10px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0.22em; color: ${t.frontTagline}`)}>{upper(c.eslogan)}</p>
        </div>
      </div>
    ),

    Back: ({ content: c }) => (
      <div style={css(`${face} background: ${t.backBg}; padding: 34px 36px; color: ${t.backInk}`)}>
        <p style={{ ...css(`margin: 0; font-family: ${t.displayFont}; line-height: 1`), fontSize: fitSize(c.nombrePersona || c.nombreNegocio, 34, 18, 24) }}>{c.nombrePersona || c.nombreNegocio}</p>
        <p style={css(`margin: 8px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0.18em; color: ${t.backAccent}`)}>{upper(c.cargo)}</p>
        <div style={css("margin-top: 22px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; max-width: 290px")}>
          {[displayPhone(c.telefono), c.direccionCorta || c.direccion, c.leyendaReverso || socialHandle(c.instagram)].filter(Boolean).map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <div style={css("position: absolute; right: 30px; bottom: 26px; display: flex; flex-direction: column; align-items: center; gap: 6px")}>
          <NfcMark color={t.backAccent} />
          <span style={css(`font-size: 9px; font-weight: 700; letter-spacing: 0.16em; color: ${t.backAccent}`)}>{upper(c.textoChip)}</span>
        </div>
      </div>
    ),

    Cover: ({ onOpen }) => (
      <div
        style={css(
          `position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 110px 30px 56px; box-sizing: border-box; text-align: center; background: ${t.coverBg}`,
        )}
      >
        <div style={css("height: 280px; display: flex; align-items: center; justify-content: center")}>{t.cover}</div>
        <p style={css(`margin: 36px 0 0; font-family: ${t.displayFont}; font-size: 32px; line-height: 1.1; color: ${t.coverInk}`)}>{t.coverTitle}</p>
        <p style={css(`margin: 10px 0 0; font-size: 14px; color: ${t.coverMuted}`)}>Sin descargar apps: se abre al tocar tu celular.</p>
        <Grow />
        <button
          type="button"
          onClick={onOpen}
          style={css(`height: 54px; padding: 0 30px; border: none; border-radius: 14px; background: ${t.ctaBg}; color: ${t.ctaInk}; font-size: 15px; font-weight: 800`)}
        >
          Simular toque NFC
        </button>
      </div>
    ),

    Page: ({ content: c, status, sample, onSave, onReset, onHours }: PageProps) => {
      const cta = ctaUrl(c);
      return (
        <div
          style={css(
            `position: relative; min-height: var(--alto); display: flex; flex-direction: column; padding: 0 0 20px; box-sizing: border-box; background: ${t.pageBg}${t.pageAnimation ? `; animation: ${t.pageAnimation}` : ""}`,
          )}
        >
          <div style={css(`height: 186px; flex-shrink: 0; padding: 0 22px; background: ${t.headerBg}; display: flex; align-items: center; gap: 16px; animation: tn-fade .4s ease-out ${at(0)} both`)}>
            <div style={css(`flex-shrink: 0; animation: tn-up .6s cubic-bezier(.3,1.5,.5,1) ${at(0.1)} both`)}>{art(92)}</div>
            <div style={css(`min-width: 0; animation: tn-up .6s ease-out ${at(0.15)} both`)}>
              <h1 style={{ ...css(`margin: 0; font-family: ${t.displayFont}; font-weight: 400; line-height: 1; color: ${t.headerInk}`), fontSize: fitSize(c.nombreNegocio, 34, 12, 36) }}>{c.nombreNegocio}</h1>
              <p style={css(`margin: 8px 0 0; font-size: 13px; font-weight: 600; color: ${t.headerMuted}`)}>{dotted(c.nombrePersona, c.cargo)}</p>
            </div>
          </div>
          <div style={css("padding: 0 22px")}>
            {status.text && (
              <div
                data-status={status.open ? "open" : "closed"}
                style={css(
                  `margin: -19px auto 0; width: max-content; max-width: 100%; box-sizing: border-box; padding: 9px 16px; border-radius: 999px; background: #FFFFFF; color: #1F2937; box-shadow: 0 6px 16px rgba(0,0,0,.14); display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; position: relative; animation: tn-up .5s ease-out ${at(0.25)} both`,
                )}
              >
                <span style={css(`width: 9px; height: 9px; flex-shrink: 0; border-radius: 50%; background: ${status.open ? "#16A34A" : "#9CA3AF"}`)} />
                {status.text}
              </div>
            )}
            <QuickLinks
              content={c}
              sample={sample}
              onHours={onHours}
              row={`margin-top: 16px; display: flex; justify-content: ${c.accesos.length < 4 ? "space-evenly" : "space-between"}; animation: tn-up .5s ease-out ${at(0.3)} both`}
              item={`display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-align: center; text-decoration: none; color: ${t.ink}; font-size: 12px; font-weight: 700`}
              icon={`width: 50px; height: 50px; border-radius: 14px; background: ${t.soft}; display: flex; align-items: center; justify-content: center`}
              stroke={t.iconInk}
            />
            {c.ctaTexto && (cta || sample) && (
              <ActionLink
                href={cta}
                style={css(
                  `margin-top: 14px; height: 54px; border-radius: 14px; background: ${t.ctaBg}; color: ${t.ctaInk}; text-decoration: none; font-size: 15px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .5s ease-out ${at(0.38)} both`,
                )}
              >
                <Icon name={t.ctaIcon} stroke={t.ctaInk} />
                {c.ctaTexto}
              </ActionLink>
            )}
            {c.seccionItems.length > 0 && (
              <>
                <p style={css(`margin: 18px 0 6px; font-family: ${t.displayFont}; font-size: 20px; color: ${t.ink}; animation: tn-fade .5s ease-out ${at(0.45)} both`)}>{c.seccionTitulo}</p>
                <Section theme={t} content={c} at={at} />
              </>
            )}
            <button
              type="button"
              onClick={onSave}
              style={css(
                `margin-top: 14px; width: 100%; height: 48px; border: 1.5px solid ${t.ink}; border-radius: 14px; background: transparent; color: ${t.ink}; font-size: 14px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .5s ease-out ${at(0.9)} both`,
              )}
            >
              <Icon name="guardar" stroke={t.ink} />
              Guardar contacto
            </button>
            {c.direccion && (
              <p
                style={css(
                  `margin: 14px 0 0; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: ${t.muted}; animation: tn-fade .5s ease-out ${at(1)} both`,
                )}
              >
                <span style={css("display: flex; flex-shrink: 0")}>
                  <Icon name="ubicacion" stroke={t.muted} size={16} />
                </span>
                {c.direccion}
              </p>
            )}
          </div>
          <Grow />
          <Footer onReset={onReset} padding="padding: 0 22px; " line={t.line} muted={t.muted} />
        </div>
      );
    },

    Entrance: () => t.entrance,
  };
}

/** Contenido editable: precios, cuadrícula o etiquetas con nota. */
function Section({ theme: t, content: c, at }: { theme: PymeTheme; content: CardContent; at: (offset: number) => string }) {
  if (c.seccionTipo === "lista") {
    return c.seccionItems.map((item, i) => (
      <div
        key={i}
        style={css(
          `display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 11px 0; border-bottom: 1px dashed ${t.line}; font-size: 15px; animation: tn-up .5s ease-out ${at(0.5 + i * 0.08)} both`,
        )}
      >
        <span>{item.nombre}</span>
        <span style={css(`font-family: ${t.displayFont}; font-size: 20px; text-align: right; color: ${t.accent}`)}>{item.detalle}</span>
      </div>
    ));
  }
  if (c.seccionTipo === "cuadricula") {
    return (
      <div style={css("display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px")}>
        {c.seccionItems.map((item, i) => (
          <div key={i} style={css(`padding: 12px; border-radius: 14px; background: ${t.soft}; animation: tn-up .5s ease-out ${at(0.5 + i * 0.08)} both`)}>
            <p style={css("margin: 0; font-size: 14px; font-weight: 700")}>{item.nombre}</p>
            <p style={css(`margin: 4px 0 0; font-size: 12px; color: ${t.muted}`)}>{item.detalle}</p>
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      <div style={css("display: flex; flex-wrap: wrap; gap: 8px")}>
        {c.seccionItems.map((item, i) => (
          <span
            key={i}
            style={css(`padding: 9px 13px; border-radius: 999px; background: ${t.soft}; font-size: 13px; font-weight: 700; animation: tn-up .5s ease-out ${at(0.5 + i * 0.06)} both`)}
          >
            {item.nombre}
          </span>
        ))}
      </div>
      {c.seccionNota && (
        <p style={css(`margin: 14px 0 0; font-size: 14px; line-height: 1.5; color: ${t.muted}; animation: tn-fade .6s ease-out ${at(1)} both`)}>{c.seccionNota}</p>
      )}
    </>
  );
}
