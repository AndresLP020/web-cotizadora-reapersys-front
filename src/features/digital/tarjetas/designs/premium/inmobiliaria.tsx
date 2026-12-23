import { useState } from "react";
import { css, fitSize, upper } from "../../css";
import { Icon, type IconName } from "../../icons";
import { telUrl, whatsappUrl } from "../../links";
import { ActionLink, Grow, Photo } from "../../parts";
import type { CardContent, CardDesign, CardPhotos, PageProps } from "../../types";
import { BotonPrincipal, EnlaceExtra, Guardar, pagina, Pie } from "./comunes";
import { piezas } from "./piezas/inmobiliaria-de-lujo";

const TITLE = "font-family: 'Tenor Sans', sans-serif";
const circle = "flex-shrink: 0; padding: 0; box-sizing: border-box; border: 1px solid #2E3744; border-radius: 50%; background: transparent; display: flex; align-items: center; justify-content: center";
const round = `width: 44px; height: 44px; ${circle}`;
// En el archivo aprobado estos dos enlaces miden 43.64 × 46.
const contact = `width: 43.64px; height: 46px; ${circle}`;

/** Carrusel de propiedades: flechas (dan la vuelta) y puntos, como en el archivo aprobado. */
function Carrusel({ propiedades, photos, sample }: { propiedades: CardContent["propiedades"]; photos: CardPhotos; sample: boolean }) {
  const [selected, setSelected] = useState(0);
  if (propiedades.length === 0) return null;
  // En el editor se puede quitar la propiedad que se está viendo.
  const index = Math.min(selected, propiedades.length - 1);
  const p = propiedades[index]!;
  const go = (n: number) => setSelected((n + propiedades.length) % propiedades.length);
  const data: [IconName, string, string][] = [
    ["cama", p.recamaras, "recámaras"],
    ["bano", p.banos, "baños"],
    ["superficie", p.metros, "de superficie"],
  ];
  return (
    <section aria-label="Propiedades">
      <div aria-live="polite" data-propiedad={index} style={css("position: relative; height: 300px; flex-shrink: 0; animation: tn23-photo 1s ease-out 1.2s both")}>
        <Photo
          src={photos[p.foto]}
          label={`Foto de la propiedad ${index + 1}`}
          fallback=""
          sample={sample}
          style="position: absolute; inset: 0; background: linear-gradient(160deg, #3A4452, #1B2430); color: #A9A397; display: flex; align-items: center; justify-content: center; font-size: 12px"
        />
        <div aria-hidden style={css("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16,21,28,0) 45%, rgba(16,21,28,.92))")} />
        {p.etiqueta && <span style={css("position: absolute; left: 22px; top: 16px; padding: 6px 12px; background: #C8B08A; color: #10151C; font-size: 11px; font-weight: 700; letter-spacing: 0.16em")}>{p.etiqueta}</span>}
        <div style={css("position: absolute; left: 22px; right: 22px; bottom: 16px")}>
          <h2 style={{ ...css(`margin: 0; ${TITLE}; font-weight: 400`), fontSize: fitSize(p.nombre, 24, 22, 40) }}>{p.nombre}</h2>
          <p style={css("margin: 4px 0 0; font-size: 12px; color: #C9C3B8")}>{p.zona}</p>
          <div style={css("margin-top: 10px; display: flex; align-items: center; gap: 14px; font-size: 12px; color: #E7E3DC")}>
            <span style={css(`${TITLE}; font-size: 20px; color: #C8B08A`)}>{p.precio}</span>
            {data.map(
              ([icon, value, name]) =>
                value && (
                  <span key={icon} role="img" aria-label={`${value} ${name}`} style={css("display: flex; align-items: center; gap: 4px; white-space: nowrap")}>
                    <Icon name={icon} stroke="#E7E3DC" size={15} width={1.6} />
                    {value}
                  </span>
                ),
            )}
          </div>
        </div>
      </div>
      {propiedades.length > 1 && (
        <div style={css("display: flex; align-items: center; justify-content: space-between; padding: 12px 22px 0")}>
          <button type="button" aria-label="Propiedad anterior" onClick={() => go(index - 1)} style={css(round)}>
            <Icon name="anterior" stroke="#F7F4EF" size={18} width={1.6} />
          </button>
          <div aria-hidden style={css("display: flex; gap: 6px")}>
            {propiedades.map((_, i) => (
              <span key={i} style={css(`width: ${i === index ? 22 : 6}px; height: 6px; border-radius: 3px; background: ${i === index ? "#C8B08A" : "rgba(200,176,138,.35)"}`)} />
            ))}
          </div>
          <button type="button" aria-label="Siguiente propiedad" onClick={() => go(index + 1)} style={css(round)}>
            <Icon name="siguiente" stroke="#F7F4EF" size={18} width={1.6} />
          </button>
        </div>
      )}
    </section>
  );
}

