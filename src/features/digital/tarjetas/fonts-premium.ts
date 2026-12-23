import {
  Anton,
  Bellefair,
  Bricolage_Grotesque,
  Cinzel,
  DM_Serif_Display,
  Gloock,
  IBM_Plex_Sans,
  Instrument_Serif,
  Italiana,
  Libre_Caslon_Text,
  Outfit,
  Playfair_Display,
  Saira_Extra_Condensed,
  Sora,
  Syncopate,
  Tenor_Sans,
  Unbounded,
  Young_Serif,
} from "next/font/google";
import localFont from "next/font/local";

/* Tipografías de los 19 diseños Premium, solo con los pesos que usa cada archivo. Se suman a las de fonts.ts. */
const sora = Sora({ subsets: ["latin"], weight: "600", variable: "--tnf-sora", preload: false });
const syncopate = Syncopate({ subsets: ["latin"], weight: "700", variable: "--tnf-syncopate", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], weight: ["500", "600"], variable: "--tnf-unbounded", preload: false });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--tnf-plex", preload: false });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--tnf-italiana", preload: false });
const tenor = Tenor_Sans({ subsets: ["latin"], weight: "400", variable: "--tnf-tenor", preload: false });
const bellefair = Bellefair({ subsets: ["latin"], weight: "400", variable: "--tnf-bellefair", preload: false });
const cinzel = Cinzel({ subsets: ["latin"], weight: "400", variable: "--tnf-cinzel", preload: false });
const outfit = Outfit({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--tnf-outfit", preload: false });
const dmSerif = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--tnf-dm-serif", preload: false });
const young = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--tnf-young", preload: false });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--tnf-anton", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], weight: "600", variable: "--tnf-playfair", preload: false });
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--tnf-gloock", preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: "variable", axes: ["opsz"], variable: "--tnf-bricolage", preload: false });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--tnf-instrument", preload: false });
// Archivo local (licencia OFL, el mismo latino que sirve Google): next/font ya no incluye «Big Shoulders Display».
const bigShoulders = localFont({
  src: [
    { path: "./fuentes/big-shoulders-display-latin.woff2", weight: "700", style: "normal" },
    { path: "./fuentes/big-shoulders-display-latin.woff2", weight: "800", style: "normal" },
  ],
  variable: "--tnf-big-shoulders",
  preload: false,
  fallback: ["sans-serif"],
});
const caslon = Libre_Caslon_Text({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--tnf-caslon", preload: false });
const saira = Saira_Extra_Condensed({ subsets: ["latin"], weight: ["600", "800"], variable: "--tnf-saira", preload: false });

export const premiumFontsClassName = [
  sora, syncopate, unbounded, plex, italiana, tenor, bellefair, cinzel, outfit, dmSerif, young, anton, playfair, gloock, bricolage, instrument, bigShoulders, caslon, saira,
]
  .map((f) => f.variable)
  .join(" ");
