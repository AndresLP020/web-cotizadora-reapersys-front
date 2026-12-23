"use client";

import { Eye } from "lucide-react";
import { Suspense, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { PhoneMockup } from "../phone-mockup";
import { cardFontsClassName } from "./fonts";
import { downloadPreviewVCard } from "./save-contact";
import type { CardContent, CardPhotos, CardSlug } from "./types";
import { CardFace, CardPage } from "./views";

interface Props {
  slug: CardSlug;
  content: CardContent;
  photos: CardPhotos;
}

/** Vista previa en vivo: frente, reverso y la página en el celular (con «Simular toque NFC»). */
function Preview({ slug, content, photos }: Props) {
  const [view, setView] = useState<"card" | "page">("card");
  return (
    <div className={cardFontsClassName}>
      <div role="group" aria-label="Qué se muestra" className="mx-auto flex w-fit rounded-full bg-white/8 p-1">
        {(["card", "page"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => setView(value)}
            className={cn("h-10 rounded-full px-5 text-sm font-semibold", view === value ? "bg-nfc text-on-nfc" : "text-night-muted hover:text-night-text")}
          >
            {value === "card" ? "Tarjeta" : "Página"}
          </button>
        ))}
      </div>
      <Suspense fallback={<div className="h-96" />}>
        {view === "card" ? (
          <div className="mx-auto mt-6 max-w-[380px] space-y-5">
            {(["front", "back"] as const).map((side) => (
              <figure key={side}>
                <figcaption className="mb-2 text-xs font-semibold text-night-muted">{side === "front" ? "Frente" : "Reverso"}</figcaption>
                <CardFace slug={slug} content={content} side={side} shadow />
              </figure>
            ))}
          </div>
        ) : (
          <PhoneMockup width={300} interactive label="Vista previa de tu página de contacto" className="mx-auto mt-6">
            <div className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none]">
              <CardPage slug={slug} content={content} photos={photos} cover sample onSave={() => void downloadPreviewVCard(content, photos.foto)} />
            </div>
          </PhoneMockup>
        )}
      </Suspense>
    </div>
  );
}

/** En escritorio acompaña al formulario; en el celular se abre con un botón fijo. */
export function CardPreview(props: Props) {
  return (
    <>
      <aside aria-label="Vista previa" className="rounded-[28px] bg-nfc-panel p-6 text-night-text max-lg:hidden lg:sticky lg:top-24 lg:self-start">
        <Preview {...props} />
      </aside>
      <Dialog>
        <DialogTrigger className="fixed right-4 bottom-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-nfc-panel px-5 text-sm font-semibold text-night-text shadow-xl lg:hidden">
          <Eye className="size-4" aria-hidden />
          Vista previa
        </DialogTrigger>
        <DialogContent className="max-h-[94dvh] overflow-y-auto bg-nfc-panel px-4 text-night-text sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Vista previa</DialogTitle>
            <DialogDescription className="sr-only">Tu tarjeta y su página con los datos que llevas.</DialogDescription>
          </DialogHeader>
          <Preview {...props} />
        </DialogContent>
      </Dialog>
    </>
  );
}
