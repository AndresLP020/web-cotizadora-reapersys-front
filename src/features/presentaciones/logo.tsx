/**
 * Logotipo de ReaperSys para las páginas de presentaciones (tarjetas NFC), en su versión para fondo oscuro.
 * El contenedor define los colores con --logo-hex y --logo-fg.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <path d="M16 2 29 9.5v13L16 30 3 22.5v-13Z" fill="none" strokeWidth="2" style={{ stroke: "var(--logo-hex, #2F5BEA)" }} />
      <path
        d="M11 22V10h6.2a3.8 3.8 0 0 1 0 7.6H11m6.2 0L21.5 22"
        fill="none"
        style={{ stroke: "var(--logo-fg, #0B1730)" }}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
