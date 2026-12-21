import { Fragment, type ReactNode } from "react";
import { lines } from "./format";

/** Texto con saltos `\n` → líneas separadas por <br />. */
export function withBreaks(text: string): ReactNode {
  return lines(text).map((line, i, all) => (
    <Fragment key={i}>
      {line}
      {i < all.length - 1 && <br />}
    </Fragment>
  ));
}
