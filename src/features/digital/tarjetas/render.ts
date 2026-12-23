/*
 * Convierte una cara de la tarjeta (el mismo componente de la vista previa) en imagen, en el navegador y sin librerías:
 * SVG con <foreignObject>, las reglas de tarjetas.css y las tipografías incrustadas → <canvas>. Con eso se arman el
 * archivo de impresión (PNG y PDF a 300 dpi con sangrado) y la imagen para compartir.
 */

export const TRIM_MM = { width: 85.6, height: 54 };
export const BLEED_MM = 3;
/** Margen de seguridad hacia adentro del corte. */
export const SAFE_MM = 3;
export const DPI = 300;
const px = (mm: number) => Math.round((mm / 25.4) * DPI);
/** Medidas del archivo: corte y total con sangrado. */
export const PRINT_PX = { trimWidth: px(TRIM_MM.width), trimHeight: px(TRIM_MM.height), bleed: px(BLEED_MM) };
const FULL = { width: PRINT_PX.trimWidth + PRINT_PX.bleed * 2, height: PRINT_PX.trimHeight + PRINT_PX.bleed * 2 };

const dataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("No se pudo leer el archivo."));
    reader.readAsDataURL(blob);
  });

const fontCache = new Map<string, Promise<string>>();
function fontData(url: string): Promise<string> {
  let data = fontCache.get(url);
  if (!data) {
    data = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error("No se pudo cargar una tipografía.");
      return dataUrl(await r.blob());
    });
    data.catch(() => fontCache.delete(url));
    fontCache.set(url, data);
  }
  return data;
}

/** ¿El rango «U+0-FF, U+131» de una @font-face cubre alguna letra del texto? */
function covers(range: string, codes: Set<number>): boolean {
  if (!range) return true;
  const spans = range.split(",").map((part) => {
    const [from, to] = part.trim().replace(/^u\+/i, "").split("-");
    return [parseInt(from!.replace(/\?/g, "0"), 16), parseInt((to ?? from!).replace(/\?/g, "f"), 16)] as const;
  });
  return [...codes].some((code) => spans.some(([from, to]) => code >= from && code <= to));
}

function* allRules(rules: CSSRuleList): Generator<CSSRule> {
  for (const rule of rules) {
    yield rule;
    if ("cssRules" in rule && !(rule instanceof CSSStyleRule)) yield* allRules((rule as CSSGroupingRule).cssRules);
  }
}

