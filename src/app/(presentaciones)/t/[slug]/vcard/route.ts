import { buildCardVCard } from "@/features/digital/tarjetas/card-vcard";
import { getCard, readCardFile } from "@/features/digital/tarjetas/cards";
import { SITE_URL } from "@/features/presentaciones/site";
import { getProfile } from "@/features/presentaciones/tarjetas-nfc/profiles";
import { buildVCard, type VCardPhoto } from "@/features/presentaciones/tarjetas-nfc/vcard";

/*
 * Contacto descargable (vCard 3.0): lo usan «Guardar» y «Guardar en mis contactos». Sin generateStaticParams a propósito:
 * con él Next exige que toda la ruta sea estática y las tarjetas publicadas desde el panel se leen al momento.
 */

async function loadPhoto(photo: string): Promise<VCardPhoto | null> {
  try {
    const response = await fetch(new URL(photo, SITE_URL), { signal: AbortSignal.timeout(5_000) });
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type") ?? "";
    const type = contentType.includes("png") ? "PNG" : contentType.includes("jpeg") || contentType.includes("jpg") ? "JPEG" : null;
    if (!type) return null;
    return { type, base64: Buffer.from(await response.arrayBuffer()).toString("base64") };
  } catch {
    return null;
  }
}

async function vcardFor(slug: Promise<string>): Promise<string | null> {
  "use cache";
  const profile = await getProfile(await slug);
  if (!profile) return null;
  const pageUrl = new URL(`/t/${profile.slug}`, SITE_URL).toString();
  const photo = profile.photo ? await loadPhoto(profile.photo) : null;
  return buildVCard(profile, pageUrl, photo);
}

/** Contacto de una tarjeta publicada desde el panel, con la foto si la hay. */
async function cardVCard(slug: string): Promise<string | null> {
  const card = await getCard(slug);
  if (!card) return null;
  const file = card.photos.foto ? await readCardFile(card.photos.foto) : null;
  const type = file?.type.includes("jpeg") ? "JPEG" : file?.type.includes("png") ? "PNG" : null;
  return buildCardVCard(card.content, new URL(`/t/${card.slug}`, SITE_URL).toString(), file && type ? { type, base64: Buffer.from(file.bytes).toString("base64") } : null);
}

export async function GET(_request: Request, { params }: RouteContext<"/t/[slug]/vcard">) {
  const slug = params.then((p) => p.slug);
  const body = (await vcardFor(slug)) ?? (await cardVCard(await slug));
  if (!body) return new Response("Tarjeta no encontrada", { status: 404 });
  return new Response(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${await slug}.vcf"`,
    },
  });
}
