import type { SharePreview } from "../types";
import { counter, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

const upper = (text: string) => text.toLocaleUpperCase("tr-TR");

export const share: SharePreview = {
  fonts: [
    { name: "Display", file: "bebas-neue-latin-400-normal.woff", weight: 400 },
    { name: "Display Ext", file: "bebas-neue-latin-ext-400-normal.woff", weight: 400 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%",
        background: color("bg"), color: color("ink"), fontFamily: "Display, 'Display Ext'",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 48px 0", textAlign: "center" }}>
        <div style={{ fontSize: profile.fullName.length > 22 ? 112 : 168, lineHeight: 0.9 }}>{upper(profile.fullName)}</div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 48, color: color("accent") }}>
          {upper([profile.title, profile.company].filter(Boolean).join(", "))}
        </div>
      </div>
      <svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>{counter(color)}</svg>
    </div>
  ),
};
