"use client";

import Link from "next/link";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { ActionButton } from "@/components/form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { setCardWritten } from "./actions";

interface Card {
  id: string;
  code: string;
  status: string;
  statusLabel: string;
  batch: string | null;
  isWritten: boolean;
  nfcLink: string;
  person: string | null;
}

/** Seçilen kartların matbaa dosyasını indirir. Satırlarda çipe yazarken gereken iki düğme bulunur. */
export function CardTable({ cards, designs }: { cards: Card[]; /** Kişi bağlamadan basılabilen tasarımlar. */ designs: { value: string; label: string }[] }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const codes = cards.map((card) => card.code).filter((code) => selected.has(code));
  const isAllSelected = codes.length === cards.length;

  const toggle = (code: string, isSelected: boolean) => {
    const next = new Set(selected);
    if (isSelected) next.add(code);
    else next.delete(code);
    setSelected(next);
  };

  return (
    <div className="space-y-4">
      <form method="post" action="/yonetim/kartlar/matbaa" className="flex flex-wrap items-center gap-3">
        {codes.map((code) => <input key={code} type="hidden" name="kod" value={code} />)}
        <NativeSelect name="tasarim" aria-label="Ne basılacak" defaultValue="">
          <NativeSelectOption value="">Yalnızca karekodlar</NativeSelectOption>
          {designs.map(({ value, label }) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
        </NativeSelect>
        <Button disabled={!codes.length}>Matbaa dosyasını indir</Button>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {codes.length ? `${codes.length} kart seçili` : "Dosyaya girecek kartları seçin."}
        </p>
      </form>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-11">
              <Tick label="Hepsini seç" checked={isAllSelected} onChange={(checked) => setSelected(new Set(checked ? cards.map((card) => card.code) : []))} />
            </TableHead>
            <TableHead>Kod</TableHead>
            <TableHead className="max-sm:hidden">Kişi</TableHead>
            <TableHead className="max-sm:hidden">Durum</TableHead>
            <TableHead className="max-sm:hidden">Parti</TableHead>
            <TableHead>Çip</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cards.map((card) => (
            <TableRow key={card.code}>
              <TableCell><Tick label={`${card.code} kartını seç`} checked={selected.has(card.code)} onChange={(checked) => toggle(card.code, checked)} /></TableCell>
              <TableCell>
                <Link href={`/yonetim/kartlar/${card.code}`} className="inline-block py-3 font-mono underline underline-offset-4">{card.code}</Link>
                <p className="pb-2 text-muted-foreground sm:hidden">{card.person ?? "Bağlı değil"}<br />{card.statusLabel}</p>
              </TableCell>
              <TableCell className="max-sm:hidden">{card.person ?? <span className="text-muted-foreground">Bağlı değil</span>}</TableCell>
              <TableCell className="max-sm:hidden"><Badge variant={card.status === "disabled" ? "destructive" : "outline"}>{card.statusLabel}</Badge></TableCell>
              <TableCell className="max-sm:hidden">{card.batch}</TableCell>
              <TableCell>
                <div className="flex gap-2 max-sm:flex-col max-sm:items-start sm:items-center">
                  <CopyButton text={card.nfcLink} label="NFC linki" />
                  <WrittenButton cardId={card.id} isWritten={card.isWritten} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Tick({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="grid size-11 cursor-pointer place-content-center">
      <Checkbox className="size-5" aria-label={label} checked={checked} onCheckedChange={(value) => onChange(value === true)} />
    </label>
  );
}

export function WrittenButton({ cardId, isWritten }: { cardId: string; isWritten: boolean }) {
  return (
    <ActionButton size="sm" variant={isWritten ? "ghost" : "outline"} aria-pressed={isWritten} action={() => setCardWritten(cardId, !isWritten)}>
      {isWritten ? "Yazıldı ✓" : "Yazıldı işaretle"}
    </ActionButton>
  );
}
