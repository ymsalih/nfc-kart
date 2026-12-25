"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ResultMessage } from "@/components/form";
import type { ActionResult } from "@/lib/action-result";
import { ColorTiles } from "@/sectors/print/ColorTiles";
import type { Swatch } from "@/sectors/print/design";
import { savePalette } from "./actions";

export function PalettePicker({ profileId, options, value }: { profileId: string; options: readonly Swatch[]; value: string }) {
  const [current, setCurrent] = useOptimistic(value);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [, startTransition] = useTransition();
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Renk</legend>
      <ColorTiles
        name="palette" options={options} value={current}
        onChange={(id) => startTransition(async () => {
          setCurrent(id);
          setResult(await savePalette(profileId, id));
        })}
      />
      {result && !result.ok && <ResultMessage result={result} />}
    </fieldset>
  );
}
