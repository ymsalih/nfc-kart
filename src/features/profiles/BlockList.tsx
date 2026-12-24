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
export function BlockList({ profileId, blocks }: { profileId: string; blocks: EditableBlock[] }) {
  const visible = blocks.filter((block) => block.isVisible);
  const hidden = blocks.filter((block) => !block.isVisible);
  return (
    // Tek dizi: bölüm açılıp yer değiştirince formu kapanmaz.
    <ul className="divide-y border-y">
      {[
        ...visible.map((block, index) => (
          <BlockItem key={block.type} profileId={profileId} block={block} canMoveUp={index > 0} canMoveDown={index < visible.length - 1} />
        )),
        hidden.length > 0 && (
          <li key="hidden" className="pt-8 pb-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Kapalı bölümler.</span> Açınca doldurabilirsiniz.
          </li>
        ),
        ...hidden.map((block) => <BlockItem key={block.type} profileId={profileId} block={block} canMoveUp={false} canMoveDown={false} />),
      ]}
    </ul>
  );
}
function BlockItem({ profileId, block, canMoveUp, canMoveDown }: {
  profileId: string; block: EditableBlock; canMoveUp: boolean; canMoveDown: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  // Next.js ayrılınan sayfayı gizli tutar. Dönünce yarım kalmış form değil, kayıtlı hali açılsın.
  useLayoutEffect(() => () => setIsOpen(false), []);
  const definition = blockRegistry.get(block.type);
  if (!definition) return null;
  const { label, description, icon: Icon } = definition;
  const run = (action: () => Promise<ActionResult>) => startTransition(async () => setResult(await action()));
  const toggle = (isVisible: boolean) => {
    // Boş bölümü açan kişi onu dolduracaktır, kapatanın formla işi bitmiştir.
    setIsOpen(isVisible && block.isEmpty);
    run(() => setBlockVisible(profileId, block.type, isVisible));
  };

  return (
    <li className="py-3" aria-busy={isPending}>
      <div className="flex flex-wrap items-center gap-x-3 sm:flex-nowrap">
        <Icon aria-hidden className={`size-5 shrink-0 ${block.isVisible ? "" : "text-muted-foreground"}`} />
        <div className="min-w-0 flex-1">
          <h3 className="font-medium">{label}</h3>
          <p className={`text-sm ${block.isVisible && block.isEmpty ? "font-medium text-warning" : "text-muted-foreground"}`}>
            {block.isVisible && block.isEmpty ? "Boş, sayfada görünmez" : description}
          </p>
        </div>
        {/* Telefonda açma düğmesi adın yanında kalır, taşıma ve düzenleme alt satıra iner. */}
        <label className="-mr-1.5 grid size-11 shrink-0 cursor-pointer place-content-center sm:order-last">
          <Switch checked={block.isVisible} disabled={isPending} aria-label={`${label}: sayfada göster`} onCheckedChange={toggle} />
        </label>
        {block.isVisible && <div className="flex basis-full items-center pl-5 sm:basis-auto sm:pl-0">
          <Button variant="ghost" size="icon" disabled={!canMoveUp || isPending} aria-label={`${label}: yukarı taşı`} onClick={() => run(() => moveBlock(profileId, block.type, "up"))}>
            <ArrowUp />
          </Button>
          <Button variant="ghost" size="icon" disabled={!canMoveDown || isPending} aria-label={`${label}: aşağı taşı`} onClick={() => run(() => moveBlock(profileId, block.type, "down"))}>
            <ArrowDown />
          </Button>
          <Button variant="outline" size="sm" className="ml-2" aria-expanded={isOpen} aria-label={`${label}: ${isOpen ? "formu kapat" : "düzenle"}`} onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? "Kapat" : "Düzenle"}
          </Button>
        </div>}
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
