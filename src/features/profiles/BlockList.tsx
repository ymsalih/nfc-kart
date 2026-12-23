"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { Suspense, useLayoutEffect, useState, useTransition } from "react";
import { renderBlockEditor } from "@/blocks/editors";
import { blockRegistry } from "@/blocks/registry";
import { ResultMessage } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { ActionResult } from "@/lib/action-result";
import { moveBlock, saveBlock, setBlockVisible } from "./actions";
import type { EditableBlock } from "./edit";

/** Sayfanın bölümleri: aç/kapat, taşı, düzenle. Her bloğun formu kendi klasöründen gelir. */
export function BlockList({ profileId, blocks, requiredTypes }: { profileId: string; blocks: EditableBlock[]; requiredTypes: string[] }) {
  const lastStored = blocks.findLastIndex((block) => block.isStored);
  return (
    <ul className="divide-y border-y">
      {blocks.map((block, index) => (
        <BlockItem
          key={block.type} profileId={profileId} block={block} isRequired={requiredTypes.includes(block.type)}
          canMoveUp={block.isStored && index > 0} canMoveDown={block.isStored && index < lastStored}
        />
      ))}
    </ul>
  );
}

function BlockItem({ profileId, block, isRequired, canMoveUp, canMoveDown }: {
  profileId: string; block: EditableBlock; isRequired: boolean; canMoveUp: boolean; canMoveDown: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  // Next.js ayrılınan sayfayı gizli tutar. Dönünce yarım kalmış form değil, kayıtlı hali açılsın.
  useLayoutEffect(() => () => setIsOpen(false), []);
  const definition = blockRegistry.get(block.type);
  if (!definition) return null;
  const { label, description, icon: Icon } = definition;
  const isEmpty = definition.isEmpty(block.data, new Date());
  const run = (action: () => Promise<ActionResult>) => startTransition(async () => setResult(await action()));

  return (
    <li className="py-3" aria-busy={isPending}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <div className="min-w-40 flex-1">
          <h3 className="font-medium">
            {label}
            {isRequired && <span className="ml-2 text-sm font-normal text-muted-foreground">Zorunlu</span>}
          </h3>
          <p className="text-sm text-muted-foreground">
            {!block.isVisible ? "Kapalı" : isEmpty ? "Boş, sayfada görünmez" : description}
          </p>
        </div>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" disabled={!canMoveUp || isPending} aria-label={`${label}: yukarı taşı`} onClick={() => run(() => moveBlock(profileId, block.type, "up"))}>
            <ArrowUp />
          </Button>
          <Button variant="ghost" size="icon" disabled={!canMoveDown || isPending} aria-label={`${label}: aşağı taşı`} onClick={() => run(() => moveBlock(profileId, block.type, "down"))}>
            <ArrowDown />
          </Button>
          <label className="grid size-11 cursor-pointer place-content-center">
            <Switch checked={block.isVisible} disabled={isPending} aria-label={`${label}: sayfada göster`} onCheckedChange={(checked) => run(() => setBlockVisible(profileId, block.type, checked))} />
          </label>
          <Button variant="outline" size="sm" className="ml-2" aria-expanded={isOpen} aria-label={`${label}: ${isOpen ? "formu kapat" : "düzenle"}`} onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? "Kapat" : "Düzenle"}
          </Button>
        </div>
      </div>
      {result && !result.ok && <div className="pt-2"><ResultMessage result={result} /></div>}
      {block.flaggedTerms.length > 0 && <p className="pt-2 text-sm text-destructive">Sakıncalı ifade: {block.flaggedTerms.join(", ")}</p>}
      {isOpen && (
        <div className="pt-4 pb-3 sm:pl-8">
          <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Yükleniyor…</p>}>
            {renderBlockEditor(block.type, { value: block.data, onSave: (data) => saveBlock(profileId, block.type, data) })}
          </Suspense>
        </div>
      )}
    </li>
  );
}
