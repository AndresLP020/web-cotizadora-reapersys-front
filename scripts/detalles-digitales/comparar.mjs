/**
 * Compara los detalles digitales del sitio con sus archivos de referencia, píxel por píxel, en varios momentos de la
 * animación: portada, sorpresa abierta (a 1.5 s, 4 s, 8 s y 15 s), la carta de Galaxia de amor y la escena final de
 * Flores moradas. Para que ambos lados muestren el mismo instante, se pausan todas las animaciones y se llevan al
 * mismo tiempo (Web Animations API). Además prueba «Ver de nuevo»: la portada vuelve y la sorpresa se puede reabrir.
 *
 * Uso (con `npm run dev` en marcha): node scripts/detalles-digitales/comparar.mjs
 * Variables: BASE_URL (http://localhost:3000), CHROME_PATH, OUT_DIR (guarda las capturas), SIZES (p. ej. "390x844,375x812,1440x900").
 * Las referencias se sirven por HTTP local (las tipografías de Google no cargan desde file://). Termina con código 1 si
 * algún momento difiere en más del 0.5 % de los píxeles a 390×844 (en otros tamaños solo guarda capturas).
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = dirname(fileURLToPath(import.meta.url));
const REFS = join(HERE, "referencias");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME =
  process.env.CHROME_PATH ?? (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome-stable");
const OUT = process.env.OUT_DIR ?? null;
const SIZES = (process.env.SIZES ?? "390x844").split(",").map((s) => s.split("x").map(Number));
/** Diferencia mínima (luminancia, 0–255) para contar un píxel como distinto: por debajo es antialiasing. */
const THRESHOLD = 40;
const MAX_DIFF = 0.005;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const DESIGNS = [
  { slug: "jardin-de-luz", ref: "flores-amarillas/1-jardin-de-luz.html" },
  { slug: "ramo-que-se-arma", ref: "flores-amarillas/2-ramo-que-se-arma.html" },
  { slug: "codigo-que-florece", ref: "flores-amarillas/3-codigo-que-florece.html" },
  { slug: "universo-de-frases", ref: "flores-amarillas/4-universo-de-frases.html" },
  { slug: "corazon-de-estrellas", ref: "virales/1-corazon-de-estrellas.html" },
  { slug: "galaxia-de-amor", ref: "virales/2-galaxia-de-amor-dia-de-la-novia.html", letter: true },
  { slug: "ramo-de-flores-moradas", ref: "virales/3-ramo-de-flores-moradas.html", loading: true },
];
const OPEN_TIMES = [1500, 4000, 8000, 15000];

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
if (OUT) mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--font-render-hinting=none"],
  protocolTimeout: 180_000,
});

/** Lleva todas las animaciones (CSS) al mismo instante y las deja pausadas. */
const freezeAt = (page, ms) =>
  page.evaluate((t) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = t;
    }
  }, ms);
const resume = (page) => page.evaluate(() => document.getAnimations().forEach((a) => a.play()));
/** Toca el botón visible cuyo texto empieza con alguno de los dados (los mismos en la referencia y en el sitio). */
const tap = async (page, texts) => {
  const ok = await page.evaluate((list) => {
    const b = [...document.querySelectorAll("button")].find((el) => list.some((t) => el.textContent.trim().startsWith(t)) && el.getClientRects().length > 0);
    b?.click();
    return Boolean(b);
  }, texts);
  if (!ok) throw new Error(`No se encontró el botón «${texts.join(" / ")}»`);
};
const OPEN = ["TOCA AQUÍ", "Recibir mi ramo", "▶ Ejecutar", "Ábreme", "VIAJAR", "Para el amor de mi vida"];

