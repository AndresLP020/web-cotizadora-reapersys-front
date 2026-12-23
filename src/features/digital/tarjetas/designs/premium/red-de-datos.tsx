import { css, fitSize, upper } from "../../css";
import { Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { AccesosPropios, BotonPrincipal, Direccion, Guardar, lineaDireccion, paso, pagina, Pie } from "./comunes";
import { piezas } from "./piezas/corporativo-red-de-datos";

function Page({ content: c, photos, sample, onSave, onReset, onHours }: PageProps) {
  return (
    <div style={pagina("padding: 76px 24px 22px; overflow: clip")}>
      <div aria-hidden style={css("position: absolute; right: -120px; top: -80px; width: 380px; height: 380px; border-radius: 50%; background: radial-gradient(circle, rgba(16,185,129,.22), transparent 65%); animation: tn19-mesh 9s ease-in-out infinite")} />
      <div style={css("position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; animation: tn-up .7s ease-out 1.2s both")}>
        <div style={css("position: relative; width: 112px; height: 112px")}>
          <div aria-hidden style={css("position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(#10B981, transparent 30%, #67E8F9 55%, transparent 80%, #10B981); animation: tn19-ring 4s linear infinite")} />
          <Photo src={photos.foto} label="Foto" fallback="" sample={sample} style="position: absolute; inset: 4px; border-radius: 50%; background: #0B1F1A; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #7FAF9F" />
        </div>
        <h1 style={{ ...css("margin: 16px 0 0; font-family: 'Unbounded', sans-serif; font-weight: 500"), fontSize: fitSize(c.nombrePersona, 24, 14, 26) }}>{c.nombrePersona}</h1>
        <p style={css("margin: 6px 0 0; font-size: 13px; font-weight: 500; color: #10B981")}>{c.descripcion || c.cargo}</p>
      </div>
      <AccesosPropios
        content={c}
        sample={sample}
        onHours={onHours}
        row="position: relative; margin-top: 22px; animation: tn-up .6s ease-out 1.35s both"
        item="gap: 7px; width: 76px; color: #CCEFE6; font-size: 12px"
        icon="width: 50px; height: 50px; border-radius: 16px; background: rgba(16,185,129,.08); border: 1px solid rgba(16,185,129,.3)"
        stroke="#E6F7F1"
      />
      <div style={css("position: relative; margin-top: 18px; display: flex; gap: 10px; animation: tn-up .6s ease-out 1.45s both")}>
        <BotonPrincipal content={c} sample={sample} icon="calendario" ink="#030807" size={20} width={1.7} style="flex-grow: 1; height: 52px; border-radius: 14px; background: linear-gradient(90deg, #10B981, #67E8F9); color: #030807; font-size: 15px; font-weight: 600" />
        <Guardar onSave={onSave} ink="#E6F7F1" size={20} width={1.7} style="width: 52px; height: 52px; border: 1px solid rgba(16,185,129,.4); border-radius: 14px; background: transparent" />
      </div>
      <h2 style={css("position: relative; margin: 22px 0 10px; font-size: 11px; font-weight: 600; letter-spacing: 0.24em; color: #7FAF9F")}>{upper(c.seccionTitulo)}</h2>
      <div style={css("position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px")}>
        {c.seccionItems.map((item, i) => (
          <div
            key={i}
            style={css(`display: flex; flex-direction: column; gap: 4px; padding: 12px; border-radius: 14px; background: rgba(16,185,129,.06); border: 1px solid rgba(16,185,129,.2); animation: tn-up .5s ease-out ${paso(1.6, 0.1, i)} both`)}
          >
            <span style={css("font-size: 14px; font-weight: 600")}>{item.nombre}</span>
            <span style={css("font-size: 12px; color: #7FAF9F")}>{item.detalle}</span>
          </div>
        ))}
      </div>
      <Direccion texto={lineaDireccion(c)} icon="edificio" ink="#7FAF9F" width={1.7} style="position: relative; margin: 16px 0 0; animation: tn-fade .5s ease-out 2s both" />
      <Grow />
      <Pie onReset={onReset} line="#1B3A33" muted="#7FAF9F" radius={999} height={36} />
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
