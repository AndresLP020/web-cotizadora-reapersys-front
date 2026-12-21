"use client";

import { InvitationCanvas } from "./canvas";
import { getTemplate } from "./catalog";
import { getGalaTemplate } from "./gala/catalog";

/** Una plantilla (fiesta o gala) con sus textos de ejemplo, ajustada al alto y ancho disponibles. */
export function TemplateDemo({ slug }: { slug: string }) {
  const party = getTemplate(slug);
  if (party) {
    const { Component } = party;
    return (
      <InvitationCanvas fit="contain" label={`Demo de la invitación ${party.style}`}>
        <Component content={party.sample} />
      </InvitationCanvas>
    );
  }
  const gala = getGalaTemplate(slug);
  if (!gala) return null;
  const { Component } = gala;
  return (
    <InvitationCanvas fit="contain" label={`Demo de la invitación ${gala.name}`}>
      <Component content={gala.sample} />
    </InvitationCanvas>
  );
}
