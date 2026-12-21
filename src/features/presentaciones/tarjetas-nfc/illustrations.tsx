import { Check, Nfc, ShoppingCart } from "lucide-react";
import type { ReactNode } from "react";
import { LogoMark } from "@/features/presentaciones/logo";

/*
 * Ilustraciones decorativas de la página de tarjeta NFC: todo con HTML/CSS (sin imágenes).
 * Los estilos viven en nfc-profile.css con el prefijo np-.
 */

/* ---------- piezas compartidas ---------- */

/** Fragmento de código con resaltado tipo GitHub Dark. k = palabra clave, f = función, v = valor, c = comentario. */
type Token = [kind: "k" | "f" | "v" | "c" | "t" | "s", text: string];

function CodeLines({ lines, numbered = true, cursorAt }: { lines: Token[][]; numbered?: boolean; cursorAt?: number }) {
  return (
    <ol className="np-code" data-numbered={numbered}>
      {lines.map((tokens, index) => (
        <li key={index}>
          {tokens.map(([kind, text], i) => (
            <span key={i} className={`np-tk-${kind}`}>
              {text}
            </span>
          ))}
          {cursorAt === index && <span className="np-cursor" />}
        </li>
      ))}
    </ol>
  );
}

function MiniShop({ className = "" }: { className?: string }) {
  return (
    <div className={`np-shop ${className}`}>
      <div className="np-shop-bar" />
      <div className="np-shop-grid">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="np-shop-btn" />
    </div>
  );
}

function Barcode({ className = "" }: { className?: string }) {
  return <div className={`np-barcode ${className}`} />;
}

function Rings({ className = "" }: { className?: string }) {
  return (
    <div className={`np-rings ${className}`}>
      <i />
      <i />
      <i />
    </div>
  );
}

/* ---------- portada ---------- */

const heroCode: Token[][] = [
  [["k", "export async function "], ["f", "cobrar"], ["t", "("], ["v", "venta"], ["t", ") {"]],
  [["k", "  const "], ["v", "total"], ["k", " = "], ["f", "calcular"], ["t", "(venta);"]],
  [["k", "  await "], ["t", "inventario."], ["f", "descontar"], ["t", "(venta);"]],
  [["k", "  await "], ["t", "ticket."], ["f", "imprimir"], ["t", "(total);"]],
  [["c", "  // listo en 1 toque"]],
  [["k", "  return "], ["t", "{ ok: "], ["v", "true"], ["t", " };"]],
  [["t", "}"]],
];

export function HeroScene() {
  return (
    <div className="np-scene" aria-hidden>
      {/* Laptop con editor */}
      <div className="np-laptop np-float np-float-a">
        <div className="np-laptop-screen">
          <div className="np-editor-tabs">
            <span className="np-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="np-tab">ventas.ts</span>
          </div>
          <CodeLines lines={heroCode} cursorAt={5} />
          <div className="np-status">main ✓ · TypeScript</div>
        </div>
        <div className="np-laptop-base" />
      </div>

      {/* Celular con tienda */}
      <div className="np-hero-phone np-float np-float-b">
        <div className="np-phone">
          <MiniShop />
        </div>
      </div>

      {/* Terminal POS con ticket */}
      <div className="np-pos np-float np-float-c">
        <div className="np-pos-ticket">
          <i />
          <i />
          <i />
        </div>
        <div className="np-pos-body">
          <div className="np-pos-screen">$249.00</div>
          <div className="np-pos-keys">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Tarjeta NFC */}
      <div className="np-hero-card np-float np-float-d">
        <LogoMark className="np-hero-card-logo" />
        <Nfc size={14} strokeWidth={2.2} />
      </div>
    </div>
  );
}

/* ---------- carrusel «Lo que hacemos» ---------- */

const webCode: Token[][] = [
  [["k", "<header>"]],
  [["k", "  <h1>"], ["t", "Tu negocio"], ["k", "</h1>"]],
  [["k", "  <a "], ["f", "class"], ["t", "="], ["v", '"cta"'], ["k", ">"]],
  [["t", "    Cotizar"], ["k", "</a>"]],
  [["k", "</header>"]],
  [["k", "<main "], ["f", "class"], ["t", "="], ["v", '"grid"'], ["k", ">"]],
  [["c", "  <!-- … -->"]],
];

