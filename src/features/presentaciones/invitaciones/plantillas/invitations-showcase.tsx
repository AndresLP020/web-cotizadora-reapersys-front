"use client";

import { InvitationCanvas } from "./canvas";
import { getTemplate } from "./catalog";

/** Abanico de tres invitaciones animadas (decorativo) para la tarjeta del inicio. */
export function InvitationsShowcase() {
  const items = [
    { slug: "infantil", className: "left-[6%] top-[46px] -rotate-8 w-[150px] sm:w-[170px]" },
    { slug: "formal-gala", className: "left-1/2 top-[18px] z-10 -translate-x-1/2 w-[170px] sm:w-[190px]" },
    { slug: "neon-retro", className: "right-[6%] top-[46px] rotate-8 w-[150px] sm:w-[170px]" },
  ];
  return (
    <div aria-hidden className="relative h-full">
      {items.map(({ slug, className }) => {
        const t = getTemplate(slug)!;
        const { Component } = t;
        return (
          <div key={slug} className={`absolute overflow-hidden rounded-[16px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10 ${className}`}>
            <InvitationCanvas>
              <Component content={t.sample} />
            </InvitationCanvas>
          </div>
        );
      })}
    </div>
  );
}
