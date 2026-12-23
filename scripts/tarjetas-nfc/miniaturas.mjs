/**
 * Miniaturas del catálogo: captura el frente de cada tarjeta (del lienzo de su demo) y lo guarda en
 * public/tarjetas-nfc/miniaturas/<slug>.webp a 690×435.
 *
 * Uso (con `npm run dev` en marcha): node scripts/tarjetas-nfc/miniaturas.mjs [slug…]
 * Variables: BASE_URL (http://localhost:3000), CHROME_PATH.
 */
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "public", "tarjetas-nfc", "miniaturas");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME =
  process.env.CHROME_PATH ?? (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome-stable");

// «07-taqueria.html» → «taqueria»
const all = ["profesionales", "pymes"].flatMap((dir) => readdirSync(join(HERE, "referencias", dir)).map((f) => f.replace(/^\d+-|\.html$/g, "")));
// «premium/negocios/26-taqueria.html» → «taqueria-premium»: los giros de negocio también existen en estándar.
for (const dir of readdirSync(join(HERE, "referencias", "premium"))) {
  for (const file of readdirSync(join(HERE, "referencias", "premium", dir))) all.push(file.replace(/^\d+-|\.html$/g, "") + (dir === "negocios" ? "-premium" : ""));
}
const wanted = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--font-render-hinting=none"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 970, height: 844, deviceScaleFactor: 1.5 });
  for (const slug of all.filter((s) => wanted.length === 0 || wanted.includes(s))) {
    await page.goto(`${BASE}/tarjetas-nfc/demo/${slug}?textos=referencia`, { waitUntil: "load", timeout: 60_000 });
    await page.waitForSelector(".tn-canvas .tn-card");
    // Sin esquinas redondeadas: el catálogo las recorta.
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; } .tn-canvas .tn-card { border-radius: 0 !important; box-shadow: none !important; } .tn-card * { animation: none !important; }" });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 300));
    const box = await page.$eval(".tn-canvas .tn-card", (el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return { x, y, width, height };
    });
    await page.screenshot({ path: join(OUT, `${slug}.webp`), type: "webp", quality: 86, clip: box });
    console.log(`${slug}.webp`);
  }
} finally {
  await browser.close();
}
