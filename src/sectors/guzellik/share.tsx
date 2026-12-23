import type { SharePreview } from "../types";
import { flower, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

export const share: SharePreview = {
  fonts: [
    { name: "Display", file: "cormorant-garamond-latin-600-normal.woff", weight: 600 },
    { name: "Display Ext", file: "cormorant-garamond-latin-ext-600-normal.woff", weight: 600 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", width: "100%", height: "100%", background: color("bg"), color: color("ink"),
        fontFamily: "Display, 'Display Ext'",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 560, padding: "0 32px 0 64px" }}>
        <div style={{ fontSize: profile.fullName.length > 22 ? 72 : 100, lineHeight: 0.95 }}>{profile.fullName}</div>
        {profile.title && <div style={{ marginTop: 28, fontSize: 40, color: color("accent") }}>{profile.title}</div>}
        {profile.company && <div style={{ marginTop: 6, fontSize: 34, color: color("muted") }}>{profile.company}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 640, background: color("surface") }}>
        <svg width={600} height={380} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>{flower(color)}</svg>
      </div>
    </div>
  ),
};