function Page({ content: c, photos, sample, onSave, onReset }: PageProps) {
  const whatsapp = whatsappUrl(c.whatsapp || c.telefono, c.ctaMensaje);
  const phone = telUrl(c.telefono);
  return (
    <div style={pagina("background: #10151C")}>
      <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 40px 22px 14px")}>
        <h1 style={{ ...css(`margin: 0; ${TITLE}; font-weight: 400; letter-spacing: 0.34em`), fontSize: fitSize(c.nombreNegocio, 16, 10, 22) }}>{upper(c.nombreNegocio)}</h1>
        <span style={css("font-size: 10px; letter-spacing: 0.3em; text-align: right; color: #C8B08A")}>{upper(c.subtituloPortada || c.eslogan)}</span>
      </div>
      <Carrusel propiedades={c.propiedades} photos={photos} sample={sample} />
      <div style={css("padding: 16px 22px 0; display: flex; flex-direction: column; flex-grow: 1; animation: tn-up .6s ease-out 1.6s both")}>
        <div style={css("display: flex; align-items: center; gap: 14px")}>
          <Photo src={photos.foto} label="Foto" fallback="" sample={sample} style="width: 54px; height: 54px; flex-shrink: 0; border-radius: 50%; background: #1E2733; color: #8E897F; display: flex; align-items: center; justify-content: center; font-size: 12px" />
          <div style={css("flex-grow: 1; min-width: 0")}>
            <p style={css("margin: 0; font-size: 16px; font-weight: 600")}>{c.nombrePersona}</p>
            <p style={css("margin: 3px 0 0; font-size: 12px; color: #A9A397")}>{c.cargo}</p>
          </div>
          {(whatsapp || sample) && (
            <ActionLink href={whatsapp} label="WhatsApp" style={css(contact)}>
              <Icon name="whatsapp" stroke="#F7F4EF" size={18} width={1.6} />
            </ActionLink>
          )}
          {(phone || sample) && (
            <ActionLink href={phone} label="Llamar" style={css(contact)}>
              <Icon name="llamar" stroke="#F7F4EF" size={18} width={1.6} />
            </ActionLink>
          )}
        </div>
        <BotonPrincipal content={{ ...c, ctaTexto: upper(c.ctaTexto) }} sample={sample} icon="calendario" ink="#10151C" style="margin-top: 16px; height: 52px; flex-shrink: 0; background: #C8B08A; color: #10151C; font-size: 13px; font-weight: 700; letter-spacing: 0.2em" />
        <div style={css("margin-top: 10px; display: flex; gap: 10px")}>
          <EnlaceExtra content={c} sample={sample} style="flex-grow: 1; height: 46px; border: 1px solid #2E3744; color: #F7F4EF; text-decoration: none; font-size: 13px; font-weight: 500; display: flex; align-items: center; justify-content: center" />
          <Guardar onSave={onSave} ink="#F7F4EF" size={18} width={1.6} style="width: 46px; height: 46px; border: 1px solid #2E3744; background: transparent" />
        </div>
        {c.seccionItems.length > 0 && (
          <>
            <h2 style={css("margin: 18px 0 8px; font-size: 10px; font-weight: 400; letter-spacing: 0.34em; color: #8E897F")}>{upper(c.seccionTitulo)}</h2>
            <div style={css("display: flex; flex-wrap: wrap; gap: 8px")}>
              {c.seccionItems.map((item, i) => (
                <span key={i} style={css("padding: 7px 12px; border: 1px solid #2E3744; font-size: 12px; color: #C9C3B8")}>
                  {item.nombre}
                </span>
              ))}
            </div>
          </>
        )}
        <Grow />
        <Pie onReset={onReset} line="#2E3744" muted="#A9A397" brand="#8E897F" style="padding-bottom: 20px" />
      </div>
    </div>
  );
}

const design: CardDesign = { ...piezas, Page };
export default design;
