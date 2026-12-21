import {
  Abril_Fatface,
  Bitter,
  Bodoni_Moda,
  Cinzel,
  Cinzel_Decorative,
  Cormorant_Garamond,
  Creepster,
  Fredoka,
  Great_Vibes,
  Instrument_Serif,
  Inter,
  Italiana,
  Italianno,
  Josefin_Sans,
  Jost,
  Limelight,
  Lora,
  Marcellus,
  Monoton,
  Nunito,
  Parisienne,
  Pinyon_Script,
  Playfair_Display,
  Poiret_One,
  Rajdhani,
  Special_Elite,
} from "next/font/google";

/*
 * Tipografías de las plantillas de invitación (las mismas de los diseños aprobados).
 * next/font las sirve desde el propio sitio (la CSP no permite Google Fonts externo).
 * Space Grotesk ya la carga el diseño raíz del sitio (--font-space-grotesk).
 */
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600"], variable: "--ivf-cinzel" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--ivf-cormorant" });
const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--ivf-fredoka" });
const nunito = Nunito({ subsets: ["latin"], weight: ["600", "800"], variable: "--ivf-nunito" });
const creepster = Creepster({ subsets: ["latin"], weight: "400", variable: "--ivf-creepster" });
const specialElite = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--ivf-special-elite" });
const monoton = Monoton({ subsets: ["latin"], weight: "400", variable: "--ivf-monoton" });
const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["500", "700"], variable: "--ivf-rajdhani" });
const abril = Abril_Fatface({ subsets: ["latin"], weight: "400", variable: "--ivf-abril" });
const bitter = Bitter({ subsets: ["latin"], weight: ["500", "700"], variable: "--ivf-bitter" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--ivf-pinyon" });
const lora = Lora({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--ivf-lora" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--ivf-instrument" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--ivf-inter" });

// Invitaciones de gala (bodas, XV años, bautizos, presentaciones y cumpleaños de gala).
const cinzelDeco = Cinzel_Decorative({ subsets: ["latin"], weight: ["400", "700"], variable: "--ivf-cinzel-deco" });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--ivf-great-vibes" });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--ivf-italiana" });
const italianno = Italianno({ subsets: ["latin"], weight: "400", variable: "--ivf-italianno" });
const josefin = Josefin_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--ivf-josefin" });
const jost = Jost({ subsets: ["latin"], weight: ["400", "500"], variable: "--ivf-jost" });
const limelight = Limelight({ subsets: ["latin"], weight: "400", variable: "--ivf-limelight" });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--ivf-marcellus" });
const parisienne = Parisienne({ subsets: ["latin"], weight: "400", variable: "--ivf-parisienne" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], variable: "--ivf-playfair" });
const poiret = Poiret_One({ subsets: ["latin"], weight: "400", variable: "--ivf-poiret" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], variable: "--ivf-bodoni" });

/** Clase que declara las variables de todas las tipografías; va en el contenedor de las páginas de invitaciones. */
export const invitationFontsClassName = [
  cinzel,
  cormorant,
  fredoka,
  nunito,
  creepster,
  specialElite,
  monoton,
  rajdhani,
  abril,
  bitter,
  pinyon,
  lora,
  instrument,
  inter,
  cinzelDeco,
  greatVibes,
  italiana,
  italianno,
  josefin,
  jost,
  limelight,
  marcellus,
  parisienne,
  playfair,
  poiret,
  bodoni,
]
  .map((f) => f.variable)
  .join(" ");
