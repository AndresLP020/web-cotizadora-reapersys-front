import { css, fitSize } from "../../css";
import { dotted, Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { Accesos, BotonPrincipal, Direccion, Guardar, lineaDireccion, paso, pagina, Pie, UltimaCursiva } from "./comunes";
import { piezas } from "./piezas/decoracion-de-eventos";

const SERIF = "font-family: 'Fraunces', serif";

function Page({ content: c, photos, sample, onSave, onReset, onHours }: PageProps) {
  return (
    <div style={pagina("background: #FFF8F2")}>
      <div style={css("position: relative; height: 250px; flex-shrink: 0")}>
        <Photo src={photos.portada} label="Foto de un montaje" fallback="" sample={sample} style="position: absolute; inset: 0; background: linear-gradient(150deg, #EAD3D9, #CDB6C9); color: #2B1B3D; display: flex; align-items: center; justify-content: center; font-size: 12px" />
        <div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(43,27,61,0) 45%, rgba(43,27,61,.78))")} />
        <div style={css("position: absolute; left: 24px; right: 24px; bottom: 18px; color: #FFF8F2; animation: tn-up .7s ease-out 1.5s both")}>
          <h1 style={{ ...css(`margin: 0; ${SERIF}; font-weight: 500; line-height: 1`), fontSize: fitSize(c.nombreNegocio, 36, 17, 32) }}>
            <UltimaCursiva texto={c.nombreNegocio} />
          </h1>
          <p style={css("margin: 6px 0 0; font-size: 12px; font-weight: 300")}>{dotted(c.nombrePersona, c.cargo)}</p>
        </div>
      </div>
      <div style={css("padding: 16px 22px 0; display: flex; flex-direction: column; flex-grow: 1")}>
        <Accesos content={c} sample={sample} onHours={onHours} ink="#2B1B3D" line="#E2D2DA" row="animation: tn-up .6s ease-out 1.6s both" />
        <div style={css("margin-top: 14px; display: flex; gap: 10px; animation: tn-up .6s ease-out 1.7s both")}>
          <BotonPrincipal content={c} sample={sample} icon="calendario" ink="#FFF8F2" width={1.6} style="flex-grow: 1; height: 50px; border-radius: 999px; background: #2B1B3D; color: #FFF8F2; font-size: 14px; font-weight: 500" />
          <Guardar onSave={onSave} ink="#2B1B3D" style="width: 50px; height: 50px; border: 1px solid #E2D2DA; border-radius: 50%; background: transparent" />
        </div>
        <div style={css("margin-top: 18px; display: flex; align-items: baseline; justify-content: space-between; gap: 10px; animation: tn-fade .6s ease-out 1.8s both")}>
          <h2 style={css(`margin: 0; ${SERIF}; font-size: 22px; font-weight: 500; color: #2B1B3D`)}>{c.seccionTitulo}</h2>
          {c.seccionAviso && <span style={css("padding: 5px 10px; border-radius: 999px; background: #F6E8D2; font-size: 11px; font-weight: 600; color: #7A5A20")}>{c.seccionAviso}</span>}
        </div>
        <div style={css("margin-top: 4px")}>
          {c.seccionItems.map((item, i) => (
            <div key={i} style={css(`display: flex; align-items: baseline; gap: 14px; padding: 11px 0; border-bottom: 1px solid #EADCD3; animation: tn-up .5s ease-out ${paso(1.9, 0.08, i)} both`)}>
              <span style={css(`${SERIF}; font-weight: 500; font-size: 14px; color: #C9A45C`)}>{String(i + 1).padStart(2, "0")}</span>
              <span style={css("font-size: 15px; color: #2B1B3D")}>{item.nombre}</span>
              {item.detalle && <span style={css("margin-left: auto; font-size: 13px; text-align: right; color: #7B6870")}>{item.detalle}</span>}
            </div>
          ))}
        </div>
        <Direccion texto={lineaDireccion(c)} ink="#7B6870" style="margin: 16px 0 0; animation: tn-fade .6s ease-out 2.3s both" />
        <Grow />
        <Pie onReset={onReset} line="#E2D2DA" muted="#7B6870" radius={999} style="padding-bottom: 20px" />
      </div>
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
