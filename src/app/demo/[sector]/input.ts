import { blockRegistry } from "@/blocks/registry";
import type { ProfileInput, SectorDefinition } from "@/sectors/types";

export function demoInput({ demo, palettes }: SectorDefinition): ProfileInput {
  return {
    ...demo,
    palette: palettes[0].id,
    blocks: demo.blocks.map(({ type, data }) => ({
      type,
      data,
      schemaVersion: blockRegistry.get(type)?.version ?? 1,
    })),
  };
}
