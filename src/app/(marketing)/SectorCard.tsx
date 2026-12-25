import { CardFace } from "@/sectors/print/CardFace";
import { cardFaceDesign } from "@/sectors/print/design";
import type { SectorDefinition } from "@/sectors/types";

/** Basılı kartın ön yüzü, örnek kişinin adıyla. Yalnızca resimdir. */
export function SectorCard({ sector }: { sector: SectorDefinition }) {
  const { fullName, title } = sector.demo.profile;
  return <div aria-hidden="true"><CardFace design={cardFaceDesign(sector, [sector.palettes[0]])} paletteId="" fullName={fullName} title={title ?? ""} /></div>;
}
