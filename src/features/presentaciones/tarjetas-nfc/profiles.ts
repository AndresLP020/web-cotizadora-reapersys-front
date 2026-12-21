/**
 * Perfiles de las tarjetas NFC (página /t/[slug]).
 * Por ahora es un arreglo tipado; getProfile/getProfileSlugs son la única puerta de entrada
 * para poder cambiarlos después por la API sin tocar las páginas.
 *
 * Un campo en null (o vacío) oculta su bloque. Facebook es la excepción: en null se muestra «Próximamente».
 */
export type SpecialtyTone = "blue" | "orange" | "green" | "pink" | "cyan" | "lilac";

export interface NfcProfile {
  slug: string;
  /** Nombre completo como se muestra. */
  name: string;
  /** Para la vCard (N:apellidos;nombre) y las iniciales. */
  givenName: string;
  familyName: string;
  company: string;
  tagline: string | null;
  /** Cargo; null = no se muestra. */
  jobTitle: string | null;
  bio: string | null;
  specialties: { label: string; tone: SpecialtyTone }[];
  /** E.164 (+52…). */
  phone: string | null;
  /** Como se muestra («712 153 7999»). */
  phoneDisplay: string | null;
  /** Número para wa.me, sin «+». */
  whatsapp: string | null;
  email: string | null;
  instagram: { handle: string; url: string } | null;
  facebook: string | null;
  /** URL absoluta o ruta en /public; null = iniciales sobre silueta. */
  photo: string | null;
  quoteUrl: string;
  nfcUrl: string;
}

const profiles: NfcProfile[] = [
  {
    slug: "andres-lopez",
    name: "Andrés López Piña",
    givenName: "Andrés",
    familyName: "López Piña",
    company: "ReaperSys",
    tagline: "Tecnología para negocios",
    jobTitle: null,
    bio: "Páginas web, tiendas en línea, punto de venta y software a la medida. También invitaciones de cumpleaños digitales, tarjetas de presentación NFC y mensajes con dedicatoria especial.",
    specialties: [
      { label: "Páginas web", tone: "blue" },
      { label: "Tiendas en línea", tone: "orange" },
      { label: "Punto de venta", tone: "green" },
      { label: "Invitaciones de cumpleaños", tone: "pink" },
      { label: "Tarjetas de presentación", tone: "cyan" },
      { label: "Mensajes con dedicatoria", tone: "lilac" },
    ],
    phone: "+527121537999",
    phoneDisplay: "712 153 7999",
    whatsapp: "527121537999",
    email: null,
    instagram: {
      handle: "@reapersys",
      url: "https://www.instagram.com/reapersys?vrfl=Y28wM3FnaDdyYnNk&utm_source=qr",
    },
    facebook: null,
    photo: null,
    quoteUrl: "https://web-cotizadora-reapersys-front.vercel.app/cotizador",
    nfcUrl: "https://web-cotizadora-reapersys-front.vercel.app/tarjetas-nfc",
  },
];

export async function getProfile(slug: string): Promise<NfcProfile | null> {
  return profiles.find((profile) => profile.slug === slug) ?? null;
}

export async function getProfileSlugs(): Promise<string[]> {
  return profiles.map((profile) => profile.slug);
}

export function initials(profile: Pick<NfcProfile, "givenName" | "familyName">): string {
  return `${profile.givenName.charAt(0)}${profile.familyName.charAt(0)}`.toUpperCase();
}

/** Enlace del cotizador con el origen para medir de dónde llegan. */
export function quoteLink(profile: NfcProfile): string {
  const url = new URL(profile.quoteUrl);
  url.searchParams.set("origen", `nfc-${profile.slug}`);
  return url.toString();
}

export function whatsappLink(profile: NfcProfile, text?: string): string | null {
  if (!profile.whatsapp) return null;
  return `https://wa.me/${profile.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
