"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ResultMessage } from "@/components/form";
import type { ActionResult } from "@/lib/action-result";
import type { Palette } from "@/sectors/types";
import { savePalette } from "./actions";

export function PalettePicker({ profileId, palettes, value }: { profileId: string; palettes: readonly Palette[]; value: string }) {
  const [current, setCurrent] = useOptimistic(value);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [, startTransition] = useTransition();
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Renk</legend>
      <div className="flex flex-wrap gap-3">
        {palettes.map((option) => (
          <label key={option.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-input px-3 has-checked:border-primary has-checked:ring-2 has-checked:ring-primary has-focus-visible:outline-3">
            <input
              type="radio" name="palette" className="sr-only" checked={current === option.id}
              onChange={() => startTransition(async () => {
                setCurrent(option.id);
                setResult(await savePalette(profileId, option.id));
              })}
            />
            <span aria-hidden className="flex overflow-hidden rounded-sm border">
              {[option.variables.bg, option.variables.surface, option.variables.accent].map((color, index) => <span key={index} className="size-5" style={{ background: color }} />)}
            </span>
            {option.label}
          </label>
        ))}
      </div>
      {result && !result.ok && <ResultMessage result={result} />}
    </fieldset>
  );
}
