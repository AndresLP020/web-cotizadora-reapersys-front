import { css, fitSize, upper } from "../../css";
import { safeUrl } from "../../links";
import { ActionLink, Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { Accesos, BotonPrincipal, Guardar, paso, pagina, Pie } from "./comunes";
import { piezas } from "./piezas/floreria";

const SERIF = "font-family: 'Cormorant Garamond', serif";

function Page({ content: c, photos, sample, onSave, onReset, onHours }: PageProps) {
  const href = safeUrl(c.galeriaUrl || c.sitioWeb);
  return (
    <div style={pagina("background: #F7F1EA")}>
      <div style={css("position: relative; height: 282px; overflow: hidden; flex-shrink: 0")}>
        <Photo
          src={photos.portada}
          label="Foto de un arreglo"
          fallback=""
          sample={sample}
          style="position: absolute; inset: 0; background: linear-gradient(160deg, #C9A99B, #8A6F63); color: #F7F1EA; display: flex; align-items: center; justify-content: center; font-size: 12px; animation: tn20-zoom 2.4s ease-out 1.2s both"
        />
        <div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(30,51,40,0) 40%, rgba(30,51,40,.85))")} />
        <div style={css("position: absolute; left: 24px; right: 24px; bottom: 20px; color: #F7F1EA; animation: tn-up .7s ease-out 1.4s both")}>
          <h1 style={{ ...css(`margin: 0; ${SERIF}; font-style: italic; font-weight: 500; line-height: .9`), fontSize: fitSize(c.nombreNegocio, 46, 16, 30) }}>{c.nombreNegocio}</h1>
          <p style={css("margin: 8px 0 0; font-size: 10px; letter-spacing: 0.4em")}>{upper(c.subtituloPortada || c.eslogan)}</p>
        </div>
      </div>
      <div style={css("padding: 18px 22px 0; display: flex; flex-direction: column; flex-grow: 1")}>
        {c.nombrePersona && (
          <p style={css("margin: 0; font-size: 13px; color: #6B5B4D; animation: tn-up .6s ease-out 1.5s both")}>
            <span style={css(`${SERIF}; font-size: 20px; font-weight: 600; color: #1E3328`)}>{c.nombrePersona}</span>
            {c.cargo && ` · ${c.cargo}`}
          </p>
        )}
        <Accesos content={c} sample={sample} onHours={onHours} ink="#1E3328" line="#CDBFAF" row="margin-top: 16px; animation: tn-up .6s ease-out 1.6s both" />
        <div style={css("margin-top: 16px; display: flex; gap: 10px; animation: tn-up .6s ease-out 1.7s both")}>
          <BotonPrincipal content={c} sample={sample} icon="domicilio" ink="#F7F1EA" width={1.6} style="flex-grow: 1; height: 50px; border-radius: 999px; background: #1E3328; color: #F7F1EA; font-size: 14px; font-weight: 500; letter-spacing: 0.06em" />
          <Guardar onSave={onSave} ink="#1E3328" style="width: 50px; height: 50px; border: 1px solid #CDBFAF; border-radius: 50%; background: transparent" />
        </div>
        <div style={css("margin-top: 20px; display: flex; align-items: baseline; justify-content: space-between; gap: 10px; animation: tn-fade .6s ease-out 1.8s both")}>
          <h2 style={css(`margin: 0; ${SERIF}; font-style: italic; font-size: 24px; font-weight: 500; color: #1E3328`)}>{c.seccionTitulo}</h2>
          <span style={css("font-size: 11px; letter-spacing: 0.2em; text-align: right; color: #6B5B4D")}>{upper(c.seccionAviso)}</span>
        </div>
        <div style={css("margin-top: 10px; display: flex; gap: 10px")}>
          {c.seccionItems.map((item, i) => (
            <ActionLink key={i} href={href} style={css(`flex: 1; min-width: 0; text-decoration: none; color: #1E3328; animation: tn-up .6s ease-out ${paso(1.9, 0.1, i)} both`)}>
              <Photo
                src={item.foto && photos[item.foto]}
                label={`Foto ${i + 1}`}
                fallback=""
                sample={sample}
                style="height: 104px; border-radius: 60px 60px 6px 6px; background: #E9DCD0; color: #7A6A5C; display: flex; align-items: center; justify-content: center; font-size: 12px"
              />
              <p style={css(`margin: 8px 0 0; ${SERIF}; font-size: 19px; font-weight: 600; line-height: 1`)}>{item.nombre}</p>
              <p style={css("margin: 3px 0 0; font-size: 12px; color: #7A6A5C")}>{item.detalle}</p>
            </ActionLink>
          ))}
        </div>
        <Grow />
        <Pie onReset={onReset} line="#CDBFAF" muted="#6B5B4D" brand="#7A6A5C" radius={999} style="padding-bottom: 20px" />
      </div>
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
