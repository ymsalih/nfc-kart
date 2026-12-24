"use client";

import Link from "next/link";
import { type ReactNode, useId, useState } from "react";
import { externalLinkProps } from "@/blocks/ui";
import { whatsappUrl } from "@/lib/phone";
import { ACTION_ICONS } from "@/sectors/ActionLinks";
import { CardFace } from "@/sectors/print/CardFace";
import type { CardFaceDesign } from "@/sectors/print/design";
import { type Order, orderMessage } from "../message";
import { useOrder } from "../OrderContext";

const inputClass = "min-h-13 w-full rounded-[14px] border border-[#878c94] bg-white px-4 text-base placeholder:text-[#5d6269]";

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-medium">{label}</label>
      {children(id)}
    </div>
  );
}

/** Yazılan ad anında kartın üstünde görünür. Sipariş bize kaydedilmez, hazır mesaj olarak WhatsApp'ta açılır. */
export function OrderForm({ design, sectorId, sectorLabel, hasPrintDesign, whatsapp }: {
  design: CardFaceDesign; sectorId: string; sectorLabel: string; hasPrintDesign: boolean; whatsapp: string | null;
}) {
  const [order, setOrder] = useOrder();
  const [paletteId, setPaletteId] = useState(design.palettes[0]!.id);
  const color = design.palettes.find(({ id }) => id === paletteId)!.label;
  const bind = (name: keyof Order) => ({
    value: order[name], onChange: (event: { target: { value: string } }) => setOrder({ ...order, [name]: event.target.value }),
  });

  return (
    <div className="mt-6 grid gap-x-16 gap-y-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      {/* Telefonda yazarken kart ekranda kalır. */}
      <div className="sticky top-0 z-10 -mx-5 self-start bg-white px-5 py-3 sm:static sm:mx-0 sm:p-0 lg:sticky lg:top-8">
        <CardFace design={design} paletteId={paletteId} fullName={order.fullName.trim() || "Adınız Soyadınız"} title={order.title.trim() || (order.fullName.trim() ? "" : "Unvanınız")} />
        <p className="mt-4 hidden text-[#4c5158] sm:block">
          {hasPrintDesign ? "Kartın ön yüzü. Arka yüzünde sayfanızı açan QR kod bulunur." : "Kartın son tasarımını WhatsApp'ta birlikte belirleriz."}{" "}
          <Link href={`/demo/${sectorId}`} className="underline underline-offset-4">Kartın açtığı örnek sayfa</Link>
        </p>
      </div>

      <div className="space-y-5">
        <fieldset>
          <legend className="font-medium">Renk</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {design.palettes.map(({ id, label, swatch }) => (
              <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[14px] border border-[#878c94] px-3 has-checked:border-[#16181c] has-checked:ring-1 has-checked:ring-[#16181c] has-focus-visible:outline-3 has-focus-visible:outline-offset-3">
                <input type="radio" name="renk" value={id} checked={id === paletteId} onChange={() => setPaletteId(id)} className="sr-only" />
                <span aria-hidden="true" className="h-5 w-8 rounded border border-black/10" style={{ background: swatch }} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Kartta yazacak ad">{(id) => <input id={id} {...bind("fullName")} maxLength={60} autoComplete="name" autoCapitalize="words" className={inputClass} />}</Field>
        <Field label="Unvan ya da meslek">{(id) => <input id={id} {...bind("title")} maxLength={60} autoComplete="organization-title" className={inputClass} />}</Field>
        <Field label="İşletme adı">{(id) => <input id={id} {...bind("company")} maxLength={80} autoComplete="organization" className={inputClass} />}</Field>
        <Field label="Kaç kart">{(id) => <input id={id} {...bind("count")} type="number" inputMode="numeric" min={1} max={999} className={`${inputClass} max-w-32`} />}</Field>
        <Field label="Eklemek istediğiniz">{(id) => <textarea id={id} {...bind("note")} rows={3} maxLength={500} className={`${inputClass} py-3`} />}</Field>
        {whatsapp ? (
          <>
            <a
              href={whatsappUrl(whatsapp, orderMessage({ sector: sectorLabel, color }, order))} {...externalLinkProps}
              className="flex min-h-14 items-center justify-center gap-2.5 rounded-[14px] bg-[#16181c] px-6 text-lg font-semibold text-white"
            >
              {ACTION_ICONS.whatsapp}WhatsApp&apos;tan fiyat al
            </a>
            <p className="text-sm leading-relaxed text-[#4c5158]">
              WhatsApp hazır mesajla açılır, gönderince size fiyat yazarız. Boş bıraktıklarınızı orada konuşuruz. Bu sayfa bilgilerinizi kaydetmez.
            </p>
          </>
        ) : <p className="font-medium">Sipariş hattımız çok yakında açılıyor.</p>}
      </div>
    </div>
  );
}