/** Reglas que necesita la tarjeta: el reset de .tn-root y las tipografías que usa, incrustadas. */
async function stylesFor(card: HTMLElement): Promise<string> {
  const families = new Set<string>();
  for (const el of [card, ...card.querySelectorAll("*")]) {
    for (const name of getComputedStyle(el).fontFamily.split(",")) families.add(name.trim().replace(/^["']|["']$/g, ""));
  }
  // Mayúsculas y minúsculas: el texto puede cambiar con text-transform.
  const text = card.textContent ?? "";
  const codes = new Set([...`${text}${text.toLocaleUpperCase("es-MX")}`].map((c) => c.codePointAt(0)!));
  const styles: string[] = [];
  const fonts: Promise<string>[] = [];
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // Hoja de otro origen (extensiones del navegador).
    }
    for (const rule of allRules(rules)) {
      if (rule instanceof CSSStyleRule && rule.selectorText.includes(".tn-root")) styles.push(rule.cssText);
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const family = rule.style.getPropertyValue("font-family").replace(/^["']|["']$/g, "");
      const src = rule.style.getPropertyValue("src");
      const url = /url\(["']?([^"')]+)["']?\)/.exec(src)?.[1];
      if (!families.has(family) || !covers(rule.style.getPropertyValue("unicode-range"), codes)) continue;
      if (!url) {
        // Fuente de respaldo local() con métricas ajustadas.
        styles.push(rule.cssText);
        continue;
      }
      const absolute = new URL(url, sheet.href ?? document.baseURI).href;
      fonts.push(fontData(absolute).then((data) => rule.cssText.replace(/url\([^)]*\)/, `url("${data}")`)));
    }
  }
  return [...(await Promise.all(fonts)), ...styles, "* { animation: none !important; transition: none !important; }"].join("\n");
}

/** Pinta la cara de la tarjeta (elemento .tn-card) al tamaño pedido, sin esquinas redondeadas ni sombra. */
async function renderCard(card: HTMLElement, width: number, height: number): Promise<HTMLCanvasElement> {
  const clone = card.cloneNode(true) as HTMLElement;
  const computed = getComputedStyle(card);
  // Las variables de las tipografías se declaran más arriba en la página: se copian a la tarjeta.
  for (const name of new Set(card.outerHTML.match(/--tnf-[a-z-]+/g) ?? [])) clone.style.setProperty(name, computed.getPropertyValue(name));
  // Se maqueta a su tamaño de diseño y se amplía como vector: los renglones cortan igual que en la vista previa.
  clone.style.setProperty("--u", "1px");
  clone.style.borderRadius = "0";
  clone.style.boxShadow = "none";
  const body = document.createElement("div");
  body.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  const style = document.createElement("style");
  style.textContent = await stylesFor(card);
  body.append(style, clone);
  const markup = new XMLSerializer().serializeToString(body);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 460 290" preserveAspectRatio="none"><foreignObject width="460" height="290">${markup}</foreignObject></svg>`;
  const image = new Image();
  image.src = await dataUrl(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0, width, height);
  if (/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)) {
    // Safari pinta la primera vez sin las tipografías incrustadas.
    await new Promise((r) => setTimeout(r, 250));
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
  }
  return canvas;
}

/**
 * Cara lista para imprenta: la tarjeta exacta en su medida de corte y, alrededor, 3 mm de sangrado que prolongan el
 * color de sus orillas (así un corte movido no deja un filo blanco).
 */
export async function renderPrintFace(card: HTMLElement): Promise<HTMLCanvasElement> {
  const { trimWidth: w, trimHeight: h, bleed: b } = PRINT_PX;
  const face = await renderCard(card, w, h);
  const canvas = document.createElement("canvas");
  canvas.width = FULL.width;
  canvas.height = FULL.height;
  const c = canvas.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  // El color se toma un poco adentro: un filete de 1 px en la orilla no debe volverse una franja en el sangrado.
  const inside = 4;
  // [origen, tamaño, destino, tamaño] de cada franja: antes del corte, la tarjeta y después del corte.
  const bands = (size: number) => [[inside, 1, 0, b], [0, size, b, size], [size - 1 - inside, 1, b + size, b]] as const;
  for (const [sx, sw, dx, dw] of bands(w)) for (const [sy, sh, dy, dh] of bands(h)) c.drawImage(face, sx, sy, sw, sh, dx, dy, dw, dh);
  return canvas;
}

/** Imagen para compartir (1200×630): el frente de la tarjeta sobre el color de su diseño. */
export async function renderShareImage(card: HTMLElement, background: string): Promise<Blob> {
  const width = 820;
  const height = Math.round((width * 290) / 460);
  const face = await renderCard(card, width, height);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const c = canvas.getContext("2d")!;
  c.fillStyle = background;
  c.fillRect(0, 0, 1200, 630);
  const [x, y] = [(1200 - width) / 2, (630 - height) / 2];
  const shape = new Path2D();
  shape.roundRect(x, y, width, height, (18 * width) / 460);
  c.save();
  c.shadowColor = "rgba(0,0,0,.35)";
  c.shadowBlur = 50;
  c.shadowOffsetY = 22;
  c.fill(shape);
  c.restore();
  c.clip(shape);
  c.drawImage(face, x, y);
  return toPng(canvas);
}

const toPng = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No se pudo generar la imagen."))), "image/png"));

/* ------------------------------------------------------------------ PNG con su resolución */

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

/** PNG que declara 300 dpi (bloque pHYs, después del IHDR): los programas de imprenta lo abren en su medida real. */
export async function printPng(canvas: HTMLCanvasElement): Promise<Blob> {
  const source = new Uint8Array(await (await toPng(canvas)).arrayBuffer());
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  const perMeter = Math.round(DPI / 0.0254);
  view.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // pHYs
  view.setUint32(8, perMeter);
  view.setUint32(12, perMeter);
  chunk[16] = 1;
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  const header = 8 + 25; // firma + IHDR
  return new Blob([source.slice(0, header), chunk, source.slice(header)], { type: "image/png" });
}

/* ------------------------------------------------------------------ PDF */

async function deflate(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
}

/** PDF de dos páginas (frente y reverso) en medida real, con sus cajas de corte (TrimBox) y sangrado (BleedBox). */
export async function printPdf(faces: HTMLCanvasElement[]): Promise<Blob> {
  const pt = (mm: number) => ((mm / 25.4) * 72).toFixed(3);
  const [width, height] = [pt(TRIM_MM.width + BLEED_MM * 2), pt(TRIM_MM.height + BLEED_MM * 2)];
  const trim = `${pt(BLEED_MM)} ${pt(BLEED_MM)} ${pt(BLEED_MM + TRIM_MM.width)} ${pt(BLEED_MM + TRIM_MM.height)}`;
  const encoder = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (body: string, stream?: Uint8Array<ArrayBuffer>) => {
    offsets.push(length);
    push(`${offsets.length} 0 obj\n${stream ? body.replace("%L", String(stream.length)) : body}\n`);
    if (stream) {
      push("stream\n");
      push(stream);
      push("\nendstream\n");
    }
    push("endobj\n");
  };
  push("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object(`<< /Type /Pages /Count ${faces.length} /Kids [${faces.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  for (const [i, canvas] of faces.entries()) {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    const rgb = new Uint8Array((data.length / 4) * 3);
    for (let from = 0, to = 0; from < data.length; from += 4) {
      rgb[to++] = data[from]!;
      rgb[to++] = data[from + 1]!;
      rgb[to++] = data[from + 2]!;
    }
    const first = 3 + i * 3;
    object(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /BleedBox [0 0 ${width} ${height}] /TrimBox [${trim}] /Contents ${first + 1} 0 R /Resources << /XObject << /Cara ${first + 2} 0 R >> >> >>`,
    );
    object("<< /Length %L >>", encoder.encode(`q ${width} 0 0 ${height} 0 0 cm /Cara Do Q`));
    object(
      `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length %L >>`,
      await deflate(rgb),
    );
  }
  const xref = length;
  push(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
