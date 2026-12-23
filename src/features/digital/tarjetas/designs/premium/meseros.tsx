import { css, fitSize, Svg, upper } from "../../css";
import { Icon } from "../../icons";
import { Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { Accesos, BotonPrincipal, Fijo, Guardar, paso, pagina, Pie } from "./comunes";
import { piezas } from "./piezas/servicio-de-meseros";

function Page({ content: c, photos, sample, onSave, onReset, onHours }: PageProps) {
  return (
    <div style={pagina("background: #0B0B0C; color: #F6F2EA; padding: 46px 24px 20px")}>
      <div style={css("display: flex; flex-direction: column; align-items: center; text-align: center; animation: tn-up .7s ease-out 1.2s both")}>
        <Svg w={46} h={28} viewBox="0 0 60 36">
          <path d="M3 5 L27 15 V21 L3 31 Q0 18 3 5z" fill="#D9C29A" />
          <path d="M57 5 L33 15 V21 L57 31 Q60 18 57 5z" fill="#D9C29A" />
          <rect x="25" y="12" width="10" height="12" rx="3" fill="#D9C29A" />
        </Svg>
        <h1 style={{ ...css("margin: 10px 0 0; font-family: 'Italiana', serif; font-weight: 400; letter-spacing: 0.26em; line-height: 1"), fontSize: fitSize(c.nombreNegocio, 40, 10, 18) }}>{upper(c.nombreNegocio)}</h1>
        <p style={css("margin: 8px 0 0; font-size: 10px; font-weight: 500; letter-spacing: 0.38em; color: #D9C29A")}>{upper(c.subtituloPortada || c.eslogan)}</p>
      </div>
      <div style={css("margin-top: 20px; display: flex; align-items: center; gap: 14px; padding: 12px; border: 1px solid #24221F; border-radius: 4px; animation: tn-up .6s ease-out 1.35s both")}>
        <Photo src={photos.foto} label="Foto" fallback="" sample={sample} style="width: 56px; height: 56px; flex-shrink: 0; border-radius: 50%; background: #1E1C19; color: #8A8377; display: flex; align-items: center; justify-content: center; font-size: 12px" />
        <div style={css("min-width: 0")}>
          <p style={css("margin: 0; font-family: 'Italiana', serif; font-size: 24px; line-height: 1")}>{c.nombrePersona}</p>
          <p style={css("margin: 4px 0 0; font-size: 12px; color: #A8A196")}>{c.cargo}</p>
        </div>
      </div>
      <Accesos content={c} sample={sample} onHours={onHours} ink="#F6F2EA" line="#3A3630" row="margin-top: 16px; animation: tn-up .6s ease-out 1.5s both" />
      <div style={css("margin-top: 14px; display: flex; gap: 10px; animation: tn-up .6s ease-out 1.6s both")}>
        <BotonPrincipal content={{ ...c, ctaTexto: upper(c.ctaTexto) }} sample={sample} icon="calendario" ink="#0B0B0C" style="flex-grow: 1; height: 50px; border-radius: 2px; background: #D9C29A; color: #0B0B0C; font-size: 13px; font-weight: 700; letter-spacing: 0.16em" />
        <Guardar onSave={onSave} ink="#F6F2EA" style="width: 50px; height: 50px; border: 1px solid #3A3630; border-radius: 2px; background: transparent" />
      </div>
      <h2 style={css("margin: 18px 0 2px; font-size: 10px; font-weight: 600; letter-spacing: 0.34em; color: #8A8377; animation: tn-fade .5s ease-out 1.8s both")}>{upper(c.seccionTitulo)}</h2>
      {c.seccionItems.map((item, i) => (
        <div key={i} style={css(`display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 11px 0; border-bottom: 1px solid #24221F; animation: tn-up .5s ease-out ${paso(1.95, 0.08, i)} both`)}>
          <span style={css("font-size: 14px")}>{item.nombre}</span>
          <span style={css("font-family: 'Italiana', serif; font-size: 20px; text-align: right; color: #D9C29A")}>{item.detalle}</span>
        </div>
      ))}
      {c.incluye.length > 0 && (
        <div style={css("margin-top: 14px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; animation: tn-fade .6s ease-out 2.3s both")}>
          {c.incluye.map((text, i) => (
            <span key={i} style={css("display: flex; align-items: center; gap: 8px; font-size: 13px; color: #CFC8BC")}>
              <Fijo>
                <Icon name="palomita" stroke="#D9C29A" size={16} width={2} />
              </Fijo>
              {text}
            </span>
          ))}
        </div>
      )}
      <Grow />
      <Pie onReset={onReset} line="#3A3630" muted="#A8A196" brand="#8A8377" radius={2} />
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
