import { ImageResponse } from "next/og";
import { getCard, readCardFile } from "@/features/digital/tarjetas/cards";
import { getProfile } from "@/features/presentaciones/tarjetas-nfc/profiles";

export const alt = "Tarjeta de contacto NFC";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Mismo trazo que LogoMark (src/components/brand/logo.tsx), con colores fijos porque aquí no hay CSS. */
function Logo({ size: s, hex, fg }: { size: number; hex: string; fg: string }) {
  return (
    <svg width={s} height={s} viewBox="0 0 32 32">
      <path d="M16 2 29 9.5v13L16 30 3 22.5v-13Z" fill="none" stroke={hex} strokeWidth="2" />
      <path d="M11 22V10h6.2a3.8 3.8 0 0 1 0 7.6H11m6.2 0L21.5 22" fill="none" stroke={fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function NfcGlyph({ s, color }: { s: number; color: string }) {
  // Ícono «nfc» de lucide.
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8.32a7.43 7.43 0 0 1 0 7.36" />
      <path d="M9.46 6.21a11.76 11.76 0 0 1 0 11.58" />
      <path d="M12.91 4.1a15.91 15.91 0 0 1 .01 15.8" />
      <path d="M16.37 2a20.16 20.16 0 0 1 0 20" />
    </svg>
  );
}

/** A demanda (sin generateStaticParams): las tarjetas publicadas desde el panel se leen al momento. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  // Tarjetas publicadas desde el panel: el frente de su tarjeta, que generó el navegador al publicar o guardar.
  const card = profile ? null : await getCard(slug);
  const front = card?.shareImage ? await readCardFile(card.shareImage) : null;
  if (front) return new Response(front.bytes, { headers: { "Content-Type": front.type, "Cache-Control": "public, max-age=300" } });
  const name = profile?.name ?? (card?.content.nombrePersona || card?.content.nombreNegocio || "ReaperSys");
  const company = profile?.company ?? (card?.content.nombreNegocio || "ReaperSys");
  const tagline = profile?.tagline ?? (card?.content.eslogan || "Tecnología para negocios");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "radial-gradient(circle at 10% 0%, rgba(47,91,234,0.55), transparent 50%), radial-gradient(circle at 95% 70%, rgba(125,211,252,0.3), transparent 45%), #070B17",
          color: "#F5F7FB",
          fontFamily: "sans-serif",
        }}
      >
        {/* Texto */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, padding: "64px 0 64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Logo size={64} hex="#7DD3FC" fg="#FFFFFF" />
            <div style={{ fontSize: 36, fontWeight: 700 }}>{company}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>{name}</div>
            <div style={{ fontSize: 34, color: "#A9B1C6" }}>{tagline}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 26, color: "#7DD3FC" }}>
            <NfcGlyph s={32} color="#7DD3FC" />
            Acerca tu celular · Guarda el contacto
          </div>
        </div>

        {/* Escena: tarjeta NFC, anillos y celular */}
        <div style={{ position: "relative", display: "flex", flex: 1 }}>
          {[300, 220, 140].map((d, i) => (
            <div
              key={d}
              style={{
                position: "absolute",
                left: 280 - d / 2,
                top: 300 - d / 2,
                width: d,
                height: d,
                borderRadius: d,
                border: "3px solid #7DD3FC",
                opacity: 0.25 + i * 0.25,
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: 300,
              top: -40,
              width: 170,
              height: 320,
              borderRadius: 34,
              border: "10px solid #1A2033",
              background: "#0B1730",
              transform: "rotate(22deg)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: 150,
              gap: 12,
            }}
          >
            <div style={{ width: 56, height: 56, borderRadius: 56, background: "linear-gradient(135deg, #7DD3FC, #2F5BEA, #E8C77E)" }} />
            <div style={{ width: 90, height: 8, borderRadius: 8, background: "#334155" }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 90,
              top: 360,
              width: 380,
              height: 220,
              borderRadius: 26,
              border: "2px solid rgba(125,211,252,0.55)",
              background: "linear-gradient(135deg, #13204A, #070B17)",
              transform: "rotate(-6deg)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: 28,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Logo size={48} hex="#7DD3FC" fg="#FFFFFF" />
              <NfcGlyph s={42} color="#7DD3FC" />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{name}</div>
              <div style={{ fontSize: 20, color: "#A9B1C6" }}>{company}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
