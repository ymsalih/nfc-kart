import type { ComponentType, ReactNode } from "react";
import type { BlockType } from "@/blocks/registry";
import type { BlockViewProps, OrganizationContent } from "@/blocks/types";

/** Blokların kullandığı değişkenler. `line`: ince ayraç, `field*`: form alanları, `card*`: üstteki kart. */
export const BASE_VARIABLES = [
  "bg", "surface", "ink", "muted", "accent", "accent-ink", "line", "field", "field-ink", "field-line", "radius",
  "card", "card-ink", "card-muted", "card-motif", "card-line",
] as const;
export type BaseVariable = (typeof BASE_VARIABLES)[number];

export interface Palette {
  id: string;
  label: string;
  /** Değerler hex olmalı: paylaşım görseli CSS değişkeni okuyamaz. Sektör kendi değişkenini ekleyebilir. */
  variables: Record<BaseVariable, string> & Record<string, string>;
}

/** Desenin rengi: sayfada `var(--x)`, paylaşım görselinde paletin hex değeri. */
export type ColorOf = (variable: string) => string;

/** Kartın üstündeki kabartma desen: 400 × 480 alana çizilen SVG içeriği. Rengi yalnızca `card-motif`. */
export type MotifDrawing = (props: { color: ColorOf }) => ReactNode;

/** Kişi adının yazılışı. `glyph`: bir harfin yazı boyutuna oranla en fazla genişliği, uzun ad taşmasın diye. */
export interface NameStyle {
  stretch: string;
  weight: number;
  tracking: string;
  glyph: number;
}

export interface ProfileContent {
  fullName: string;
  title: string | null;
  company: string | null;
  phone: string | null;
  whatsapp: string | null;
  whatsappMessage: string | null;
  /** Yalnızca rehbere kaydederken kullanılır. */
  email: string | null;
}

export interface StoredBlock {
  type: string;
  data: unknown;
  schemaVersion: number;
}

export interface ProfileInput {
  palette: string;
  profile: ProfileContent;
  organization: OrganizationContent | null;
  /** Görünür bloklar, sıralı. */
  blocks: StoredBlock[];
}

export interface TemplateBlock {
  type: string;
  /** Başlıksız, tek satırlık bilgi: saat, adres gibi. Art arda gelenler tek liste olur. */
  isRow?: boolean;
  content: ReactNode;
}

export interface TemplateProps {
  profile: ProfileContent;
  actions: ProfileAction[];
  blocks: TemplateBlock[];
  footer: ReactNode;
  Motif: MotifDrawing;
  nameStyle: NameStyle;
}

export interface ProfileAction {
  kind: "whatsapp" | "call" | "lead" | "save";
  label: string;
  /** Geniş ekranda etiketin yanında: telefon numarası gibi. */
  detail?: string;
  href: string;
  isPrimary: boolean;
}

/** Sektörün profil bilgisine koyduğu kural için. Adres henüz yoksa `slug` verilmez. */
export interface CheckedProfile {
  fullName: string;
  title: string | null;
  company: string | null;
  slug?: string;
}

export interface SectorDefinition<Type extends string = BlockType> {
  id: string;
  label: string;
  /** true: OPEN_SECTORS bayrağıyla açılana kadar hiçbir yerde görünmez, sayfası da açılmaz. */
  needsApproval?: boolean;
  Motif: MotifDrawing;
  nameStyle: NameStyle;
  /** İlki varsayılan. */
  palettes: [Palette, ...Palette[]];
  allowedBlocks: Type[];
  /** Yeni profil açılınca eklenen bloklar, sıralı. */
  defaultBlocks: { type: Type; data?: unknown }[];
  /** Doldurulmadan profil yayına alınamaz. */
  requiredBlocks?: Type[];
  primaryAction: Exclude<ProfileAction["kind"], "save">;
  whatsappMessage: string;
  leadForm?: { title: string; noteLabel: string; submitLabel: string };
  /** Panelde uyarı gösterir. */
  contentWarnings?: { terms: string[]; message: string }[];
  /** Kurala uymayan alanların iletileri. Uymayan bilgi kaydedilmez, profil yayına alınamaz. */
  checkProfile?: (profile: CheckedProfile) => Partial<Record<keyof CheckedProfile, string>>;
  /** Varsayılanların ikisi de true. externalLinks kapalıysa WhatsApp düğmesi de yoktur. */
  policy?: { externalLinks?: boolean; brandFooter?: boolean };
  // Bloğun veri tipi burada bilinemez, bu yüzden `any` kaçınılmaz.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  blockOverrides?: Partial<Record<Type, ComponentType<BlockViewProps<any>>>>;
  /** Ortak düzen (`CardTemplate`) yetmiyorsa sektörün kendi düzeni. */
  Template?: ComponentType<TemplateProps>;
  /** /demo/<sektor> için kurgusal veri. */
  demo: Omit<ProfileInput, "palette" | "blocks"> & { blocks: { type: Type; data: unknown }[] };
}
