import type { CSSProperties } from "react";
import type { NameStyle } from "./types";

/** Sayfa yazısının kalınlıkları (`font.ts`). Ad bunlardan biriyle yazılıyorsa ayrı dosya gerekmez. */
const BODY_WEIGHTS = [400, 500, 600];

const keyOf = ({ stretch, weight }: NameStyle) =>
  parseInt(stretch) === 100 && BODY_WEIGHTS.includes(weight) ? null : `${parseInt(stretch)}-${weight}`;

/** Karttaki adın yazı tipi dosyası. Sayfa yazısıyla aynıysa null. Dosyalar bir yıl önbellekte kalır: değişen dosyanın adı da değişir. */
export function nameFontFile(nameStyle: NameStyle): string | null {
  const key = keyOf(nameStyle);
  return key && `/fonts/kart-sans-${key}.woff2`;
}

export function nameFont(nameStyle: NameStyle): Pick<CSSProperties, "fontFamily" | "fontWeight"> {
  const key = keyOf(nameStyle);
  return {
    fontWeight: nameStyle.weight,
    ...(key && { fontFamily: `"Kart Sans ${key.replace("-", " ")}", "Kart Sans Ext", var(--font-sans-tr), sans-serif` }),
  };
}
