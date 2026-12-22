/**
 * Miniaturas del catálogo: captura la portada de cada detalle (su demo) a 390×844 y la guarda en
 * public/detalles-digitales/miniaturas/<slug>.webp. Las animaciones se detienen en un instante fijo para que la
 * captura salga igual cada vez.
 *
 * Uso (con `npm run dev` en marcha): node scripts/detalles-digitales/miniaturas.mjs
 * Variables: BASE_URL (http://localhost:3000), CHROME_PATH.
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "public", "detalles-digitales", "miniaturas");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME =
  process.env.CHROME_PATH ?? (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome-stable");

/** Instante de la portada que se captura (ms). Jardín de luz: justo cuando se enciende la primera letra. */
const DESIGNS = {
  "jardin-de-luz": 100,
  "ramo-que-se-arma": 1200,
  "codigo-que-florece": 1200,
  "universo-de-frases": 1200,
  "corazon-de-estrellas": 1200,
  "galaxia-de-amor": 1200,
  "ramo-de-flores-moradas": 1200,
};

mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--font-render-hinting=none"] });
try {
  for (const [slug, at] of Object.entries(DESIGNS)) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`${BASE}/detalles-digitales/demo/${slug}`, { waitUntil: "networkidle0", timeout: 120_000 });
    await page.addStyleTag({ content: "main > div:first-child { display: none !important; } nextjs-portal { display: none !important; }" });
    await page.waitForSelector(".ddt-root");
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 800));
    await page.evaluate((t) => {
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = t;
      }
    }, at);
    await page.screenshot({ path: join(OUT, `${slug}.webp`), type: "webp", quality: 82 });
    await page.close();
    console.log(`${slug}.webp`);
  }
} finally {
  await browser.close();
}
