import type { SharePreview } from "../types";
import { gym, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

export const share: SharePreview = {
  fonts: [
    { name: "Display", file: "barlow-condensed-latin-700-normal.woff", weight: 700 },
    { name: "Display Ext", file: "barlow-condensed-latin-ext-700-normal.woff", weight: 700 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%",
        background: color("hero"), color: color("hero-ink"), fontFamily: "Display, 'Display Ext'",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", padding: "52px 72px 0" }}>
        <div style={{ fontSize: profile.fullName.length > 22 ? 92 : 144, lineHeight: 0.88 }}>{profile.fullName}</div>
        <div style={{ display: "flex", marginTop: 40, fontSize: 44 }}>{[profile.title, profile.company].filter(Boolean).join(", ")}</div>
      </div>
      <svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>{gym(color)}</svg>
    </div>
  ),
};
