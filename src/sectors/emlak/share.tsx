import type { SharePreview } from "../types";
import { neighbourhood, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

export const share: SharePreview = {
  fonts: [
    { name: "Display", file: "dm-serif-display-latin-400-normal.woff", weight: 400 },
    { name: "Display Ext", file: "dm-serif-display-latin-ext-400-normal.woff", weight: 400 },
    { name: "Body", file: "inter-latin-600-normal.woff", weight: 600 },
    { name: "Body Ext", file: "inter-latin-ext-600-normal.woff", weight: 600 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        width: "100%", height: "100%", background: color("hero"), color: color("hero-ink"),
        fontFamily: "Body, 'Body Ext'",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", padding: "64px 72px 0" }}>
        <div style={{ fontFamily: "Display, 'Display Ext'", fontSize: profile.fullName.length > 22 ? 84 : 112, lineHeight: 1 }}>
          {profile.fullName}
        </div>
        {profile.title && <div style={{ marginTop: 24, fontSize: 38, color: color("brass") }}>{profile.title}</div>}
        {profile.company && <div style={{ marginTop: 8, fontSize: 32 }}>{profile.company}</div>}
      </div>
      <svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>
        {neighbourhood(color)}
      </svg>
    </div>
  ),
};
