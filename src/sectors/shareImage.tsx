import "server-only";
import { ImageResponse } from "next/og";
import { BLEED, HEIGHT, printNameStyle, WIDTH } from "./print/front";
import { frontFace } from "./print/frontFace";
import { cardColorsOf } from "./resolve";
import { loadFonts } from "./share-fonts";
import type { ProfileInput, SectorDefinition } from "./types";

export const shareImageSize = { width: 1200, height: 630 };
/** Kartın görseldeki yüksekliği ve ona göre ölçek. */
const CARD_HEIGHT = 540;
const px = (units: number) => (units * CARD_HEIGHT) / (HEIGHT - 2 * BLEED);

/** Paylaşım görseli: kişinin basılı kartı, açık zeminde. Link WhatsApp'ta gönderilince görünür. */
export async function createShareImage(
  { print, monogram, nameStyle, palettes }: Pick<SectorDefinition, "print" | "monogram" | "nameStyle" | "palettes">,
  { palette, profile }: Pick<ProfileInput, "palette" | "profile">,
) {
  const color = cardColorsOf({ palettes, print }, palette);
  return new ImageResponse(
    (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: "100%", height: "100%", background: "linear-gradient(160deg, #f4f5f7, #d9dce1)", fontFamily: "Body, 'Body Ext'" }}>
        <div style={{ display: "flex", position: "relative", overflow: "hidden", width: px(WIDTH - 2 * BLEED), height: CARD_HEIGHT, borderRadius: px(32), background: color("card"), color: color("card-ink"), boxShadow: "0 18px 40px rgba(20, 24, 32, 0.35)" }}>
          <div style={{ display: "flex", position: "absolute", top: -px(BLEED), left: -px(BLEED), width: px(WIDTH), height: px(HEIGHT) }}>
            {/* Bileşen olarak değil işlev olarak çağrılır: görsel üreticisi SVG içinde bileşen çalıştırmaz. */}
            <svg width={px(WIDTH)} height={px(HEIGHT)} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", top: 0, left: 0 }}>
              {print?.Art({ side: "front", color })}
            </svg>
            {frontFace({ print, monogram, nameStyle, color, profile, px, width: px(WIDTH) })}
          </div>
        </div>
      </div>
    ),
    {
      ...shareImageSize,
      fonts: await loadFonts(printNameStyle({ print, nameStyle })),
      // Varsayılan bir yıldır. Kişi adını değiştirince eski görsel kalmasın.
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}
