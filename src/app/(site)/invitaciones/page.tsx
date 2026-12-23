import { ArrowDown, CalendarCheck, Check, MessageCircle, Palette, PenLine, Users } from "lucide-react";
import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { CtaBanner } from "@/features/marketing/cta-banner";
import { outlineOnNavy, PageHero } from "@/features/marketing/page-hero";
import { invitationFontsClassName } from "@/features/presentaciones/invitaciones/plantillas/fonts";
import { TemplateGallery } from "@/features/presentaciones/invitaciones/plantillas/template-gallery";
import { formatMoney } from "@/lib/format";
import { getInvitationMonthlyCents } from "@/services/invitation-pricing";

export const metadata: Metadata = {
  title: "Invitaciones digitales",
  description:
    "Invitaciones digitales animadas: 33 diseños para bodas, XV años, bautizos, presentaciones, cumpleaños y fiestas. Compártelas por WhatsApp y recibe confirmaciones de asistencia.",
  alternates: { canonical: "/invitaciones" },
};

const steps = [
  { icon: Palette, title: "Elige un diseño", text: "33 diseños animados: bodas, XV años, bautizos, presentaciones, cumpleaños de gala y fiestas." },
  { icon: PenLine, title: "Escribe los datos", text: "Nombre, fecha, hora, lugar y color. La vista previa cambia al momento mientras escribes." },
  { icon: MessageCircle, title: "Compártela", text: "Confirmamos tu pago por WhatsApp, activamos tu enlace y tu código QR, y la mandas a todos tus invitados." },
];

const includes = [
  { icon: CalendarCheck, text: "Confirmación de asistencia con número de acompañantes" },
  { icon: Users, text: "Tu panel privado con la lista de invitados y exportación a Excel (CSV)" },
  { icon: MessageCircle, text: "Botones para agregar al calendario y llegar con Google Maps" },
  { icon: Check, text: "Se ve bien en cualquier celular, con animaciones fluidas" },
];

export default async function InvitationsPage() {
  const monthlyCents = await getInvitationMonthlyCents();
  return (
    <>
      <PageHero
        eyebrow="Invitaciones digitales"
        title="Invitaciones animadas para tu evento"
        description="Elige un diseño, escribe los datos de tu evento y compártelo por WhatsApp. Tus invitados confirman su asistencia desde el mismo enlace y tú ves la lista al momento."
        image="/images/backgrounds/night-offices.webp"
      >
        {monthlyCents !== null && (
          <p className="mb-6 text-lg text-white">
            <strong className="font-heading text-2xl font-semibold">{formatMoney(monthlyCents)} MXN</strong> al mes, solo hasta el día de tu evento
          </p>
        )}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild variant="brand" size="xl">
            <a href="#disenos">
              Ver los diseños
              <ArrowDown data-icon="inline-end" />
            </a>
          </Button>
          <Button asChild variant="outline" size="xl" className={outlineOnNavy}>
            <a href="#como-funciona">Cómo funciona</a>
          </Button>
        </div>
      </PageHero>

      <Section id="como-funciona" aria-labelledby="como-funciona-title" tone="tint" className="scroll-mt-20">
        <SectionHeading id="como-funciona-title" eyebrow="Cómo funciona" title="Fácil y sin instalar nada" align="center" />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.06}>
              <li className="h-full rounded-2xl border border-border bg-card p-6 shadow-card">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-sky text-royal">
                    <step.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold text-navy">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-foreground-secondary">{step.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </Section>

      <section id="disenos" aria-labelledby="disenos-title" className="scroll-mt-20 bg-tint-alt py-20 sm:py-28">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="disenos-title"
            eyebrow="Diseños"
            title="Elige tu invitación"
            description="Toca «Ver demo» para abrirla a pantalla completa, o «Usar esta» para personalizarla."
          />
          <div className={`mt-12 ${invitationFontsClassName}`}>
            <TemplateGallery />
          </div>
        </div>
      </section>

      <Section aria-labelledby="incluye-title" tone="tint">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <SectionHeading id="incluye-title" eyebrow="Incluye" title="Más que una imagen bonita" description="Cada invitación es una página con todo lo que tus invitados necesitan." />
          <ul className="grid gap-4 sm:grid-cols-2">
            {includes.map((item) => (
              <li key={item.text} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
                <item.icon className="mt-0.5 size-5 shrink-0 text-royal" aria-hidden />
                <span className="text-foreground-secondary">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBanner />
    </>
  );
}
