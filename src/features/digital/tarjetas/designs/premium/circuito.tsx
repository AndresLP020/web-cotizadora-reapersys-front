import { css, fitSize, Svg, upper } from "../../css";
import { Icon, type IconName } from "../../icons";
import { Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { AccesosPropios, BotonPrincipal, Direccion, Guardar, lineaDireccion, paso, pagina, Pie, Presentacion } from "./comunes";
import { piezas } from "./piezas/corporativo-circuito";

const ICONS: IconName[] = ["sitio", "escudo", "red"];

/** Ancho aproximado de un texto de 13 px, para que la máquina de escribir termine justo al final. */
function anchoTexto(text: string): number {
  let units = 0;
  for (const letter of text) units += /[ .,;:·'|ijltfrIí]/.test(letter) ? 0.55 : /[mwMW@]/.test(letter) ? 1.55 : /[A-ZÁÉÍÓÚÑ&]/.test(letter) ? 1.3 : 1.05;
  return Math.ceil(units * 7.35);
}

function Page({ content: c, photos, sample, onSave, onReset, onHours }: PageProps) {
  const cargo = c.descripcion || c.cargo;
  const width = cargo === "Director de Tecnología · CTO" ? 186 : anchoTexto(cargo);
  return (
    <div
      style={pagina(
        "background-image: linear-gradient(rgba(46,107,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(46,107,255,.08) 1px, transparent 1px); background-size: 26px 26px; padding: 64px 24px 22px; animation: tn17-reveal 1.2s cubic-bezier(.6,0,.3,1) both",
      )}
    >
      <div style={css("display: flex; align-items: center; gap: 12px")}>
        <Svg w={34} h={34} viewBox="0 0 48 48" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round">
          <path d="M24 4 L42 14 V34 L24 44 L6 34 V14z" />
          <path d="M16 30 V18 L32 30 V18" />
        </Svg>
        <p style={{ ...css("margin: 0; font-family: 'Sora', sans-serif; font-weight: 600; letter-spacing: 0.24em; color: #FFFFFF"), fontSize: fitSize(c.nombreNegocio, 15, 12, 20) }}>{upper(c.nombreNegocio)}</p>
        {c.seccionAviso && (
          <span style={css("margin-left: auto; padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(34,211,238,.4); display: flex; align-items: center; gap: 6px; flex-shrink: 0; font-size: 11px; color: #22D3EE")}>
            <Icon name="escudo" stroke="#22D3EE" size={14} width={2} />
            {c.seccionAviso}
          </span>
        )}
      </div>
      <div style={css("margin-top: 26px; display: flex; align-items: center; gap: 16px; animation: tn-up .6s ease-out 1.2s both")}>
        <div style={css("position: relative; width: 84px; height: 84px; flex-shrink: 0")}>
          <div aria-hidden style={css("position: absolute; inset: -3px; border-radius: 22px; background: linear-gradient(135deg, #2E6BFF, #22D3EE); animation: tn17-glow 2.4s ease-in-out infinite")} />
          <Photo
            src={photos.foto}
            label="Foto"
            fallback=""
            sample={sample}
            style="position: absolute; inset: 0; border-radius: 20px; background: #0F1E4A; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #8B97C9"
          />
        </div>
        <div style={css("min-width: 0")}>
          <h1 style={{ ...css("margin: 0; font-family: 'Sora', sans-serif; font-weight: 600; line-height: 1.1; color: #FFFFFF"), fontSize: fitSize(c.nombrePersona, 26, 14, 30) }}>{c.nombrePersona}</h1>
          {cargo &&
            // Un cargo más largo que el renglón se escribe completo, sin máquina de escribir.
            (width > 240 ? (
              <p style={css("margin: 6px 0 0; font-size: 13px; color: #22D3EE")}>{cargo}</p>
            ) : (
              <p
                style={css(`margin: 6px 0 0; overflow: hidden; white-space: nowrap; border-right: 2px solid #22D3EE; width: ${width}px; font-size: 13px; color: #22D3EE; animation: tn17-typing 1.2s steps(26) 1.5s both`)}
              >
                {cargo}
              </p>
            ))}
        </div>
      </div>
      <AccesosPropios
        content={c}
        sample={sample}
        onHours={onHours}
        row="margin-top: 22px; animation: tn-up .6s ease-out 1.4s both"
        item="gap: 7px; width: 76px; color: #C7D2FE; font-size: 12px"
        icon="width: 50px; height: 50px; border-radius: 12px; background: rgba(46,107,255,.12); border: 1px solid rgba(34,211,238,.35)"
        stroke="#E0E7FF"
      />
      <BotonPrincipal
        content={c}
        sample={sample}
        icon="calendario"
        ink="#FFF"
        size={20}
        width={1.7}
        style="margin-top: 18px; height: 54px; flex-shrink: 0; border-radius: 12px; background: linear-gradient(90deg, #2E6BFF, #3B82F6 60%, #22D3EE); color: #FFFFFF; font-size: 15px; font-weight: 600; box-shadow: 0 10px 30px rgba(46,107,255,.35); animation: tn-up .6s ease-out 1.5s both"
      />
      <h2 style={css("margin: 22px 0 10px; font-size: 11px; font-weight: 600; letter-spacing: 0.24em; color: #8B97C9; animation: tn-fade .5s ease-out 1.6s both")}>{upper(c.seccionTitulo)}</h2>
      <div style={css("display: flex; flex-direction: column; gap: 8px")}>
        {c.seccionItems.map((item, i) => (
          <div
            key={i}
            style={css(
              `display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px; background: rgba(15,25,60,.7); border: 1px solid rgba(46,107,255,.25); font-size: 14px; color: #E0E7FF; animation: tn-up .5s ease-out ${paso(1.65, 0.1, i)} both`,
            )}
          >
            <Icon name={ICONS[i % ICONS.length]!} stroke="#22D3EE" size={18} />
            {item.nombre}
          </div>
        ))}
      </div>
      <div style={css("margin-top: 16px; display: flex; gap: 10px; animation: tn-up .5s ease-out 2s both")}>
        <Guardar onSave={onSave} ink="#E0E7FF" size={20} width={1.7} style="flex-grow: 1; height: 48px; border: 1px solid rgba(34,211,238,.5); border-radius: 12px; background: transparent; color: #E0E7FF; font-size: 14px; font-weight: 600">
          Guardar contacto
        </Guardar>
        <Presentacion photos={photos} sample={sample} ink="#E0E7FF" size={20} style="width: 48px; height: 48px; flex-shrink: 0; border-radius: 12px; border: 1px solid rgba(34,211,238,.5); display: flex; align-items: center; justify-content: center" />
      </div>
      <Direccion texto={lineaDireccion(c)} icon="edificio" ink="#8B97C9" width={1.7} style="margin: 16px 0 0; animation: tn-fade .5s ease-out 2.1s both" />
      <Grow />
      <Pie onReset={onReset} line="#1E2A55" muted="#8B97C9" radius={999} height={36} />
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
