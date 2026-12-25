import { scopeIds } from "../print/scopeIds";
import { cardColorsOf } from "../resolve";
import type { PosterLayers, SectorDefinition } from "../types";

export function posterOf(sector: Pick<SectorDefinition, "id" | "Poster" | "palettes" | "print">, palette: string, { hasPhoto = false } = {}): PosterLayers {
  const { background, frame, top, bottom } = sector.Poster({ color: cardColorsOf(sector, palette), hasPhoto });
  const scoped = frame && { top: scopeIds(frame.top, `${sector.id}-cerceve-ust`), bottom: scopeIds(frame.bottom, `${sector.id}-cerceve-alt`) };
  return { background, frame: scoped, top: scopeIds(top, `${sector.id}-ust`), bottom: scopeIds(bottom, `${sector.id}-alt`) };
}
