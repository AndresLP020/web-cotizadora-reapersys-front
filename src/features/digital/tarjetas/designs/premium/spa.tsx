import { css, fitSize, upper } from "../../css";
import { Icon } from "../../icons";
import { Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { Accesos, BotonPrincipal, Direccion, EnlaceExtra, Fijo, Guardar, lineaDireccion, paso, pagina, Pie } from "./comunes";
import { piezas } from "./piezas/spa-y-bienestar";

const SERIF = "font-family: 'Bellefair', serif";

function Page({ content: c, photos, status, sample, onSave, onReset, onHours }: PageProps) {
  return (
    <div style={pagina("background: #EDE6DC; color: #3B4032; animation: tn24-waterIn 1.3s cubic-bezier(.5,0,.3,1) .45s both")}>
      <div style={css("position: relative; height: 270px; flex-shrink: 0")}>
        <Photo src={photos.portada} label="Foto de cabina o alberca" fallback="" sample={sample} style="position: absolute; inset: 0; background: linear-gradient(160deg, #B9C2AE, #7C8870); color: #F5F0E8; display: flex; align-items: center; justify-content: center; font-size: 12px" />
        <div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(59,64,50,0) 40%, rgba(59,64,50,.8))")} />
        <div style={css("position: absolute; left: 24px; right: 24px; bottom: 18px; color: #EDE6DC; animation: tn-up .7s ease-out 1.5s both")}>
          <h1 style={{ ...css(`margin: 0; ${SERIF}; font-weight: 400; letter-spacing: 0.18em; line-height: 1`), fontSize: fitSize(c.nombreNegocio, 40, 11, 20) }}>{upper(c.nombreNegocio)}</h1>
          <p style={css("margin: 6px 0 0; font-size: 10px; letter-spacing: 0.44em")}>{upper(c.subtituloPortada || c.eslogan)}</p>
        </div>
      </div>
      <div style={css("padding: 16px 22px 0; display: flex; flex-direction: column; flex-grow: 1")}>
        <Accesos content={c} sample={sample} onHours={onHours} ink="#3B4032" line="#CFC5B5" row="animation: tn-up .6s ease-out 1.6s both" />
        <div style={css("margin-top: 14px; display: flex; gap: 10px; animation: tn-up .6s ease-out 1.7s both")}>
          <BotonPrincipal content={{ ...c, ctaTexto: upper(c.ctaTexto) }} sample={sample} icon="calendario" ink="#EDE6DC" width={1.5} style="flex-grow: 1; height: 50px; border-radius: 999px; background: #3B4032; color: #EDE6DC; font-size: 13px; font-weight: 500; letter-spacing: 0.16em" />
          <Guardar onSave={onSave} ink="#3B4032" style="width: 50px; height: 50px; border: 1px solid #CFC5B5; border-radius: 50%; background: transparent" />
        </div>
        <div style={css("margin-top: 18px; display: flex; align-items: baseline; justify-content: space-between; gap: 10px; animation: tn-fade .6s ease-out 1.8s both")}>
          <h2 style={css(`margin: 0; ${SERIF}; font-weight: 400; font-size: 24px`)}>{c.seccionTitulo}</h2>
          <EnlaceExtra content={c} sample={sample} style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: #6E5A2E">
            <Fijo>
              <Icon name="regalo" stroke="#6E5A2E" size={16} width={1.5} />
            </Fijo>
          </EnlaceExtra>
        </div>
        {c.seccionItems.map((item, i) => (
          <div key={i} style={css(`display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #DDD3C5; animation: tn-up .5s ease-out ${paso(1.9, 0.08, i)} both`)}>
            <div>
              <p style={css("margin: 0; font-size: 15px; color: #3B4032")}>{item.nombre}</p>
              {item.nota && <p style={css("margin: 2px 0 0; font-size: 12px; color: #7D7A6E")}>{item.nota}</p>}
            </div>
            <span style={css(`${SERIF}; font-size: 20px; text-align: right; color: #3B4032`)}>{item.detalle}</span>
          </div>
        ))}
        <Direccion texto={lineaDireccion(c, status)} ink="#6B675C" style="margin: 16px 0 0" />
        <Grow />
        <Pie onReset={onReset} line="#CFC5B5" muted="#6B675C" radius={999} style="padding-bottom: 20px" />
      </div>
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
