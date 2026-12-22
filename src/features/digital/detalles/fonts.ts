import { Cormorant_Garamond, Dancing_Script, Gochi_Hand, Great_Vibes, JetBrains_Mono, Jost, Outfit, Playfair_Display, Poppins } from "next/font/google";
import localFont from "next/font/local";

/*
 * Tipografías de los detalles digitales: las mismas familias y pesos que carga el <head> de cada archivo de referencia.
 * next/font las sirve desde el propio sitio (la CSP no permite Google Fonts externo). No se precargan: solo las
 * páginas con un detalle las piden.
 */
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700", "900"], variable: "--ddf-poppins", preload: false });
const dancing = Dancing_Script({ subsets: ["latin"], weight: "700", variable: "--ddf-dancing", preload: false });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--ddf-playfair",
  preload: false,
});
const jost = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--ddf-jost", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--ddf-jetbrains", preload: false });
/*
 * Space Grotesk va como archivo local (licencia OFL; es el mismo archivo latino que sirve Google): el sitio ya carga
 * Space Grotesk variable (300–700) con el mismo nombre de familia, y entonces el texto de peso normal saldría en 400.
 * El archivo de referencia solo carga 500 y 600, así que el navegador dibuja ese texto en 500: aquí también.
 */
const spaceGrotesk = localFont({
  src: [
    { path: "./fuentes/space-grotesk-latin.woff2", weight: "500", style: "normal" },
    { path: "./fuentes/space-grotesk-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--ddf-space-grotesk",
  preload: false,
  fallback: ["sans-serif"],
});
const gochi = Gochi_Hand({ subsets: ["latin"], weight: "400", variable: "--ddf-gochi", preload: false });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: "500", style: ["normal", "italic"], variable: "--ddf-cormorant", preload: false });
const outfit = Outfit({ subsets: ["latin"], weight: ["400", "600"], variable: "--ddf-outfit", preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--ddf-great-vibes", preload: false });

/** Clase que declara las variables de todas las tipografías; va en el contenedor de cualquier página con un detalle. */
export const detalleFontsClassName = [poppins, dancing, playfair, jost, jetbrains, spaceGrotesk, gochi, cormorant, outfit, greatVibes]
  .map((f) => f.variable)
  .join(" ");
