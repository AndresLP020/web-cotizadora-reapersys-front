import { css, fitSize, Svg, upper } from "../../css";
import { Icon } from "../../icons";
import { safeUrl, whatsappUrl } from "../../links";
import { ActionLink, dotted, Grow, Photo } from "../../parts";
import type { CardDesign, PageProps } from "../../types";
import { BotonPrincipal, EnlaceExtra, Guardar, paso, pagina, Pie } from "./comunes";
import { piezas } from "./piezas/joyeria";

const SERIF = "font-family: 'Cinzel', serif";

function Page({ content: c, photos, sample, onSave, onReset }: PageProps) {
  const whatsapp = whatsappUrl(c.whatsapp || c.telefono, c.ctaMensaje);
  const collections = safeUrl(c.galeriaUrl || c.sitioWeb);
  const place = dotted(c.notaDireccion, c.direccion);
  return (
    <div style={pagina("background: #070707; color: #F3EBDD; padding: 46px 22px 20px")}>
      <div style={css("display: flex; flex-direction: column; align-items: center; text-align: center; animation: tn-up .7s ease-out 1.5s both")}>
        <Svg w={40} h={34} viewBox="0 0 100 86" fill="none" stroke="#D8B878" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M20 4 H80 L98 28 L50 84 L2 28z" />
          <path d="M2 28 H98" />
          <path d="M20 4 L34 28 L50 4 L66 28 L80 4" />
          <path d="M34 28 L50 84 L66 28" />
        </Svg>
        <h1 style={{ ...css(`margin: 10px 0 0; ${SERIF}; font-weight: 400; letter-spacing: 0.3em`), fontSize: fitSize(c.nombreNegocio, 28, 10, 18) }}>{upper(c.nombreNegocio)}</h1>
        <p style={css("margin: 6px 0 0; font-size: 10px; letter-spacing: 0.5em; color: #D8B878")}>{upper(c.subtituloPortada || c.eslogan)}</p>
      </div>
      <div style={css("margin-top: 18px; display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid #24211C; border-bottom: 1px solid #24211C; animation: tn-up .6s ease-out 1.6s both")}>
        <Photo src={photos.foto} label="Foto" fallback="" sample={sample} style="width: 52px; height: 52px; flex-shrink: 0; border-radius: 50%; background: #1A1814; color: #8F8578; display: flex; align-items: center; justify-content: center; font-size: 12px" />
        <div style={css("flex-grow: 1; min-width: 0")}>
          <p style={css(`margin: 0; ${SERIF}; font-size: 17px`)}>{c.nombrePersona}</p>
          <p style={css("margin: 3px 0 0; font-size: 12px; color: #9C9384")}>{c.cargo}</p>
        </div>
        {(whatsapp || sample) && (
          <ActionLink href={whatsapp} label="WhatsApp" style={css("width: 44px; height: 44px; flex-shrink: 0; border-radius: 50%; border: 1px solid #3A352C; display: flex; align-items: center; justify-content: center")}>
            <Icon name="whatsapp" stroke="#F3EBDD" size={18} width={1.5} />
          </ActionLink>
        )}
      </div>
      <BotonPrincipal
        content={{ ...c, ctaTexto: upper(c.ctaTexto) }}
        sample={sample}
        icon="calendario"
        ink="#070707"
        style="margin-top: 14px; height: 52px; flex-shrink: 0; background: linear-gradient(90deg, #B8955A, #E9D3A0, #B8955A); color: #070707; font-size: 12px; font-weight: 700; letter-spacing: 0.26em; animation: tn-up .6s ease-out 1.7s both"
      />
      <h2 style={css("margin: 18px 0 8px; font-size: 10px; font-weight: 600; letter-spacing: 0.4em; color: #9C9384; animation: tn-fade .5s ease-out 1.8s both")}>{upper(c.seccionTitulo)}</h2>
      <div style={css("display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px")}>
        {c.seccionItems.map((item, i) => (
          <ActionLink key={i} href={collections} style={css(`position: relative; height: 108px; overflow: hidden; text-decoration: none; animation: tn-up .5s ease-out ${paso(1.9, 0.08, i)} both`)}>
            <Photo
              src={item.foto && photos[item.foto]}
              label={`Foto ${i + 1}`}
              fallback=""
              sample={sample}
              style="position: absolute; inset: 0; background: linear-gradient(150deg, #1E1B16, #0F0E0C); color: #8F8578; display: flex; align-items: center; justify-content: center; font-size: 12px"
            />
            <span aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,.75))")} />
            <span style={css(`position: absolute; left: 10px; right: 10px; bottom: 8px; ${SERIF}; font-size: 13px; letter-spacing: 0.14em; color: #F3EBDD`)}>{upper(item.nombre)}</span>
          </ActionLink>
        ))}
      </div>
      <div style={css("margin-top: 14px; display: flex; gap: 10px; animation: tn-up .5s ease-out 2.3s both")}>
        <EnlaceExtra content={c} sample={sample} style="flex-grow: 1; height: 46px; border: 1px solid #3A352C; color: #F3EBDD; text-decoration: none; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 8px">
          <Icon name="gema" stroke="#D8B878" size={17} width={1.5} />
        </EnlaceExtra>
        <Guardar onSave={onSave} ink="#F3EBDD" size={18} style="width: 46px; height: 46px; border: 1px solid #3A352C; background: transparent" />
      </div>
      {(c.seccionNota || place) && (
        <p style={css("margin: 16px 0 0; text-align: center; font-size: 12px; line-height: 1.6; color: #9C9384")}>
          {c.seccionNota}
          {c.seccionNota && place && <br />}
          {place}
        </p>
      )}
      <Grow />
      <Pie onReset={onReset} line="#3A352C" muted="#9C9384" brand="#8F8578" />
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
