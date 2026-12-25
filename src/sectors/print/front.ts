import type { NameStyle, ProfileContent, SectorDefinition } from "../types";

/** Kart 85,6 × 54 mm. Her kenarda 3 mm taşma payı vardır, matbaa keserken gider. Birim: 0,1 mm. */
export const [WIDTH, HEIGHT, BLEED] = [916, 600, 30];

const DEFAULT_TEXT = { width: 540, name: [250, 58], title: [322, 27], tap: [398, 24] } as const;

const upper = (text: string) => text.toLocaleUpperCase("tr-TR");
/** Uzun ad ve unvan süslemelerin üstüne taşmasın diye küçülür. `glyph`: büyük harfin ortalama genişliği. */
const fit = (text: string, size: number, glyph: number, width: number) => Math.min(size, width / (text.length * glyph));

/** Tek satırda okunmayacak kadar küçülen ad, satırları en dengeli olacak yerden ikiye bölünür. */
function fitName(name: string, size: number, width: number): { lines: string[]; size: number } {
  const single = fit(name, size, 0.72, width);
  const words = name.split(" ");
  if (single >= size * 0.6 || words.length < 2) return { lines: [name], size: single };
  const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length));
  const lines = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])
    .reduce((best, next) => (longest(next) < longest(best) ? next : best));
  return { lines, size: Math.min(size * 0.55, ...lines.map((line) => fit(line, size, 0.72, width))) };
}

export interface FrontText {
  /** `height`: ad iki satır olsa da unvanın yeri değişmez. */
  name: { top: number; height: number; size: number; lines: string[] };
  title: { top: number; size: number; text: string } | null;
  tap: { top: number; size: number };
}

/** Ön yüzdeki yazıların yeri ve boyutu. Baskı dosyası ve sipariş sayfası aynı hesabı kullanır. */
export function frontText(
  { text, fixedText }: Pick<NonNullable<SectorDefinition["print"]>, "text" | "fixedText"> = {},
  person: Pick<ProfileContent, "fullName" | "title">,
): FrontText {
  const profile = fixedText ? { fullName: fixedText.name, title: fixedText.title } : person;
  const { width, name, title, tap } = text ?? DEFAULT_TEXT;
  const { lines, size } = fitName(upper(profile.fullName), name[1], width);
  const titleText = upper(profile.title ?? "");
  return {
    name: { top: name[0], height: name[1] * 1.15, size, lines },
    title: titleText ? { top: title[0], size: Math.min(fit(titleText, title[1], 0.64, width), size * 0.75), text: titleText } : null,
    tap: { top: tap[0], size: tap[1] },
  };
}

export const TAP_WAVES = "M6 9.2a5.2 5.2 0 0 1 0 5.6M10 6.6a10 10 0 0 1 0 10.8M14 4a15 15 0 0 1 0 16";

/** Kartın yazısı sayfadaki addan farklı olabilir. */
export const printNameStyle = (sector: Pick<SectorDefinition, "print" | "nameStyle">): NameStyle => sector.print?.nameStyle ?? sector.nameStyle;
