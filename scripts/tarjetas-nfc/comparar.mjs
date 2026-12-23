/**
 * Compara los 35 diseños (16 estándar y 19 Premium) de tarjetas NFC con sus archivos aprobados, píxel por píxel, sobre el lienzo de 970×844 (frente,
 * reverso y página) y en varios momentos: portada, animación de entrada, página terminada, aviso de contacto guardado y
 * «Ver de nuevo». Para que ambos lados muestren el mismo instante se pausan todas las animaciones y se llevan al mismo
 * tiempo (Web Animations API).
 *
 * Uso (con `npm run dev` o `npm start` en marcha): node scripts/tarjetas-nfc/comparar.mjs [slug…]
 * Variables: BASE_URL (http://localhost:3000), CHROME_PATH, OUT_DIR (guarda las capturas que difieren; todas con ALL=1),
 * PARALLEL (3). Las referencias se sirven por HTTP local y cargan sus tipografías de Google (necesita internet).
 * Termina con código 1 si algún momento difiere en más del 0.5 % de los píxeles.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const REFS = join(dirname(fileURLToPath(import.meta.url)), "referencias");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME =
  process.env.CHROME_PATH ?? (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome-stable");
const OUT = process.env.OUT_DIR ?? null;
const THRESHOLD = 40;
const MAX_DIFF = 0.005;
const PARALLEL = Number(process.env.PARALLEL ?? 3);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const DESIGNS = [
  ["ejecutivo-negro-y-oro", "profesionales/01-ejecutivo-negro-y-oro.html"],
  ["barberia", "profesionales/02-barberia.html"],
  ["cafeteria", "profesionales/03-cafeteria.html"],
  ["boutique", "profesionales/04-boutique.html"],
  ["creativo-holografico", "profesionales/05-creativo-holografico.html"],
  ["consultorio-medico", "profesionales/06-consultorio-medico.html"],
  ["taqueria", "pymes/07-taqueria.html"],
  ["abarrotes", "pymes/08-abarrotes.html"],
  ["polleria", "pymes/09-polleria.html"],
  ["carniceria", "pymes/10-carniceria.html"],
  ["panaderia", "pymes/11-panaderia.html"],
  ["tortilleria", "pymes/12-tortilleria.html"],
  ["fruteria", "pymes/13-fruteria.html"],
  ["ferreteria", "pymes/14-ferreteria.html"],
  ["papeleria", "pymes/15-papeleria.html"],
  ["taller-mecanico", "pymes/16-taller-mecanico.html"],
  ["corporativo-circuito", "premium/corporativo/17-corporativo-circuito.html"],
  ["corporativo-titanio", "premium/corporativo/18-corporativo-titanio.html"],
  ["corporativo-red-de-datos", "premium/corporativo/19-corporativo-red-de-datos.html"],
  ["floreria", "premium/eventos-y-servicios/20-floreria.html"],
  ["decoracion-de-eventos", "premium/eventos-y-servicios/21-decoracion-de-eventos.html"],
  ["servicio-de-meseros", "premium/eventos-y-servicios/22-servicio-de-meseros.html"],
  ["inmobiliaria-de-lujo", "premium/exclusivos/23-inmobiliaria-de-lujo.html"],
  ["spa-y-bienestar", "premium/exclusivos/24-spa-y-bienestar.html"],
  ["joyeria", "premium/exclusivos/25-joyeria.html"],
  ["taqueria-premium", "premium/negocios/26-taqueria.html"],
  ["abarrotes-premium", "premium/negocios/27-abarrotes.html"],
  ["polleria-premium", "premium/negocios/28-polleria.html"],
  ["carniceria-premium", "premium/negocios/29-carniceria.html"],
  ["panaderia-premium", "premium/negocios/30-panaderia.html"],
  ["tortilleria-premium", "premium/negocios/31-tortilleria.html"],
  ["fruteria-premium", "premium/negocios/32-fruteria.html"],
  ["ferreteria-premium", "premium/negocios/33-ferreteria.html"],
  ["papeleria-premium", "premium/negocios/34-papeleria.html"],
  ["taller-mecanico-premium", "premium/negocios/35-taller-mecanico.html"],
];
const wanted = process.argv.slice(2);
const queue = DESIGNS.filter(([slug]) => wanted.length === 0 || wanted.includes(slug));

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
/** Cada diseño usa su propio navegador: con muchas pestañas en uno solo, las que quedan detrás dejan de pintar y se atoran. */
const launch = () =>
  puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--font-render-hinting=none", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-background-timer-throttling"],
    protocolTimeout: 40_000,
  });

