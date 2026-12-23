import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getPalette, withOrganization } from "./resolve";
import { shareFontFiles } from "./share-fonts";
import type { ProfileInput, SectorDefinition } from "./types";

export const shareImageSize = { width: 1200, height: 630 };
const PADDING = 72;

const load = (file: string) => readFile(join(process.cwd(), "src/sectors/fonts", file));

/** Paylaşım görseli: sayfadaki kartın aynısı, yatay. Yalnızca yazı ve desenden üretilir. */
export async function createShareImage(
  { Motif, nameStyle, palettes }: Pick<SectorDefinition, "Motif" | "nameStyle" | "palettes">,
  { palette, profile: ownProfile, organization }: Pick<ProfileInput, "palette" | "profile" | "organization">,
) {
  const profile = withOrganization(ownProfile, organization);
  const { variables } = getPalette({ palettes }, palette);
  const color = (name: string) => {
    const value = variables[name];
    if (!value) throw new Error(`Palette "${name}" rengi yok`);
    return value;
  };
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));
  const nameSize = Math.min(profile.fullName.length > 40 ? 88 : 128, (shareImageSize.width - 2 * PADDING) / longestWord / nameStyle.glyph);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative",
          width: "100%", height: "100%", padding: PADDING, background: color("card"), color: color("card-ink"), fontFamily: "Body, 'Body Ext'",
        }}
      >
        {/* Bileşen olarak değil işlev olarak çağrılır: görsel üreticisi SVG içinde bileşen çalıştırmaz. */}
        <svg width={840} height={840} viewBox="-80 0 480 480" style={{ position: "absolute", top: -50, right: 0 }}>
          {Motif({ color })}
        </svg>
        <div style={{ display: "flex", fontSize: 38 }}>{profile.company}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Name, 'Name Ext'", fontSize: nameSize, lineHeight: 1.02, letterSpacing: parseFloat(nameStyle.tracking) * nameSize }}>
            {profile.fullName}
          </div>
          {profile.title && <div style={{ marginTop: 20, fontSize: 40, color: color("card-muted") }}>{profile.title}</div>}
        </div>
      </div>
    ),
    {
      ...shareImageSize,
      fonts: await Promise.all(shareFontFiles(nameStyle).map(async ({ name, file }) => ({ name, data: await load(file) }))),
      // Varsayılan bir yıldır. Kişi adını değiştirince eski görsel kalmasın.
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}
