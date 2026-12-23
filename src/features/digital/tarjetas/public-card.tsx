"use client";

import { Suspense, useEffect } from "react";
import type { PublicCard } from "./cards";
import { sendVisit } from "./cards-client";
import { CardPage } from "./views";

/** Abre el contacto (.vcf): el celular ofrece agregarlo a la agenda y la página se queda donde estaba. */
function openVCard(slug: string) {
  const link = document.createElement("a");
  link.href = `/t/${slug}/vcard`;
  document.body.append(link);
  link.click();
  link.remove();
}

/** Página de contacto publicada (/t/[slug]): empieza en la animación de entrada, sin la portada de la demo. */
export function PublicCardView({ card, photos }: { card: PublicCard; photos: PublicCard["photos"] }) {
  useEffect(() => {
    // El chip lleva /t/[slug]?nfc: así se distingue un toque de la tarjeta de un enlace compartido.
    const timer = setTimeout(() => sendVisit(card.slug, new URLSearchParams(window.location.search).has("nfc") ? "nfc" : "link"), 0);
    return () => clearTimeout(timer);
  }, [card.slug]);
  return (
    <Suspense>
      <CardPage slug={card.design} content={card.content} photos={photos} fullscreen onSave={() => openVCard(card.slug)} />
    </Suspense>
  );
}
