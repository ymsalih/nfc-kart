import type { SharePreview } from "../types";
import { arcs, SCENE_HEIGHT, SCENE_WIDTH } from "./scene";

export const share: SharePreview = {
  fonts: [
    { name: "Bold", file: "bricolage-grotesque-latin-700-normal.woff", weight: 700 },
    { name: "Bold Ext", file: "bricolage-grotesque-latin-ext-700-normal.woff", weight: 700 },
    { name: "Text", file: "bricolage-grotesque-latin-400-normal.woff", weight: 400 },
    { name: "Text Ext", file: "bricolage-grotesque-latin-ext-400-normal.woff", weight: 400 },
  ],
  Image: ({ profile, color }) => (
    <div
      style={{
        display: "flex", flexDirection: "column", width: "100%", height: "100%",
        background: color("bg"), color: color("ink"), fontFamily: "Text, 'Text Ext'",
      }}
    >
      <svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}>{arcs(color)}</svg>
      <div style={{ display: "flex", flexDirection: "column", padding: "48px 72px 0" }}>
        <div style={{ fontFamily: "Bold, 'Bold Ext'", fontWeight: 700, fontSize: profile.fullName.length > 22 ? 68 : 96, lineHeight: 1 }}>
          {profile.fullName}
        </div>
        {profile.title && <div style={{ marginTop: 22, fontSize: 40, color: color("accent") }}>{profile.title}</div>}
        {profile.company && <div style={{ marginTop: 6, fontSize: 34, color: color("muted") }}>{profile.company}</div>}
      </div>
    </div>
  ),
};
