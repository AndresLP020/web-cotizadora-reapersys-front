import { css, fitSize, upper } from "../../css";
import { Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { Accesos, BotonPrincipal, Direccion, Guardar, lineaDireccion, lineaPortada, paso, pagina, Pie, Retrato } from "./comunes";
import type { PremiumPieces, PremiumTheme, ThemeIcon } from "./tipos";

/**
 * Página de los negocios Premium (diseños 26 a 35): foto grande con la marca encima, persona, accesos, botón principal,
 * lista de precios o etiquetas y dirección. Cada giro pone su tema; para agregar uno basta con su archivo de piezas.
 */
/** Tipografía de títulos y precios. Bricolage se aprobó sin peso regular: el archivo de referencia lo pinta en 500. */
const displayFont = (t: PremiumTheme) => `font-family: ${t.displayFont}; font-weight: ${t.displayFont.includes("Bricolage") ? 500 : 400}`;

export function PaginaPremiumNegocio({ tema: t, horarioEnDireccion, content: c, photos, status, sample, onSave, onReset, onHours }: PageProps & { tema: PremiumTheme; horarioEnDireccion: boolean }) {
  const [size, word, total] = t.title as [number, number, number];
  const hours = horarioEnDireccion ? status : undefined;
  const subtitle = horarioEnDireccion ? c.subtituloPortada || c.eslogan : lineaPortada(c, status);
  return (
    <div style={pagina(`background: ${t.bg}; color: ${t.ink}`)}>
      <div style={css("position: relative; height: 258px; flex-shrink: 0; overflow: hidden")}>
        <Photo
          src={photos.portada}
          label={t.photoLabel}
          fallback=""
          sample={sample}
          style={`position: absolute; inset: 0; background: ${t.photoBg}; color: ${t.photoInk}; animation: tn-zoomin 2.2s ease-out 1.1s both; display: flex; align-items: center; justify-content: center; font-size: 12px`}
        />
        <div aria-hidden style={css(`position: absolute; inset: 0; background: linear-gradient(180deg, transparent 38%, ${t.shade})`)} />
        <div style={css("position: absolute; left: 22px; right: 22px; bottom: 18px; animation: tn-up .7s ease-out 1.35s both")}>
          <h1 style={{ ...css(`margin: 0; ${displayFont(t)}; ${t.titleStyle}; color: ${t.titleInk}`), fontSize: fitSize(c.nombreNegocio, size, word, total) }}>
            {t.titleUpper ? upper(c.nombreNegocio) : c.nombreNegocio}
          </h1>
          <p data-status={status.open ? "open" : "closed"} style={css(`margin: 6px 0 0; font-size: 10px; letter-spacing: 0.4em; color: ${t.subtitleInk}`)}>
            {upper(subtitle)}
          </p>
        </div>
      </div>
      <div style={css("padding: 14px 22px 0; display: flex; flex-direction: column; flex-grow: 1")}>
        {c.nombrePersona && (
          <div style={css("display: flex; align-items: center; gap: 10px; animation: tn-up .6s ease-out 1.45s both")}>
            <Retrato src={photos.foto} size={36} line={t.line} />
            <p style={css(`margin: 0; font-size: 13px; color: ${t.muted}`)}>
              <span style={css(`${displayFont(t)}; font-size: 18px; color: ${t.ink}`)}>{c.nombrePersona}</span>
              {c.cargo && ` · ${c.cargo}`}
            </p>
          </div>
        )}
        <Accesos content={c} sample={sample} onHours={onHours} ink={t.ink} line={t.line} radius={t.linkRadius} row="margin-top: 14px; animation: tn-up .6s ease-out 1.55s both" />
        <div style={css("margin-top: 14px; display: flex; gap: 10px; animation: tn-up .6s ease-out 1.65s both")}>
          <BotonPrincipal
            content={{ ...c, ctaTexto: upper(c.ctaTexto) }}
            sample={sample}
            icon={t.ctaIcon as ThemeIcon}
            ink={t.ctaInk}
            width={1.7}
            style={`flex-grow: 1; height: 50px; border-radius: ${t.radius}px; background: ${t.ctaBg}; color: ${t.ctaInk}; font-size: 13px; font-weight: 700; letter-spacing: 0.14em`}
          />
          <Guardar onSave={onSave} ink={t.ink} style={`width: 50px; height: 50px; border: 1px solid ${t.line}; border-radius: ${t.radius}px; background: transparent`} />
        </div>
        {c.seccionItems.length > 0 && (
          <>
            <div style={css("margin-top: 16px; display: flex; align-items: baseline; justify-content: space-between; animation: tn-fade .6s ease-out 1.75s both")}>
              <h2 style={css(`margin: 0; ${displayFont(t)}; font-size: 22px`)}>{c.seccionTitulo}</h2>
              <span style={css(`font-size: 10px; font-weight: 600; letter-spacing: 0.24em; text-align: right; color: ${t.muted}`)}>{upper(c.seccionAviso)}</span>
            </div>
            <Seccion tema={t} content={c} />
          </>
        )}
        <Direccion texto={lineaDireccion(c, hours)} ink={t.muted} style="margin: 14px 0 0; animation: tn-fade .6s ease-out 2.3s both" />
        <Grow />
        <Pie onReset={onReset} line={t.line} muted={t.muted} radius={t.radius} style="padding-bottom: 20px" />
      </div>
    </div>
  );
}

function Seccion({ tema: t, content: c }: { tema: PremiumTheme; content: PageProps["content"] }) {
  if (c.seccionTipo === "etiquetas") {
    return (
      <div style={css("margin-top: 4px; display: flex; flex-wrap: wrap; gap: 8px")}>
        {c.seccionItems.map((item, i) => (
          <span key={i} style={css(`padding: 8px 13px; border: 1px solid ${t.tagLine}; border-radius: ${t.tagRadius}px; font-size: 13px; animation: tn-up .5s ease-out ${paso(1.85, 0.05, i)} both`)}>
            {item.nombre}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div style={css("margin-top: 4px")}>
      {c.seccionItems.map((item, i) => (
        <div key={i} style={css(`display: flex; align-items: baseline; gap: 8px; padding: 10px 0; border-bottom: 1px solid ${t.line}; animation: tn-up .5s ease-out ${paso(1.85, 0.08, i)} both`)}>
          <span style={css("font-size: 15px")}>{item.nombre}</span>
          <span aria-hidden style={css(`flex-grow: 1; border-bottom: 1px dotted ${t.line}; transform: translateY(-4px)`)} />
          <span style={css(`${displayFont(t)}; font-size: 19px; text-align: right; color: ${t.price}`)}>{item.detalle}</span>
        </div>
      ))}
    </div>
  );
}

/** Diseño completo de un giro a partir de sus piezas y su tema. */
export const negocioPremium = ({ piezas, tema }: { piezas: PremiumPieces; tema: PremiumTheme }, horarioEnDireccion: boolean): CardDesign => ({
  ...piezas,
  Page: function Page(props) {
    return <PaginaPremiumNegocio {...props} tema={tema} horarioEnDireccion={horarioEnDireccion} />;
  },
});
