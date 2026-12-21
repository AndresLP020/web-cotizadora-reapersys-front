import { ArrowRight, BadgeDollarSign, Calculator, Cpu, Headset, MessageCircle, Nfc, Phone, UserPlus } from "lucide-react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { LogoMark } from "@/features/presentaciones/logo";
import { FacebookIcon, InstagramIcon } from "@/components/brand/social-icons";
import { mainSite } from "@/features/presentaciones/site";
import { inter, jetbrainsMono } from "./fonts";
import {
  CodePost,
  DashboardPost,
  GiftIllustration,
  HeroScene,
  NfcIllustration,
  NfcPost,
  OrderPost,
  PosIllustration,
  ShopIllustration,
  TerminalPost,
  TicketPost,
  WebIllustration,
} from "./illustrations";
import type { ServicePrices } from "./prices";
import { initials, quoteLink, whatsappLink, type NfcProfile } from "./profiles";
import { ShareButton } from "./share-button";
import "./nfc-profile.css";

/** Enlace a otro sitio: siempre en pestaña nueva y sin referrer. */
function External({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

const WhatsAppIcon = MessageCircle;

export function NfcProfilePage({ profile, prices }: { profile: NfcProfile; prices: ServicePrices }) {
  const vcardHref = `/t/${profile.slug}/vcard`;
  const whatsapp = whatsappLink(profile);
  const whatsappQuote = whatsappLink(profile, `Hola ${profile.givenName}, quiero una cotización`);
  const quoteHref = quoteLink(profile);
  const quoteHost = new URL(profile.quoteUrl).host;

  const actions: { key: string; label: string; href: string; external: boolean; icon: ReactNode }[] = [
    ...(whatsapp ? [{ key: "wa", label: "WhatsApp", href: whatsapp, external: false, icon: <WhatsAppIcon size={26} /> }] : []),
    ...(profile.phone ? [{ key: "tel", label: "Llamar", href: `tel:${profile.phone}`, external: false, icon: <Phone size={26} /> }] : []),
    ...(profile.instagram
      ? [{ key: "ig", label: "Instagram", href: profile.instagram.url, external: true, icon: <InstagramIcon width={26} height={26} /> }]
      : []),
    { key: "save", label: "Guardar", href: vcardHref, external: false, icon: <UserPlus size={26} /> },
  ];

  return (
    <div className={`np-page ${inter.variable} ${jetbrainsMono.variable}`} data-nfc-profile>
      <main className="np-wrap">
        {/* 1. Portada */}
        <header className="np-hero">
          <div className="np-hero-grid" aria-hidden />
          <div className="np-hero-watermark" aria-hidden>
            <LogoMark className="np-watermark-logo" />
          </div>
          <div className="np-topbar">
            <span className="np-brand-pill">
              <LogoMark className="np-brand-logo" />
              ReaperSys
            </span>
            <ShareButton title={`${profile.name} · ${profile.company}`} />
          </div>
          <HeroScene />
          <div className="np-hero-fade" aria-hidden />
        </header>

        {/* En el teléfono todo va en una columna; en PC el perfil queda a la izquierda y el resto a la derecha. */}
        <div className="np-layout">
          <div className="np-aside">
            {/* 2. Perfil */}
            <section className="np-profile" aria-labelledby="np-name">
              <div className="np-avatar">
                <div className="np-avatar-inner">
                  {profile.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- foto pequeña del perfil; sin optimizador para no depender de dominios remotos.
                    <img src={profile.photo} alt={`Foto de ${profile.name}`} width={124} height={124} />
                  ) : (
                    <>
                      <svg viewBox="0 0 124 124" aria-hidden className="np-avatar-silhouette">
                        <circle cx="62" cy="48" r="24" />
                        <path d="M18 124c4-26 22-40 44-40s40 14 44 40Z" />
                      </svg>
                      <span className="np-avatar-initials" aria-hidden>
                        {initials(profile)}
                      </span>
                    </>
                  )}
                </div>
                <span className="np-avatar-dot" aria-label="Disponible" role="img" />
              </div>
              <h1 id="np-name">{profile.name}</h1>
              {profile.jobTitle && <p className="np-job">{profile.jobTitle}</p>}
              <div className="np-pills">
                <span className="np-pill np-pill-company">{profile.company}</span>
                {profile.tagline && <span className="np-pill">{profile.tagline}</span>}
              </div>
              {profile.bio && <p className="np-bio">{profile.bio}</p>}
              {profile.specialties.length > 0 && (
                <ul className="np-tags" aria-label="Especialidades">
                  {profile.specialties.map((s) => (
                    <li key={s.label} className={`np-tag np-tone-${s.tone}`}>
                      {s.label}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 3. Acciones rápidas */}
            <section className="np-section" aria-label="Contacto rápido">
              <ul className="np-actions" style={{ gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))` }}>
                {actions.map((action) => {
                  const content = (
                    <>
                      <span className={`np-action-icon np-action-${action.key}`} aria-hidden>
                        {action.icon}
                      </span>
                      <span className="np-action-label">{action.label}</span>
                    </>
                  );
                  return (
                    <li key={action.key}>
                      {action.external ? (
                        <External href={action.href} className="np-action">
                          {content}
                        </External>
                      ) : (
                        <a href={action.href} className="np-action" {...(action.key === "save" ? { download: `${profile.slug}.vcf` } : {})}>
                          {content}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
              <a href={vcardHref} download={`${profile.slug}.vcf`} className="np-btn np-btn-white np-btn-xl">
                <UserPlus aria-hidden size={22} />
                Guardar en mis contactos
              </a>
            </section>
          </div>

          <div className="np-content">
            {/* 4. Lo que hacemos */}
            <section className="np-section np-services" aria-labelledby="np-services-title">
              <div className="np-section-head">
                <h2 id="np-services-title">Lo que hacemos</h2>
                <span className="np-hint" aria-hidden>
                  Desliza →
                </span>
              </div>
              <ul className="np-carousel" aria-label="Servicios">
                <ServiceCard href="/desarrollo-web" eyebrow="Desarrollo web" tone="blue" title="Páginas que venden" line={`Desde ${prices.web} MXN`}>
                  <WebIllustration />
                </ServiceCard>
                <ServiceCard href="/ecommerce" eyebrow="E-commerce" tone="orange" title="Tu tienda en línea" line={`Desde ${prices.ecommerce} MXN`}>
                  <ShopIllustration />
                </ServiceCard>
                <ServiceCard href="/punto-de-venta" eyebrow="Punto de venta" tone="green" title="Caja, inventario y tickets" line={`Desde ${prices.pos} MXN`}>
                  <PosIllustration />
                </ServiceCard>
                <ServiceCard
                  href="/tarjetas-nfc"
                  eyebrow="Tarjetas de presentación"
                  tone="cyan"
                  title="Como esta que tocaste"
                  line="Tarjeta NFC + página de contacto"
                >
                  <NfcIllustration name={profile.name} company={profile.company} />
                </ServiceCard>
                <ServiceCard
                  href="/detalles-digitales"
                  eyebrow="Detalles digitales"
                  tone="pink"
                  title="Invitaciones y dedicatorias"
                  line="Cumpleaños, pareja y amigos"
                >
                  <GiftIllustration />
                </ServiceCard>
              </ul>
            </section>

            {/* 5. Ventajas */}
            <section className="np-section" aria-label="Por qué ReaperSys">
              <ul className="np-perks">
                <li>
                  <span className="np-perk-icon np-perk-gold" aria-hidden>
                    <BadgeDollarSign size={22} />
                  </span>
                  Precios claros en MXN
                </li>
                <li>
                  <span className="np-perk-icon np-perk-cyan" aria-hidden>
                    <Cpu size={22} />
                  </span>
                  Hardware y software
                </li>
                <li>
                  <span className="np-perk-icon np-perk-green" aria-hidden>
                    <Headset size={22} />
                  </span>
                  Soporte cercano
                </li>
              </ul>
            </section>

            {/* 6. Instagram */}
            {profile.instagram && (
              <section className="np-section" aria-labelledby="np-ig-title">
                <div className="np-ig">
                  <div className="np-ig-head">
                    <span className="np-ig-avatar" aria-hidden>
                      <span>
                        <LogoMark className="np-ig-logo" />
                      </span>
                    </span>
                    <div>
                      <h2 id="np-ig-title">{profile.instagram.handle}</h2>
                      <p>Proyectos, tips y novedades</p>
                    </div>
                  </div>
                  <div className="np-ig-grid" aria-hidden>
                    <CodePost />
                    <NfcPost />
                    <TicketPost />
                    <DashboardPost />
                    <TerminalPost />
                    <OrderPost />
                  </div>
                  <External href={profile.instagram.url} className="np-btn np-btn-white">
                    <InstagramIcon aria-hidden width={20} height={20} />
                    Seguir en Instagram
                  </External>
                </div>
              </section>
            )}

            {/* 7. Contacto */}
            <section className="np-section" aria-labelledby="np-contact-title">
              <h2 id="np-contact-title" className="np-h2-sm">
                Contacto
              </h2>
              <ul className="np-rows">
                {profile.phone && (
                  <li>
                    <a href={`tel:${profile.phone}`} className="np-row">
                      <span className="np-row-icon np-row-blue" aria-hidden>
                        <Phone size={20} />
                      </span>
                      <span className="np-row-text">
                        <b>{profile.whatsapp ? "Teléfono y WhatsApp" : "Teléfono"}</b>
                        <span>{profile.phoneDisplay ?? profile.phone}</span>
                      </span>
                      <ArrowRight aria-hidden size={18} className="np-row-arrow" />
                    </a>
                  </li>
                )}
                {profile.email && (
                  <li>
                    <a href={`mailto:${profile.email}`} className="np-row">
                      <span className="np-row-icon np-row-cyan" aria-hidden>
                        <MessageCircle size={20} />
                      </span>
                      <span className="np-row-text">
                        <b>Correo</b>
                        <span>{profile.email}</span>
                      </span>
                      <ArrowRight aria-hidden size={18} className="np-row-arrow" />
                    </a>
                  </li>
                )}
                <li>
                  {profile.facebook ? (
                    <External href={profile.facebook} className="np-row">
                      <span className="np-row-icon np-row-fb" aria-hidden>
                        <FacebookIcon width={20} height={20} />
                      </span>
                      <span className="np-row-text">
                        <b>Facebook</b>
                        <span>Síguenos</span>
                      </span>
                      <ArrowRight aria-hidden size={18} className="np-row-arrow" />
                    </External>
                  ) : (
                    <div className="np-row np-row-soon" role="link" aria-disabled="true">
                      <span className="np-row-icon np-row-fb" aria-hidden>
                        <FacebookIcon width={20} height={20} />
                      </span>
                      <span className="np-row-text">
                        <b>Facebook</b>
                        <span>Muy pronto</span>
                      </span>
                      <span className="np-soon">Próximamente</span>
                    </div>
                  )}
                </li>
              </ul>
            </section>

            {/* 8. Cierre */}
            <section className="np-section">
              <div className="np-cta">
                <div className="np-cta-rings" aria-hidden>
                  <i />
                  <i />
                  <i />
                </div>
                <h2>¿Listo para digitalizar tu negocio?</h2>
                <p>Arma tu solución en nuestro cotizador y recibe tu presupuesto al momento, o escríbeme directo.</p>
                <div className="np-cta-actions">
                  <External href={quoteHref} className="np-btn np-btn-white np-btn-lg">
                    <Calculator aria-hidden size={20} />
                    Cotizar en línea →
                  </External>
                  {whatsappQuote && (
                    <a href={whatsappQuote} className="np-btn np-btn-outline">
                      <WhatsAppIcon aria-hidden size={20} />
                      Cotizar por WhatsApp
                    </a>
                  )}
                </div>
                <p className="np-cta-domain">{quoteHost}</p>
              </div>
            </section>
          </div>
        </div>

        {/* 9. Pie */}
        <footer className="np-footer">
          <p>
            <Nfc aria-hidden size={18} />
            Tarjeta NFC por {profile.company}
          </p>
          <External href={profile.nfcUrl} className="np-footer-link">
            Quiero una tarjeta así
          </External>
        </footer>
      </main>
    </div>
  );
}

function ServiceCard({
  href,
  eyebrow,
  title,
  line,
  tone,
  children,
}: {
  /** Ruta del sitio principal («/ecommerce»). */
  href: string;
  eyebrow: string;
  title: string;
  line: string;
  tone: "blue" | "orange" | "green" | "cyan" | "pink";
  children: ReactNode;
}) {
  return (
    <li className="np-card">
      <External href={mainSite(href)} className="np-card-link">
        {children}
        <span className="np-card-body">
          <span className={`np-eyebrow np-tone-text-${tone}`}>{eyebrow}</span>
          <span className="np-card-title">{title}</span>
          <span className="np-card-line">{line}</span>
        </span>
      </External>
    </li>
  );
}
