import { getOpenSectors } from "@/config/open-sectors";
import { avukat } from "./avukat";
import { berber } from "./berber";
import { bilisim } from "./bilisim";
import { diyetisyen } from "./diyetisyen";
import { doktor } from "./doktor";
import { emlak } from "./emlak";
import { galeri } from "./galeri";
import { genel } from "./genel";
import { guzellik } from "./guzellik";
import { kuyumcu } from "./kuyumcu";
import { kuyumcuIban } from "./kuyumcu-iban";
import { mobilyaIban } from "./mobilya-iban";
import { ogretmen } from "./ogretmen";
import { sahis } from "./sahis";
import { sporSalonu } from "./spor-salonu";
import { toptanci } from "./toptanci";
import type { SectorDefinition } from "./types";

/** Yeni sektör: src/sectors/<sektor>/ klasörü ve buraya bir satır. */
export const allSectors: SectorDefinition[] = [
  emlak, galeri, sahis, kuyumcu, kuyumcuIban, mobilyaIban, bilisim, doktor, diyetisyen, ogretmen, avukat, guzellik, berber, sporSalonu, toptanci, genel,
];

/** Onay bekleyen sektör, bayrakta adı geçmedikçe hiç yokmuş gibi davranır. */
export function selectOpen(sectors: SectorDefinition[], opened: string[]): SectorDefinition[] {
  const unknown = opened.find((id) => !sectors.some((sector) => sector.id === id && sector.needsApproval));
  if (unknown) throw new Error(`OPEN_SECTORS içinde onay bekleyen bir sektör olmayan ad var: ${unknown}`);
  return sectors.filter((sector) => !sector.needsApproval || opened.includes(sector.id));
}

const definitions = selectOpen(allSectors, getOpenSectors());
const registry: ReadonlyMap<string, SectorDefinition> = new Map(definitions.map((s) => [s.id, s]));

export const sectorIds = definitions.map((sector) => sector.id);
export const getSector = (id: string) => registry.get(id);

/** Üstünde ad yazmayan kartlar: kişi bilinmeden de basılabilir. `value` formda taşınır. */
export const namelessDesigns = () => definitions.filter((sector) => sector.print?.fixedText).flatMap((sector) =>
  sector.palettes.map((palette) => ({ value: `${sector.id}:${palette.id}`, label: `${sector.label}: ${palette.label}` })));

export function findNamelessDesign(value: string): { sector: SectorDefinition; palette: string } | undefined {
  const [id = "", palette = ""] = value.split(":");
  const sector = getSector(id);
  return namelessDesigns().some((design) => design.value === value) && sector ? { sector, palette } : undefined;
}
