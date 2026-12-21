import { pareja } from "./format";

/**
 * Nombres en dos líneas, como los diseños de boda («Valeria / & Andrés»).
 * `em`: el conector va en cursiva («Daniela / *y* Pablo»). Un solo nombre queda en una línea.
 */
export function NombresDosLineas({ nombres, em = false }: { nombres: string; em?: boolean }) {
  const p = pareja(nombres);
  if (!p) return <>{nombres}</>;
  return (
    <>
      {p.a}
      <br />
      {em ? <em>{p.sep}</em> : p.sep} {p.b}
    </>
  );
}
