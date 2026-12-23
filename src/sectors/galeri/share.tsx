import type { SharePreview } from "../types";
import { roadside, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

export const share: SharePreview = {
  fonts: [
    { name: "Display", file: "archivo-black-latin-400-normal.woff", weight: 400 },
    { name: "Display Ext", file: "archivo-black-latin-ext-400-normal.woff", weight: 400 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%",
        background: color("bg"), color: color("ink"), fontFamily: "Display, 'Display Ext'",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", padding: "56px 64px 0" }}>
        <div style={{ fontSize: profile.fullName.length > 22 ? 72 : 100, lineHeight: 0.98, letterSpacing: -2 }}>{profile.fullName}</div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 34, color: color("accent") }}>{[profile.title, profile.company].filter(Boolean).join(", ")}</div>
      </div>
      <svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>{roadside(color)}</svg>
    </div>
  ),
};