const freezeAt = (page, ms) =>
  page.evaluate(async (t) => {
    // Dos veces y con cuadros de por medio: que el compositor suelte la animación en curso y pinte el instante pausado.
    for (let pass = 0; pass < 2; pass++) {
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = t + 1 - pass;
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
  }, ms);
const tap = async (page, text) => {
  const ok = await page.evaluate((t) => {
    const b = [...document.querySelectorAll("button")].find((el) => `${el.textContent} ${el.getAttribute("aria-label") ?? ""}`.toLowerCase().includes(t));
    b?.click();
    return Boolean(b);
  }, text);
  if (!ok) throw new Error(`No se encontró el botón «${text}»`);
  await wait(60);
};

async function open(browser, url, app) {
  const page = await browser.newPage();
  await page.setViewport({ width: 970, height: 844 });
  await page.goto(url, { waitUntil: "load", timeout: 40_000 });
  if (app) {
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForSelector(".tn-canvas button");
  }
  await page.evaluate(() => document.fonts.ready);
  await wait(300);
  return page;
}

const ENTRANCE = [250, 700, 1300, 2000, 6000];
async function moments(page) {
  const shots = [];
  const shot = async (name) => shots.push({ name, png: await page.screenshot({ encoding: "base64" }) });
  await freezeAt(page, 900);
  // La primera captura puede traer un cuadro anterior a la pausa: se descarta.
  await page.screenshot({ encoding: "base64" });
  await shot("portada");
  await tap(page, "simular toque nfc");
  // Los textos de la página pueden estrenar un peso de la tipografía.
  await page.evaluate(() => document.fonts.ready);
  await wait(150);
  for (const t of ENTRANCE) {
    await freezeAt(page, t);
    await shot(`entrada-${t}ms`);
  }
  await tap(page, "guardar contacto");
  await freezeAt(page, 6000);
  await shot("guardado");
  await tap(page, "ver de nuevo");
  await freezeAt(page, 900);
  await shot("de-nuevo");
  return shots;
}

const compare = (page, a, b) =>
  page.evaluate(
    async (x, y, threshold) => {
      const load = async (b64) => createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const pixels = (img) => {
        const ctx = new OffscreenCanvas(img.width, img.height).getContext("2d");
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height).data;
      };
      const [da, db] = (await Promise.all([load(x), load(y)])).map(pixels);
      let d = 0;
      for (let k = 0; k < da.length; k += 4) {
        const lum = 0.299 * Math.abs(da[k] - db[k]) + 0.587 * Math.abs(da[k + 1] - db[k + 1]) + 0.114 * Math.abs(da[k + 2] - db[k + 2]);
        if (lum > threshold) d++;
      }
      return d / (da.length / 4);
    },
    a,
    b,
    THRESHOLD,
  );

let failed = 0;
async function check([slug, file]) {
  const [appBrowser, refBrowser] = await Promise.all([launch(), launch()]);
  try {
    const [app, ref] = await Promise.all([open(appBrowser, `${BASE}/tarjetas-nfc/demo/${slug}?textos=referencia`, true), open(refBrowser, `${refBase}/${file}`, false)]);
    const [a, r] = [await moments(app), await moments(ref)];
    const results = [];
    for (let i = 0; i < a.length; i++) {
      const ratio = await compare(ref, a[i].png, r[i].png);
      results.push(`${a[i].name} ${(ratio * 100).toFixed(2)}`);
      if (ratio > MAX_DIFF) failed++;
      if (OUT && (ratio > MAX_DIFF || process.env.ALL)) {
        writeFileSync(join(OUT, `${slug}-${a[i].name}-sitio.png`), Buffer.from(a[i].png, "base64"));
        writeFileSync(join(OUT, `${slug}-${a[i].name}-referencia.png`), Buffer.from(r[i].png, "base64"));
      }
    }
    console.log(`${slug} (%): ${results.join(" · ")}`);
  } finally {
    await Promise.all([appBrowser.close(), refBrowser.close()]);
  }
}
try {
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        await check(next).catch((e) => {
          failed++;
          console.error(`${next[0]}: ${e.message}`);
        });
      }
    }),
  );
} finally {
  server.close();
}
if (failed) {
  console.error(`${failed} momentos difieren más de ${MAX_DIFF * 100} % o fallaron.`);
  process.exit(1);
}
console.log("Los diseños coinciden con sus referencias.");
