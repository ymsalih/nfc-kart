import "server-only";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { withDpi } from "@/lib/png";
import { qrShape } from "@/lib/qr";
import { colorsOf } from "./resolve";
import { loadFonts } from "./share-fonts";
import type { PrintSide, ProfileContent, SectorDefinition } from "./types";

const DPI = 600;
/** Kart 85,6 × 54 mm. Her kenarda 3 mm taşma payı vardır, matbaa keserken gider. Birim: 0,1 mm. */
const [WIDTH, HEIGHT] = [916, 600];
const PX = DPI / 254;
const px = (units: number) => Math.round(units * PX);
/** QR karesi tam piksel olsun ki kenarları bulanıklaşmasın. */
const QR_MODULE = 12;

const upper = (text: string) => text.toLocaleUpperCase("tr-TR");
/** Uzun ad ve unvan süslemelerin üstüne taşmasın diye küçülür. `glyph`: büyük harfin ortalama genişliği. */
const fit = (text: string, size: number, glyph: number, width: number) => Math.min(size, width / (text.length * glyph));

function Center({ top, children }: { top: number; children: ReactNode }) {
  return <div style={{ position: "absolute", top: px(top), left: 0, width: px(WIDTH), display: "flex", justifyContent: "center", alignItems: "center" }}>{children}</div>;
}

/** Basılı kartın bir yüzü: matbaaya verilecek 600 dpi PNG. */
export async function createPrintImage(
  { print, nameStyle, palettes }: Pick<SectorDefinition, "print" | "nameStyle" | "palettes">,
  { palette, profile, qrUrl }: { palette: string; profile: Pick<ProfileContent, "fullName" | "title">; qrUrl: string },
  side: PrintSide,
): Promise<Uint8Array<ArrayBuffer>> {
  if (!print) throw new Error("Bu sektörün kart tasarımı yok.");
  const color = colorsOf({ palettes }, palette);
  const ink = color("card-ink");

  const front = () => {
    const name = upper(profile.fullName);
    const title = upper(profile.title ?? "");
    const nameSize = px(fit(name, 58, 0.72, 540));
    return (
      <>
        <Center top={250}>
          <div style={{ fontFamily: "Name, 'Name Ext'", fontSize: nameSize, lineHeight: 1.1, letterSpacing: parseFloat(nameStyle.tracking) * nameSize }}>{name}</div>
        </Center>
        {title && <Center top={322}><div style={{ fontSize: px(fit(title, 27, 0.72, 520)), lineHeight: 1.2, color: color("card-muted") }}>{title}</div></Center>}
        <Center top={398}>
          <svg width={px(34)} height={px(34)} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 9.2a5.2 5.2 0 0 1 0 5.6M10 6.6a10 10 0 0 1 0 10.8M14 4a15 15 0 0 1 0 16" />
          </svg>
          <div style={{ marginLeft: px(6), fontSize: px(24) }}>+ TELEFONLA OKUT</div>
        </Center>
      </>
    );
  };

  const back = () => {
    const { size, path } = qrShape(qrUrl);
    const qr = size * QR_MODULE;
    const border = px(5);
    return (
      <>
        <Center top={92}>
          <div style={{ display: "flex", background: "#ffffff", borderRadius: px(18), border: `${border}px solid ${color("card-muted")}` }}>
            <svg width={qr} height={qr} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges"><path fill="#000000" d={path} /></svg>
          </div>
        </Center>
        <div style={{ position: "absolute", top: px(92) + qr + 2 * border + px(20), left: 0, width: px(WIDTH), display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width={px(30)} height={px(30)} viewBox="0 0 24 24" fill={ink}>
            <path fillRule="evenodd" d="M9 4 7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.4L15 4H9Zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
          </svg>
          <div style={{ marginLeft: px(8), fontSize: px(26) }}>QR OKUT</div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: px(WIDTH), height: px(110), display: "flex", justifyContent: "center", paddingTop: px(18), fontSize: px(24), background: color("card"), borderTop: `${px(4)}px solid ${color("card-muted")}` }}>
          DİJİTAL KARTVİZİT • {print.label}
        </div>
      </>
    );
  };

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: px(WIDTH), height: "100%", background: color("card"), color: ink, fontFamily: "Body, 'Body Ext'" }}>
        {/* Bileşen olarak değil işlev olarak çağrılır: görsel üreticisi SVG içinde bileşen çalıştırmaz. */}
        <svg width={px(WIDTH)} height={px(HEIGHT)} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", top: 0, left: 0 }}>
          {print.Art({ side, color })}
        </svg>
        {side === "front" ? front() : back()}
      </div>
    ),
    { width: px(WIDTH), height: px(HEIGHT), fonts: await loadFonts(nameStyle) },
  );
  return withDpi(new Uint8Array(await image.arrayBuffer()), DPI);
}
