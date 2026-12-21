import { Inter, JetBrains_Mono } from "next/font/google";

/** Fuentes solo de la página de tarjeta NFC (Space Grotesk ya viene del layout raíz). */
export const inter = Inter({ subsets: ["latin"], variable: "--np-font-body", display: "swap" });
/** Solo decora las ilustraciones de código: sin precarga para no competir con el texto. */
export const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--np-font-mono", display: "swap", preload: false });
