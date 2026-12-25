import type { ReactNode } from "react";
import { initials } from "@/lib/initials";
import type { cardColorsOf } from "../resolve";
import type { ProfileContent, SectorDefinition } from "../types";
import { frontText, printNameStyle, TAP_WAVES } from "./front";

/** Genişliği `width` olan satırda ortalanmış içerik. Görsel üreticisi `<>` yerine kutu koyar: içine `absolute` parça konmaz. */
export const centered = (width: number, top: number, children: ReactNode) => (
  <div style={{ position: "absolute", top, left: 0, width, display: "flex", justifyContent: "center", alignItems: "center" }}>{children}</div>
);

/**
 * Ön yüzün yazıları, görsel üreticisi için. Baskı dosyası ve paylaşım görseli kullanır.
 * `px`: 0,1 milimetreyi piksele çevirir. `width`: taşma payı dahil kart genişliği, piksel.
 */
export function frontFace({ print, monogram, nameStyle, color, profile, px, width }: Pick<SectorDefinition, "print" | "monogram" | "nameStyle"> & {
  color: ReturnType<typeof cardColorsOf>; profile: Pick<ProfileContent, "fullName" | "title">; px: (units: number) => number; width: number;
}) {
  const { name, title, tap } = frontText(print?.text, profile);
  const [ink, muted] = [color("card-ink"), color("card-muted")];
  const nameSize = px(name.size);
  const nameFont = "Name, 'Name Ext'";
  return (
    <>
      {monogram && centered(width, px(121), (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: px(118), height: px(118), fontFamily: nameFont, fontSize: px(62), letterSpacing: -px(2), color: muted }}>
          {initials(profile.fullName)}
        </div>
      ))}
      {centered(width, px(name.top), (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: px(name.height), fontFamily: nameFont, color: color.has("name") ? color("name") : ink, fontSize: nameSize, lineHeight: 1.14, letterSpacing: parseFloat(printNameStyle({ print, nameStyle }).tracking) * nameSize }}>
          {name.lines.map((line) => <div key={line}>{line}</div>)}
        </div>
      ))}
      {title && centered(width, px(title.top), <div style={{ fontSize: px(title.size), lineHeight: 1.2, color: muted }}>{title.text}</div>)}
      {centered(width, px(tap.top), (
        <>
          <svg width={px(tap.size * 1.4)} height={px(tap.size * 1.4)} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round">
            <path d={TAP_WAVES} />
          </svg>
          <div style={{ marginLeft: px(6), fontSize: px(tap.size), ...(print?.qr?.hasPlate && { fontFamily: nameFont }) }}>+ TELEFONLA OKUT</div>
        </>
      ))}
    </>
  );
}
