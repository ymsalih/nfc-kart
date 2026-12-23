import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getPalette, withOrganization } from "./resolve";
import type { ProfileInput, SectorDefinition } from "./types";

export const shareImageSize = { width: 1200, height: 630 };

/** Paylaşım görseli: sektörün sahnesi ve paletiyle, yalnızca yazı ve çizimden üretilir. */
export async function createShareImage(
  sector: SectorDefinition,
  { palette, profile, organization }: Pick<ProfileInput, "palette" | "profile" | "organization">,
) {
  const { Image: Preview, fonts } = sector.share;
  const { variables } = getPalette(sector, palette);
  return new ImageResponse(
    <Preview
      profile={withOrganization(profile, organization)}
      color={(name) => {
        const value = variables[name];
        if (!value) throw new Error(`Palette "${name}" rengi yok`);
        return value;
      }}
    />,
    {
      ...shareImageSize,
      fonts: await Promise.all(
        fonts.map(async ({ name, file, weight }) => ({
          name,
          weight,
          data: await readFile(join(process.cwd(), "src/sectors", sector.id, "fonts", file)),
        })),
      ),
      // Varsayılan bir yıldır. Kişi adını değiştirince eski görsel kalmasın.
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}
