import { berber } from "./berber";
import { emlak } from "./emlak";
import { genel } from "./genel";
import { guzellik } from "./guzellik";
import { sporSalonu } from "./spor-salonu";
import type { SectorDefinition } from "./types";

/** Yeni sektör: src/sectors/<sektor>/ klasörü ve buraya bir satır. */
const definitions: SectorDefinition[] = [emlak, guzellik, berber, sporSalonu, genel];

const registry: ReadonlyMap<string, SectorDefinition> = new Map(definitions.map((s) => [s.id, s]));

export const sectorIds = definitions.map((sector) => sector.id);
export const getSector = (id: string) => registry.get(id);
