import type { SharePreview } from "../types";

export const share: SharePreview = {
  fonts: [
    { name: "Bold", file: "source-serif-4-latin-600-normal.woff", weight: 600 },
    { name: "Bold Ext", file: "source-serif-4-latin-ext-600-normal.woff", weight: 600 },
    { name: "Text", file: "source-serif-4-latin-400-normal.woff", weight: 400 },
    { name: "Text Ext", file: "source-serif-4-latin-ext-400-normal.woff", weight: 400 },
  ],
  Image: ({ profile, color }) => (
    <div style={{ display: "flex", width: "100%", height: "100%", padding: 36, background: color("bg"), color: color("ink"), fontFamily: "Text, 'Text Ext'" }}>
      <div
        style={{
          display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%",
          padding: "0 84px", border: `2px solid ${color("frame")}`,
        }}
      >
        <div style={{ fontFamily: "Bold, 'Bold Ext'", fontWeight: 600, fontSize: profile.fullName.length > 22 ? 70 : 92, lineHeight: 1.05, color: color("accent") }}>
          {profile.fullName}
        </div>
        {profile.title && <div style={{ marginTop: 24, fontSize: 42 }}>{profile.title}</div>}
        {profile.company && <div style={{ marginTop: 6, fontSize: 42 }}>{profile.company}</div>}
      </div>
    </div>
  ),
};
