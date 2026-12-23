import type { SVGProps } from "react";
import { css, fitSize, rawCss, Svg, upper } from "../css";
import { Icon, NfcMark } from "../icons";
import { ctaUrl, displayPhone, phoneDigits, telUrl } from "../links";
import { ActionLink, Footer, Grow, initialsOf, Photo, QuickLinks } from "../parts";
import type { CardContent, CardDesign } from "../types";

const ECG = "M0 60 H70 L82 60 L90 40 L98 78 L108 14 L118 100 L128 60 H170 L180 50 L190 60 H260 L272 60 L280 40 L288 78 L298 14 L308 100 L318 60 H390";

function Heart({ size, style }: { size: number; style?: string }) {
  return (
    <Svg w={size} h={size} viewBox="0 0 48 48" style={style ? css(style) : undefined}>
      <path d="M24 42s-16-9.5-16-21a9 9 0 0 1 16-5.5A9 9 0 0 1 40 21c0 11.5-16 21-16 21z" fill="#0F766E" />
      <path d="M24 17v14M17 24h14" stroke="#FFF" strokeWidth="3.4" strokeLinecap="round" />
    </Svg>
  );
}

function Pulse({ w, style, ...path }: { w: number; style?: string } & Pick<SVGProps<SVGPathElement>, "stroke" | "strokeWidth"> & { animation?: string }) {
  const { animation, ...rest } = path;
  return (
    <Svg w={w} h={120} viewBox="0 0 390 120" style={style ? css(style) : undefined}>
      <path d={ECG} fill="none" {...rest} {...(animation ? { pathLength: 1, strokeLinejoin: "round", strokeDasharray: 1, style: rawCss(`animation: ${animation}`) } : {})} />
    </Svg>
  );
}

/** La cédula es obligatoria: mientras falte, el ejemplo muestra el espacio tal como en el diseño. */
const cedula = (c: CardContent, placeholder: string) => `Céd. prof. ${c.cedulaProfesional || placeholder}`;
/** Urgencias con otro número: el reverso muestra los dos. */
const emergencyApart = (c: CardContent) => Boolean(c.telefonoUrgencias) && phoneDigits(c.telefonoUrgencias) !== phoneDigits(c.telefono);

