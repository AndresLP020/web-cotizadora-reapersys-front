/**
 * Compara las 25 plantillas de gala (con sus datos de ejemplo) contra los HTML de referencia, píxel por píxel.
 *
 *   node scripts/invitaciones-gala/comparar.mjs            (con `npm run dev` corriendo en el puerto 3000)
 *
 * Crea una página temporal (src/app/(presentaciones)/zz-qa-gala) que monta las 25 plantillas a 540×960, la captura con
 * movimiento reducido y el reloj fijo, y la elimina al terminar. Las referencias se sirven por HTTP local (las
 * tipografías de Google no cargan desde file://). Variables: BASE_URL, CHROME_PATH, OUT_DIR (guarda las capturas).
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const REFS = join(HERE, "referencias");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = process.env.CHROME_PATH ?? (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome-stable");
const OUT = process.env.OUT_DIR ?? null;
const QA_DIR = join(ROOT, "src", "app", "(presentaciones)", "zz-qa-gala");
/** Reloj fijo: la cuenta regresiva muestra lo mismo en la referencia y en la plantilla. */
const FIXED_NOW = Date.parse("2027-01-01T12:00:00-06:00");
/** Diferencia mínima (luminancia, 0–255) para contar un píxel como distinto: por debajo es antialiasing. */
const THRESHOLD = 40;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const QA_PAGE = `"use client";
// PÁGINA TEMPORAL creada por scripts/invitaciones-gala/comparar.mjs (se elimina al terminar).
import "@/features/presentaciones/invitaciones/plantillas/base.css";
import { invitationFontsClassName } from "@/features/presentaciones/invitaciones/plantillas/fonts";
import { GALA_TEMPLATES } from "@/features/presentaciones/invitaciones/plantillas/gala/catalog";

export default function Page() {
  return (
    <div className={invitationFontsClassName} style={{ display: "flex", flexWrap: "wrap", gap: 20, padding: 20 }}>
      {GALA_TEMPLATES.map((t) => {
        const { Component } = t;
        return (
          <div key={t.slug} data-qa={t.slug} style={{ width: 540, height: 960, position: "relative" }}>
            <Component content={t.sample} />
          </div>
        );
      })}
    </div>
  );
}
`;

// Referencias en el mismo orden que el catálogo: «1-bodas/1-…» → boda 1.
const refs = readdirSync(REFS)
  .sort()
  .flatMap((cat) => readdirSync(join(REFS, cat)).sort().map((f) => `${cat}/${f}`));

const server = createServer((req, res) => {
  try {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(readFileSync(join(REFS, decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\.\./g, ""))));
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const refBase = `http://127.0.0.1:${server.address().port}`;

mkdirSync(QA_DIR, { recursive: true });
writeFileSync(join(QA_DIR, "page.tsx"), QA_PAGE);
if (OUT) mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--font-render-hinting=none"], protocolTimeout: 180_000 });
const prepare = async (page) => {
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.emulateTimezone("America/Mexico_City");
  await page.evaluateOnNewDocument((t) => {
    Date.now = () => t;
  }, FIXED_NOW);
};

let failed = 0;
try {
  // Plantillas
  const app = await browser.newPage();
  await app.setViewport({ width: 2400, height: 2200 });
  await prepare(app);
  await app.goto(`${BASE}/zz-qa-gala`, { waitUntil: "networkidle0", timeout: 240_000 });
  await app.waitForFunction(() => document.querySelectorAll(".ivg").length === 25, { timeout: 120_000 });
  await app.evaluate(() => document.fonts.ready);
  // El indicador de Next en modo desarrollo («N», abajo a la izquierda) no debe salir en las capturas.
  await app.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await wait(2500);
  const slugs = await app.$$eval("[data-qa]", (els) => els.map((e) => e.dataset.qa));
  if (slugs.length !== refs.length) throw new Error(`Hay ${slugs.length} plantillas y ${refs.length} referencias.`);

  // Primero todas las plantillas y luego las referencias: Chrome congela la pestaña que queda en segundo plano.
  const appShots = [];
  for (const slug of slugs) {
    const el = await app.$(`[data-qa="${slug}"] .ivg`);
    await el.scrollIntoView();
    await wait(150);
    appShots.push(await el.screenshot({ encoding: "base64" }));
  }
  await app.close();

  const ref = await browser.newPage();
  await ref.setViewport({ width: 700, height: 1100 });
  await prepare(ref);

  for (let i = 0; i < slugs.length; i++) {
    const appPng = appShots[i];
    await ref.goto(`${refBase}/${refs[i]}`, { waitUntil: "networkidle0", timeout: 60_000 });
    await ref.evaluate(() => document.fonts.ready);
    await wait(700);
    const refPng = await (await ref.$("body > div")).screenshot({ encoding: "base64" });

    if (OUT) {
      writeFileSync(join(OUT, `${slugs[i]}-plantilla.png`), Buffer.from(appPng, "base64"));
      writeFileSync(join(OUT, `${slugs[i]}-referencia.png`), Buffer.from(refPng, "base64"));
    }
    // Se compara en un lienzo del navegador (sin dependencias de imágenes en Node).
    const { diff, total } = await ref.evaluate(
      async (a, b, threshold) => {
        const load = async (b64) => createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
        const [ia, ib] = await Promise.all([load(a), load(b)]);
        const w = Math.min(ia.width, ib.width);
        const h = Math.min(ia.height, ib.height);
        const px = (img) => {
          const c = new OffscreenCanvas(w, h);
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, w, h).data;
        };
        const da = px(ia);
        const db = px(ib);
        let d = 0;
        for (let k = 0; k < da.length; k += 4) {
          // Luminancia de la diferencia (como ImageChops.difference(...).convert("L") de PIL).
          const lum = 0.299 * Math.abs(da[k] - db[k]) + 0.587 * Math.abs(da[k + 1] - db[k + 1]) + 0.114 * Math.abs(da[k + 2] - db[k + 2]);
          if (lum > threshold) d++;
        }
        return { diff: d, total: w * h };
      },
      appPng,
      refPng,
      THRESHOLD,
    );
    const pct = (100 * diff) / total;
    // Menos de 0.01 %: ruido de antialiasing.
    const ok = pct < 0.01;
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${slugs[i].padEnd(36)} ${pct.toFixed(2)} %`);
  }
} finally {
  await browser.close();
  server.close();
  rmSync(QA_DIR, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} plantilla(s) distinta(s) de su referencia.` : "\nLas 25 plantillas son idénticas a sus referencias.");
process.exitCode = failed ? 1 : 0;
