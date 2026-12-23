import { css, fitSize, Svg, upper } from "../../css";
import { Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { AccesosPropios, Guardar, paso, pagina, Pie, Presentacion } from "./comunes";
import { piezas } from "./piezas/corporativo-titanio";

const METAL = "linear-gradient(115deg, #8E959F 0%, #D9DEE4 18%, #A7AEB7 34%, #EEF1F4 50%, #9AA1AA 66%, #DCE0E5 82%, #8E959F 100%)";

function Page({ content: c, photos, sample, onSave, onReset, onHours }: PageProps) {
  return (
    <div style={pagina("padding: 70px 26px 22px; background: #0E1116")}>
      <div style={css("display: flex; align-items: center; gap: 12px; animation: tn-up .6s ease-out 1.3s both")}>
        <Svg w={30} h={30} viewBox="0 0 60 60" fill="none" stroke="#C9CED6" strokeWidth="2.2">
          <path d="M30 4 L56 52 H4z" />
          <path d="M30 20 L44 46 H16z" />
        </Svg>
        <p style={{ ...css("margin: 0; font-family: 'Syncopate', sans-serif; font-weight: 700; letter-spacing: 0.34em"), fontSize: fitSize(c.nombreNegocio, 13, 16, 32) }}>{upper(c.nombreNegocio)}</p>
      </div>
      <div aria-hidden style={css(`margin-top: 22px; height: 1px; flex-shrink: 0; background: ${METAL}; transform-origin: 0 50%; animation: tn18-line .9s ease-out 1.4s both`)} />
      <div style={css("margin-top: 24px; display: flex; gap: 18px; align-items: center; animation: tn-up .6s ease-out 1.5s both")}>
        <Photo
          src={photos.foto}
          label="Foto"
          fallback=""
          sample={sample}
          style="width: 88px; height: 108px; flex-shrink: 0; border-radius: 6px; background: #1C2129; border: 1px solid #3A414C; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #8C939D"
        />
        <div style={css("min-width: 0")}>
          <h1 style={{ ...css("margin: 0; font-weight: 600; line-height: 1.1; letter-spacing: -0.01em"), fontSize: fitSize(c.nombrePersona, 28, 14, 34) }}>{c.nombrePersona}</h1>
          <p style={css("margin: 8px 0 0; font-size: 11px; font-weight: 700; letter-spacing: 0.26em; color: #AEB4BD")}>{upper(c.descripcion || c.cargo)}</p>
        </div>
      </div>
      <AccesosPropios
        content={c}
        sample={sample}
        onHours={onHours}
        row="margin-top: 24px; animation: tn-up .6s ease-out 1.6s both"
        item="gap: 7px; width: 76px; color: #C9CED6; font-size: 12px"
        icon="width: 50px; height: 50px; border-radius: 50%; background: #171B22; border: 1px solid #3A414C"
        stroke="#E3E6EA"
      />
      <Guardar onSave={onSave} ink="#0E1116" size={20} width={1.7} style={`margin-top: 20px; height: 54px; border: none; border-radius: 999px; background: ${METAL}; color: #0E1116; font-size: 14px; font-weight: 700; letter-spacing: 0.06em; animation: tn-up .6s ease-out 1.7s both`}>
        Guardar contacto
      </Guardar>
      <h2 style={css("margin: 24px 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.26em; color: #8C939D; animation: tn-fade .5s ease-out 1.8s both")}>{upper(c.seccionTitulo)}</h2>
      {c.seccionItems.map((item, i) => (
        <div key={i} style={css(`display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 16px 0; border-bottom: 1px solid #262B33; font-size: 14px; animation: tn-up .5s ease-out ${paso(1.85, 0.1, i)} both`)}>
          <span>{item.nombre}</span>
          <span style={css("color: #8C939D; font-size: 13px; text-align: right")}>{item.detalle}</span>
        </div>
      ))}
      <Presentacion
        photos={photos}
        sample={sample}
        ink="#E3E6EA"
        size={18}
        texto="Descargar presentación corporativa"
        style="margin-top: 16px; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: #E3E6EA; animation: tn-fade .5s ease-out 2.15s both"
      />
      <Grow />
      <Pie onReset={onReset} line="#3A414C" muted="#AEB4BD" brand="#8C939D" radius={999} height={36} />
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
