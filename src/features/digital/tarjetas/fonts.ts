import {
  Archivo_Black,
  Baloo_2,
  Bebas_Neue,
  Bodoni_Moda,
  Caveat,
  Cormorant_Garamond,
  DM_Sans,
  Fraunces,
  Fredoka,
  Inter,
  Jost,
  Lilita_One,
  Manrope,
  Nunito,
  Oswald,
  Pacifico,
  Plus_Jakarta_Sans,
  Russo_One,
  Sniglet,
  Space_Grotesk,
  Teko,
} from "next/font/google";
import { premiumFontsClassName } from "./fonts-premium";

/*
 * Tipografías de las tarjetas NFC: las mismas familias y pesos que carga cada archivo de referencia, servidas desde el
 * propio sitio (la CSP no permite Google Fonts). No se precargan: el navegador solo baja las del diseño que se muestra.
 */
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--tnf-cormorant", preload: false });
const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--tnf-manrope", preload: false });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--tnf-bebas", preload: false });
const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--tnf-inter", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"], variable: "--tnf-fraunces", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--tnf-dm-sans", preload: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"], variable: "--tnf-bodoni", preload: false });
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--tnf-jost", preload: false });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--tnf-space-grotesk", preload: false });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--tnf-jakarta", preload: false });
const lilita = Lilita_One({ subsets: ["latin"], weight: "400", variable: "--tnf-lilita", preload: false });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--tnf-nunito", preload: false });
const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--tnf-fredoka", preload: false });
const baloo = Baloo_2({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--tnf-baloo", preload: false });
const archivo = Archivo_Black({ subsets: ["latin"], weight: "400", variable: "--tnf-archivo", preload: false });
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", variable: "--tnf-pacifico", preload: false });
const oswald = Oswald({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--tnf-oswald", preload: false });
const sniglet = Sniglet({ subsets: ["latin"], weight: ["400", "800"], variable: "--tnf-sniglet", preload: false });
const russo = Russo_One({ subsets: ["latin"], weight: "400", variable: "--tnf-russo", preload: false });
const caveat = Caveat({ subsets: ["latin"], weight: ["600", "700"], variable: "--tnf-caveat", preload: false });
const teko = Teko({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--tnf-teko", preload: false });

/** Clase que declara las variables; va en el contenedor de cualquier página que muestre una tarjeta. */
export const cardFontsClassName = [
  cormorant, manrope, bebas, inter, fraunces, dmSans, bodoni, jost, spaceGrotesk, jakarta, lilita,
  nunito, fredoka, baloo, archivo, pacifico, oswald, sniglet, russo, caveat, teko,
]
  .map((f) => f.variable)
  .concat(premiumFontsClassName)
  .join(" ");
