import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { CardOwnerEditor } from "@/features/digital/tarjetas/card-owner-editor";

export const metadata: Metadata = {
  title: "Edita tu tarjeta",
  robots: { index: false, follow: false },
  // La clave va en la URL: no se envía como «referer» a otros sitios.
  referrer: "no-referrer",
};

/** Enlace privado (clave en la URL): no se valida como navegación instantánea. */
export const instant = false;

export default function EditCardPage({ params }: PageProps<"/t/[slug]/editar">) {
  return (
    <section className="bg-paper pt-28 pb-24 sm:pt-32">
      <Container>
        <Suspense fallback={<div className="h-96" />}>
          <Editor params={params} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Editor({ params }: { params: PageProps<"/t/[slug]/editar">["params"] }) {
  return <CardOwnerEditor slug={(await params).slug} />;
}
