import type { CSSProperties, ReactNode } from "react";
import { initials } from "@/lib/initials";
import type { CardFaceDesign } from "./design";
import { BLEED, frontText, HEIGHT, TAP_WAVES, WIDTH } from "./front";

const CUT = { width: WIDTH - 2 * BLEED, height: HEIGHT - 2 * BLEED };
/** Kartın genişliğine göre ölçü: kart küçülünce yazı da küçülür. */
const size = (units: number) => `${((units / CUT.width) * 100).toFixed(3)}cqw`;

function Line({ top, children, style }: { top: number; children: ReactNode; style?: CSSProperties }) {
  return <div className="absolute inset-x-0 flex items-center justify-center whitespace-nowrap" style={{ top: size(top - BLEED), ...style }}>{children}</div>;
}

/** Basılacak kartın ön yüzü, kesilmiş haliyle. Yazılar baskı dosyasıyla aynı yerde durur. */
export function CardFace({ design, paletteId, fullName, title }: { design: CardFaceDesign; paletteId: string; fullName: string; title: string }) {
  const palette = design.palettes.find(({ id }) => id === paletteId) ?? design.palettes[0]!;
  const { name, title: titleLine, tap } = frontText(design.text, { fullName, title });
  const { stretch, weight, tracking } = design.nameStyle;
  const strong: CSSProperties = { fontStretch: stretch, fontWeight: weight };
  return (
    <div
      role="img" aria-label={`Kartın ön yüzü: ${[fullName, title].filter(Boolean).join(", ")}`}
      className="@container relative overflow-hidden rounded-[3.7%/5.9%] font-medium"
      style={{ aspectRatio: `${CUT.width} / ${CUT.height}`, background: palette.card, color: palette.ink }}
    >
      <svg viewBox={`${BLEED} ${BLEED} ${CUT.width} ${CUT.height}`} aria-hidden="true" className="absolute inset-0 size-full">{palette.art}</svg>
      {design.hasMonogram && (
        <Line top={116}>
          <span className="grid place-content-center leading-none" style={{ ...strong, width: size(118), height: size(118), border: `${size(3)} solid`, fontSize: size(62), letterSpacing: "-0.03em", color: palette.muted }}>
            {initials(fullName)}
          </span>
        </Line>
      )}
      <Line top={name.top} style={{ ...strong, flexDirection: "column", height: size(name.height), fontSize: size(name.size), lineHeight: 1.14, letterSpacing: tracking, color: palette.name }}>
        {name.lines.map((line, index) => <span key={index}>{line}</span>)}
      </Line>
      {titleLine && <Line top={titleLine.top} style={{ fontSize: size(titleLine.size), lineHeight: 1.2, color: palette.muted }}>{titleLine.text}</Line>}
      <Line top={tap.top} style={{ fontSize: size(tap.size), lineHeight: 1.2, ...(design.isStrong && strong) }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" style={{ width: size(tap.size * 1.4), marginRight: size(6) }}><path d={TAP_WAVES} /></svg>
        + TELEFONLA OKUT
      </Line>
    </div>
  );
}
