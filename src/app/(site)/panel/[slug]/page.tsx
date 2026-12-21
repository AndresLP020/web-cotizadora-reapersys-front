import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { HostPanel } from "@/features/presentaciones/invitaciones/host-panel";

export const metadata: Metadata = {
  title: "Panel de confirmaciones",
  robots: { index: false, follow: false },
  // La clave va en la URL: no se envía como «referer» a otros sitios.
  referrer: "no-referrer",
};

/** Panel privado (clave en la URL): no se valida como navegación instantánea. */
export const instant = false;

export default function HostPanelPage({ params }: PageProps<"/panel/[slug]">) {
  return (
    <section className="bg-tint pt-28 pb-20 sm:pt-32">
      <Container>
        <Suspense fallback={<div className="h-96" />}>
          <Panel params={params} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Panel({ params }: { params: PageProps<"/panel/[slug]">["params"] }) {
  const { slug } = await params;
  return <HostPanel slug={slug} />;
}