async function openPage(url, [w, h], isApp) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  // Mismo «azar» en ambos lados (contador de Flores moradas).
  await page.evaluateOnNewDocument(() => {
    let s = 42;
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  });
  await page.goto(url, { waitUntil: "networkidle0", timeout: 120_000 });
  if (isApp) {
    // Demo a pantalla completa: sin la barra superior ni el indicador de Next en desarrollo.
    await page.addStyleTag({ content: "main > div:first-child { display: none !important; } nextjs-portal { display: none !important; }" });
    await page.waitForSelector(".ddt-root", { timeout: 60_000 });
  }
  await page.evaluate(() => document.fonts.ready);
  await wait(800);
  return page;
}

/** Recorre los momentos de un diseño y devuelve sus capturas (base64), en orden. */
async function moments(page, d) {
  const shots = [];
  const shot = async (name) => shots.push({ name, png: await page.screenshot({ encoding: "base64" }) });
  await freezeAt(page, 1200);
  await shot("portada");
  await resume(page);
  if (d.slug === "ramo-de-flores-moradas") await page.evaluate(() => document.querySelector("button")?.click());
  else await tap(page, OPEN);
  if (d.loading) {
    // Carga de 0 a 100 % con su intervalo; luego la escena.
    await page.waitForFunction(() => document.body.innerText.includes("Cargando tu ramo"), { timeout: 5_000 });
    await page.waitForFunction(() => !document.body.innerText.includes("Cargando tu ramo"), { timeout: 20_000 });
  }
  await wait(100);
  for (const t of OPEN_TIMES) {
    await freezeAt(page, t);
    await shot(`abierto-${t / 1000}s`);
  }
  await resume(page);
  if (d.letter) {
    await tap(page, ["Leer mi carta"]);
    await wait(100);
    await freezeAt(page, 1500);
    await shot("carta");
    await resume(page);
    await tap(page, ["Ver de nuevo"]);
  } else {
    await tap(page, ["VER DE NUEVO", "Ver de nuevo", "Armarlo otra vez", "↻ volver a ejecutar"]);
  }
  await wait(300);
  await freezeAt(page, 1200);
  await shot("de-nuevo");
  return shots;
}

async function compare(page, a, b) {
  return page.evaluate(
    async (x, y, threshold) => {
      const load = async (b64) => createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const [ia, ib] = await Promise.all([load(x), load(y)]);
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
        const lum = 0.299 * Math.abs(da[k] - db[k]) + 0.587 * Math.abs(da[k + 1] - db[k + 1]) + 0.114 * Math.abs(da[k + 2] - db[k + 2]);
        if (lum > threshold) d++;
      }
      return d / (w * h);
    },
    a,
    b,
    THRESHOLD,
  );
}

let failed = 0;
try {
  for (const size of SIZES) {
    const tag = `${size[0]}x${size[1]}`;
    const exact = size[0] === 390 && size[1] === 844;
    for (const d of DESIGNS) {
      const app = await openPage(`${BASE}/detalles-digitales/demo/${d.slug}?textos=referencia`, size, true);
      const appShots = await moments(app, d);
      await app.close();
      const ref = await openPage(`${refBase}/${d.ref}`, size, false);
      const refShots = await moments(ref, d);
      const results = [];
      for (let i = 0; i < appShots.length; i++) {
        const ratio = await compare(ref, appShots[i].png, refShots[i].png);
        results.push(`${appShots[i].name} ${(ratio * 100).toFixed(2)} %`);
        if (exact && ratio > MAX_DIFF) failed++;
        if (OUT) {
          writeFileSync(join(OUT, `${tag}-${d.slug}-${appShots[i].name}-sitio.png`), Buffer.from(appShots[i].png, "base64"));
          writeFileSync(join(OUT, `${tag}-${d.slug}-${appShots[i].name}-referencia.png`), Buffer.from(refShots[i].png, "base64"));
        }
      }
      await ref.close();
      console.log(`${tag} ${d.slug}: ${results.join(" · ")}`);
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (failed) {
  console.error(`${failed} momentos difieren más de ${MAX_DIFF * 100} %.`);
  process.exit(1);
}
console.log("Todos los detalles coinciden con sus referencias.");