export function WebIllustration() {
  return (
    <div className="np-ill np-ill-web" aria-hidden>
      <div className="np-web-editor">
        <div className="np-editor-tabs np-editor-tabs-sm">
          <span className="np-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="np-tab">index.html</span>
        </div>
        <CodeLines lines={webCode} />
      </div>
      <div className="np-web-arrow">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </div>
      <div className="np-web-browser">
        <div className="np-web-chrome">
          <i />
          <i />
          <i />
        </div>
        <div className="np-web-header">
          <b>Tu negocio</b>
          <span>Cotizar</span>
        </div>
        <div className="np-web-grid">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

export function ShopIllustration() {
  return (
    <div className="np-ill np-ill-shop" aria-hidden>
      <div className="np-phone np-phone-md">
        <MiniShop />
      </div>
      <div className="np-cart-badge">
        <ShoppingCart size={18} strokeWidth={2.2} />
      </div>
    </div>
  );
}

export function PosIllustration() {
  return (
    <div className="np-ill np-ill-pos" aria-hidden>
      <div className="np-pos np-pos-lg">
        <div className="np-pos-body">
          <div className="np-pos-screen">$1,280.50</div>
          <div className="np-pos-keys">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      </div>
      <div className="np-receipt">
        <b>TICKET</b>
        <i />
        <i />
        <i />
        <i />
        <Barcode />
      </div>
    </div>
  );
}

export function NfcIllustration({ name, company }: { name: string; company: string }) {
  return (
    <div className="np-ill np-ill-nfc" aria-hidden>
      <div className="np-nfc-phone">
        <div className="np-phone np-phone-sm">
          <div className="np-phone-contact">
            <span />
            <i />
            <i />
          </div>
        </div>
      </div>
      <Rings className="np-rings-nfc" />
      <div className="np-nfc-card">
        <div className="np-nfc-card-top">
          <LogoMark className="np-nfc-card-logo" />
          <Nfc size={14} strokeWidth={2.2} />
        </div>
        <b>{name}</b>
        <span>{company}</span>
      </div>
      <div className="np-toast-ill">
        <Check size={11} strokeWidth={3} />
        Contacto guardado
      </div>
    </div>
  );
}

export function GiftIllustration() {
  return (
    <div className="np-ill np-ill-gift" aria-hidden>
      <div className="np-phone np-phone-md np-gift-phone">
        <div className="np-invite">
          <small>ESTÁS INVITADA</small>
          <b>Los 25 de Vale</b>
          <span>Sáb 14 · 8 p.m.</span>
          <em>Confirmar</em>
        </div>
      </div>
      <div className="np-envelope">
        <i className="np-envelope-flap" />
        <i className="np-envelope-seal" />
      </div>
      <div className="np-bubble">
        <b>Feliz cumpleaños, mi amor</b>
        <span>Toca para abrir tu sorpresa</span>
      </div>
    </div>
  );
}

/* ---------- publicaciones ilustradas de Instagram ---------- */
/* Cada una es un componente para sustituirlo más adelante por una captura real. */

function Post({ className, children, label }: { className: string; children: ReactNode; label?: { text: string; tone: "blue" | "cyan" } }) {
  return (
    <div className={`np-post ${className}`}>
      {children}
      {label && <span className={`np-post-label np-post-label-${label.tone}`}>{label.text}</span>}
    </div>
  );
}

const posCode: Token[][] = [
  [["c", "// pos.ts"]],
  [["k", "const "], ["v", "total"], ["t", " = items"]],
  [["t", "  ."], ["f", "reduce"], ["t", "((s, i) =>"]],
  [["t", "    s + i.precio, "], ["v", "0"], ["t", ");"]],
  [["f", "imprimir"], ["t", "(total);"]],
];

export function CodePost() {
  return (
    <Post className="np-post-code" label={{ text: "Código propio", tone: "blue" }}>
      <CodeLines lines={posCode} numbered={false} />
    </Post>
  );
}

export function NfcPost() {
  return (
    <Post className="np-post-nfc" label={{ text: "NFC", tone: "cyan" }}>
      <div className="np-post-nfc-card">
        <Nfc size={10} strokeWidth={2.4} />
      </div>
      <Rings className="np-rings-post" />
      <div className="np-post-nfc-phone" />
    </Post>
  );
}

export function TicketPost() {
  return (
    <Post className="np-post-ticket">
      <div className="np-post-receipt">
        <b>TICKET #0418</b>
        <p>
          <span>Café</span>
          <span>45</span>
        </p>
        <p>
          <span>Pan</span>
          <span>28</span>
        </p>
        <p className="np-post-total">
          <span>TOTAL</span>
          <span>$73</span>
        </p>
        <Barcode />
      </div>
    </Post>
  );
}

export function DashboardPost() {
  return (
    <Post className="np-post-dash">
      <div className="np-post-dash-card">
        <b>Ventas de la semana</b>
        <div className="np-post-bars">
          {[42, 64, 50, 78, 96].map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </Post>
  );
}

export function TerminalPost() {
  return (
    <Post className="np-post-term">
      <div className="np-post-term-lines">
        <span className="np-tk-v">~/tienda</span>
        <span>$ npm run build</span>
        <span className="np-ok">✓ Compilado</span>
        <span className="np-ok">✓ Pruebas OK</span>
        <span>▲ Publicado</span>
        <span>
          <span className="np-cursor" />
        </span>
      </div>
    </Post>
  );
}

export function OrderPost() {
  return (
    <Post className="np-post-order">
      <div className="np-phone np-phone-xs">
        <MiniShop />
      </div>
      <div className="np-post-notif">
        <b>Nuevo pedido</b>
        <span>#1024 · $649</span>
      </div>
    </Post>
  );
}