/** 06 · Consultorio médico. */
const design: CardDesign = {
  canvas: "#E7F2F0",
  labelInk: "#3E5E5A",
  materialInk: "#3E5E5A",
  font: "'Plus Jakarta Sans', sans-serif",
  pageBg: "#FFFFFF",
  pageInk: "#0B2E2B",
  toast: { bg: "#0F766E", ink: "#FFF", check: "#CCFBF1" },

  Front: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; background: #FFFFFF; display: flex; align-items: center; gap: 22px; padding: 0 40px")}>
      {/* En el archivo el corazón cede unos px al nombre; aquí con un mínimo para que un nombre largo no lo aplaste. */}
      <Heart size={96} style="min-width: 84px" />
      <div style={css("min-width: 0")}>
        <p style={{ ...css("margin: 0; font-weight: 800; line-height: 1.05; color: #0B2E2B"), fontSize: fitSize(c.nombrePersona, 30, 13, 36) }}>{c.nombrePersona}</p>
        <p style={css("margin: 8px 0 0; font-size: 13px; font-weight: 700; letter-spacing: 0.22em; color: #0F766E")}>{upper(c.eslogan || c.cargo)}</p>
      </div>
      <div aria-hidden style={css("position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #0F766E")} />
    </div>
  ),

  Back: ({ content: c }) => (
    <div style={css("position: absolute; inset: 0; overflow: hidden; box-sizing: border-box; background: #0F766E; padding: 34px 36px; color: #FFF")}>
      <Pulse w={390} style="position: absolute; left: 40px; top: 150px; opacity: .18" stroke="#FFF" strokeWidth="3" />
      <p style={css("position: relative; margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.18em; color: #CCFBF1")}>{emergencyApart(c) ? "CITAS" : "CITAS Y URGENCIAS"}</p>
      <p style={css("position: relative; margin: 10px 0 0; font-size: 30px; font-weight: 800")}>{displayPhone(c.telefono, false)}</p>
      <div style={css("position: relative; margin-top: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #D5F5EF; max-width: 290px")}>
        {emergencyApart(c) && <span>Urgencias: {displayPhone(c.telefonoUrgencias, false)}</span>}
        <span>{c.direccionCorta || c.direccion}</span>
        <span>{cedula(c, "[NÚMERO DE CÉDULA]")}</span>
      </div>
      <div style={css("position: absolute; right: 30px; bottom: 26px; display: flex; flex-direction: column; align-items: center; gap: 6px")}>
        <NfcMark color="#FFF" />
        <span style={css("font-size: 9px; font-weight: 700; letter-spacing: 0.16em")}>{upper(c.textoChip)}</span>
      </div>
    </div>
  ),

  Cover: ({ onOpen }) => (
    <div
      style={css(
        "position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 140px 30px 56px; box-sizing: border-box; text-align: center; background: linear-gradient(180deg, #F0FDFA, #FFFFFF)",
      )}
    >
      <div style={css("animation: tn06-beat 1.4s ease-in-out infinite")}>
        <Heart size={120} />
      </div>
      <Pulse w={330} style="margin-top: 30px" stroke="#0F766E" strokeWidth="3" animation="tn-draw 2.4s linear infinite" />
      <p style={css("margin: 28px 0 0; font-size: 26px; font-weight: 800; line-height: 1.15")}>Acerca la tarjeta para agendar la cita</p>
      <Grow />
      <button type="button" onClick={onOpen} style={css("height: 54px; padding: 0 30px; border: none; border-radius: 14px; background: #0F766E; color: #FFF; font-size: 15px; font-weight: 700")}>
        Simular toque NFC
      </button>
    </div>
  ),

  Page: ({ content: c, photos, status, sample, onSave, onReset, onHours }) => (
    <div style={css("position: relative; min-height: var(--alto); display: flex; flex-direction: column; padding: 0 0 22px; box-sizing: border-box; background: #FFFFFF")}>
      <div style={css("height: 140px; flex-shrink: 0; background: #0F766E; position: relative; animation: tn06-rise .8s cubic-bezier(.2,.8,.3,1) 1.2s both")}>
        <Pulse w={390} style="position: absolute; left: 0; top: 30px; opacity: .25" stroke="#FFF" strokeWidth="2.4" />
      </div>
      <div style={css("padding: 0 22px; margin-top: -50px; position: relative; display: flex; align-items: flex-end; gap: 14px; animation: tn-up .7s ease-out 1.5s both")}>
        <Photo
          src={photos.foto}
          label="Foto"
          fallback={initialsOf(c.nombrePersona)}
          sample={sample}
          style="width: 110px; height: 110px; flex-shrink: 0; border-radius: 24px; border: 4px solid #FFF; background: #CCFBF1; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #0F766E"
        />
        <div style={css("padding-bottom: 4px; min-width: 0")}>
          <h1 style={{ ...css("margin: 0; font-weight: 800; line-height: 1.1"), fontSize: fitSize(c.nombrePersona, 23, 15, 40) }}>{c.nombrePersona}</h1>
          <p style={css("margin: 4px 0 0; font-size: 13px; font-weight: 600; color: #0F766E")}>
            {c.cargo} · {cedula(c, "[NÚMERO]")}
          </p>
        </div>
      </div>
      <div style={css("padding: 0 22px")}>
        {status.text && (
          <div
            data-status={status.open ? "open" : "closed"}
            style={css(
              "margin-top: 18px; padding: 12px 14px; border-radius: 14px; background: #F0FDFA; display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; animation: tn-up .6s ease-out 1.65s both",
            )}
          >
            <span style={css(`width: 10px; min-width: 8px; height: 10px; border-radius: 50%; background: ${status.open ? "#16A34A" : "#9CA3AF"}`)} />
            {status.text}
          </div>
        )}
        {c.ctaTexto && (ctaUrl(c) || sample) && (
          <ActionLink
            href={ctaUrl(c)}
            style={css(
              "margin-top: 14px; height: 54px; border-radius: 14px; background: #0F766E; color: #FFF; text-decoration: none; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .6s ease-out 1.75s both",
            )}
          >
            <Icon name="calendario" stroke="#FFF" />
            {c.ctaTexto}
          </ActionLink>
        )}
        {(telUrl(c.telefonoUrgencias) || sample) && (
          <ActionLink
            href={telUrl(c.telefonoUrgencias)}
            style={css(
              "margin-top: 10px; height: 48px; border-radius: 14px; background: #FEF2F2; color: #B91C1C; text-decoration: none; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .6s ease-out 1.85s both",
            )}
          >
            <Icon name="alerta" stroke="#B91C1C" />
            Urgencias: llamar ahora
          </ActionLink>
        )}
        <QuickLinks
          content={c}
          sample={sample}
          onHours={onHours}
          row="margin-top: 16px; display: flex; justify-content: space-between; animation: tn-up .6s ease-out 1.95s both"
          item="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px; text-align: center; text-decoration: none; color: #0B2E2B; font-size: 12px; font-weight: 600"
          icon="width: 50px; height: 50px; border-radius: 14px; background: #CCFBF1; display: flex; align-items: center; justify-content: center"
          stroke="#0F766E"
        />
        {c.seccionItems.length > 0 && (
          <>
            <p style={css("margin: 18px 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.18em; color: #3E5E5A")}>{upper(c.seccionTitulo)}</p>
            <div style={css("display: flex; flex-wrap: wrap; gap: 8px; animation: tn-up .6s ease-out 2.05s both")}>
              {c.seccionItems.map((item, i) => (
                <span key={i} style={css("padding: 8px 12px; border-radius: 999px; background: #F0FDFA; border: 1px solid #99E2D6; font-size: 13px; font-weight: 600; color: #0F766E")}>
                  {item.nombre}
                </span>
              ))}
            </div>
          </>
        )}
        <button
          type="button"
          onClick={onSave}
          style={css(
            "margin-top: 16px; width: 100%; height: 48px; border: 1.5px solid #0F766E; border-radius: 14px; background: #FFF; color: #0F766E; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; animation: tn-up .6s ease-out 2.15s both",
          )}
        >
          <Icon name="guardar" stroke="#0F766E" />
          Guardar contacto
        </button>
      </div>
      <Grow />
      <Footer onReset={onReset} padding="padding: 0 22px; " line="#C7E5E0" muted="#3E5E5A" brand="#5B7975" />
    </div>
  ),

  Entrance: () => (
    <div style={css("position: absolute; inset: 0; background: #FFF; display: flex; align-items: center; animation: tn06-ecgout .3s ease-out 1.2s both")}>
      <Pulse w={390} stroke="#0F766E" strokeWidth="3" animation="tn-draw 1.1s linear both" />
    </div>
  ),
};

export default design;
