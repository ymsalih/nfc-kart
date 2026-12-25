import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import type { RevealIbans } from "./iban/state";
import type { LeadAction } from "./lead_form/state";
import type { Account } from "./social/accounts";

/** Bloğun sayfadan aldığı, kendi verisinde olmayan bilgiler. */
export interface BlockContext {
  /** false ise blok dış siteye link veremez (sektör kuralı). */
  externalLinks: boolean;
  /** Profilin WhatsApp numarası, E.164. Yoksa blok WhatsApp'tan sorduramaz. */
  whatsapp?: string;
  /** Metni sektörden, kaydeden fonksiyonu sayfadan gelir. */
  leadForm?: { title: string; noteLabel: string; submitLabel: string; action: LeadAction };
  /** Yalnızca profilin yayında bir IBAN'ı varsa dolu. IBAN'ın kendisi burada yoktur, düğmeye basınca gelir. */
  revealIbans?: RevealIbans;
  /** CV'nin adresi. Yalnızca yüklenmiş bir CV varsa dolu. */
  cvHref?: string;
}

export interface BlockViewProps<T> {
  data: T;
  context: BlockContext;
}

/** `Editor.tsx` dosyalarının aldığı özellikler (editors.ts). */
export interface BlockEditorProps<T> {
  value: T;
  onSave: (data: T) => Promise<ActionResult>;
}

/** Bağlı ofisin ortak bilgileri. Profildeki değer doluysa o kazanır. */
export interface OrganizationContent {
  name: string;
  phone: string | null;
  address: string | null;
  mapsUrl: string | null;
  website: string | null;
}

export interface BlockDefinition<T, Type extends string = string> {
  type: Type;
  /** Veri biçimi sürümü. Biçim değişince artırılır ve `migrate` yazılır. */
  version: number;
  /** Panelde görünen ad. */
  label: string;
  description: string;
  icon: LucideIcon;
  schema: z.ZodType<T>;
  defaults: T;
  /** Boş blok herkese açık sayfada hiç gösterilmez. */
  isEmpty: (data: T, now: Date) => boolean;
  /** Verisi dolu olsa da bu sayfada gösterilemeyen blok atlanır: sektörde dış link yasak, IBAN yok. */
  isAvailable?: (context: BlockContext) => boolean;
  migrate?: (data: unknown, fromVersion: number) => unknown;
  /** Boş alanları ofis bilgisiyle doldurur. */
  inherit?: (data: T, organization: OrganizationContent) => T;
  /** Sayfadaki bölüm şeridinde yazan kısa ad. Verilmezse `label`, false ise şeritte yer almaz. */
  nav?: string | false;
  /** Bloktaki hesaplar. Kartın üstünde de kısa yol olarak görünür. */
  accounts?: (data: T) => Account[];
  /** true: başlıklı bölüm değil, `InfoRow` ile çizilen tek satır. */
  isRow?: boolean;
  /** Saf bileşen, veri çekmez: panel önizlemesinde de çalışır. */
  View: ComponentType<BlockViewProps<T>>;
}

// Kayıt sistemi farklı veri tiplerindeki blokları tek listede tutar. Tip güvenliği
// defineBlock'ta ve schema.safeParse'ta sağlanır, burada `any` kaçınılmaz.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyBlockDefinition = BlockDefinition<any>;

export function defineBlock<T, const Type extends string>(definition: BlockDefinition<T, Type>) {
  return definition;
}
