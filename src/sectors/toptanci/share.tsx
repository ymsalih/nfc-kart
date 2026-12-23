import type { SharePreview } from "../types";
import { SCENE_HEIGHT, SCENE_WIDTH, shelves } from "./scene";

export const share: SharePreview = {
  fonts: [
    { name: "Display", file: "ibm-plex-sans-latin-700-normal.woff", weight: 700 },
    { name: "Display Ext", file: "ibm-plex-sans-latin-ext-700-normal.woff", weight: 700 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", flexDirection: "column", width: "100%", height: "100%",
        background: color("bg"), color: color("ink"), fontFamily: "Display, 'Display Ext'",
      }}
    >
      <div style={{ display: "flex", height: SCENE_HEIGHT, background: color("stage") }}>
        <svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>{shelves(color)}</svg>
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1, padding: "0 56px" }}>
        <div style={{ fontSize: profile.fullName.length > 22 ? 84 : 116, lineHeight: 1, letterSpacing: -4 }}>{profile.fullName}</div>
        <div style={{ display: "flex", marginTop: 22, fontSize: 38, color: color("accent") }}>{[profile.title, profile.company].filter(Boolean).join(", ")}</div>
      </div>
    </div>
  ),
};
