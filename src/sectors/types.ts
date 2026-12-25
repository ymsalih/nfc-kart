import type { Account } from "@/blocks/social/accounts";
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

/** Çizimin rengi, hex: kartın kendi rengi varsa o, yoksa paletinki. */
export type ColorOf = (variable: string) => string;

export interface PosterLayers {
  /** Kartın zemini, CSS `background` değeri. */
  background: string;
  /** Kartı çevreleyen çerçeve, çizimin altında. Üst ve alt yarısı kartın yarısında buluşur. */
  frame?: { top: ReactNode; bottom: ReactNode };
  /** Üst kenara yaslı, 400 × 300. Simgenin ortası (200, 140) çevresindedir, ad 236'dan sonra başlar. */
  top: ReactNode;
  /** Alt kenara yaslı, 400 × 200. */
  bottom?: ReactNode;
}
/** Sayfanın üstündeki kart: basılı kartın çizimleri, dikey ve büyük. Renkler basılı kartınkidir. */
export type PosterDrawing = (props: { color: ColorOf; /** Ortada fotoğraf ya da baş harfler var. */ hasPhoto: boolean }) => PosterLayers;

/** Basılı kartın süslemesi: 916 × 600 alana (91,6 × 60 mm, 3 mm taşma payı dahil) çizilen SVG içeriği. */
export type PrintArt = (props: { side: PrintSide; color: ColorOf }) => ReactNode;
/** `name`: adın rengi, verilmezse `card-ink`. `band`, `band-ink`: alttaki şerit ve yazısı. `page`: sayfadaki kartın düğme zemini, `card`tan farklıysa. `action`: sayfadaki asıl düğme, verilmezse adın rengi. `swatch`: renk seçerken görünen renk, verilmezse kartın kendisi, `stripe`: altındaki şerit. `tint`: sayfa zemininin tonu, verilmezse `metal` ya da `card`. `frame`: karekodun ve şeridin çizgisi. */
export type PrintColors = Record<string, string>;
type PrintLine = [top: number, size: number];
export type PrintSide = "front" | "back";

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
  /** Rehbere kaydederken kullanılır. Sayfada yalnızca `showsEmail` ile görünür. */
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
  /** Sayfadaki bilgilerin son değiştiği an. Yalnızca `showsUpdatedAt` olan sektörde görünür. */
  updatedAt?: Date;
}

export interface TemplateBlock {
  type: string;
  /** Başlıksız, tek satırlık bilgi: saat, adres gibi. Art arda gelenler tek liste olur. */
  isRow?: boolean;
  /** Bölüm şeridindeki adı. Yoksa şeritte yer almaz. */
  nav?: string;
  content: ReactNode;
}

export interface TemplateProps {
  profile: ProfileContent;
  actions: ProfileAction[];
  blocks: TemplateBlock[];
  leadBlock?: string;
  footer: ReactNode;
  poster: PosterLayers;
  nameStyle: NameStyle;
  /** Karttaki hesap kısa yolları. Hesaplar zaten ilk bölümdeyse boştur. */
  accounts: Account[];
  /** Yalnızca yüklenmiş bir fotoğraf varsa dolu. */
  photoHref?: string;
  /** Yalnızca `monogram` kullanan sektörde: ad soyadın baş harfleri. */
  monogram?: string;
}

export interface ProfileAction {
  kind: "whatsapp" | "call" | "email" | "lead" | "save";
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
  Poster: PosterDrawing;
  nameStyle: NameStyle;
  /** İlki varsayılan. */
  palettes: [Palette, ...Palette[]];
  allowedBlocks: Type[];
  /** Yeni profil açılınca eklenen bloklar, sıralı. */
  defaultBlocks: { type: Type; data?: unknown }[];
  primaryAction: Exclude<ProfileAction["kind"], "save">;
  whatsappMessage: string;
  /** Panelde "İşletme adı" alanının bu sektördeki adı. */
  companyLabel?: string;
  /** Sayfada e-posta düğmesi de olsun. Asıl düğmesi e-posta olan sektörde zaten vardır. */
  showsEmail?: boolean;
  /** Sayfanın altında son güncelleme tarihi yazar. Sağlık mesleklerinde zorunludur. */
  showsUpdatedAt?: boolean;
  /** İletişim düzeninde: kart sahibi sırasını değiştirmediyse bu bölüm iletişim bilgilerinden önce gelir. */
  leadBlock?: Type;
  /** Sayfada yalnızca ad ve IBAN vardır. İletişim bilgisi gösterilmez, kart sahibinin paneli tek IBAN ekranıdır. */
  onlyIban?: boolean;
  /** Kart sahibi isterse fotoğraf ya da logo yükler. Yalnızca `photoHref` gösteren düzenlerde. */
  hasPhoto?: boolean;
  /** Kişinin baş harfleri kartın ve sayfanın simgesidir. */
  monogram?: boolean;
  /** Basılı kartın tasarımı. Yoksa matbaaya yalnızca QR verilir. */
  print?: {
    Art: PrintArt;
    label: string;
    /** false: arka yüzün altında renkli şerit, karekodun çevresinde çizgi olmaz. */
    hasBand?: boolean;
    /** Karekod kutusunun üstten uzaklığı (0,1 mm) ve bir karesinin piksel sayısı. */
    qr?: { top: number; module: number; /** Çerçevesi renkli, "QR OKUT" yazısı çerçevenin içinde. */ hasPlate?: boolean };
    /** Kartta kişinin adı yerine hep aynı yazı durur. `kind`: arka yüzde "DİJİTAL KARTVİZİT" yerine yazan. */
    fixedText?: { name: string; title: string; kind: string };
    /** Kartın yazısı sayfadaki addan farklıysa. */
    nameStyle?: NameStyle;
    /** Palete göre basılı kartın ve sayfadaki kartın renkleri. Verilmeyen renk paletten gelir. */
    colors?: Record<string, PrintColors>;
    /** Ön yüzdeki yazıların üstten uzaklığı ve boyutu, 0,1 mm. `width`: uzun adın sığacağı genişlik. */
    text?: { width: number; name: PrintLine; title: PrintLine; tap: PrintLine };
  };
  leadForm?: { title: string; noteLabel: string; submitLabel: string };
  /** Panelde uyarı gösterir. */
  contentWarnings?: { terms: string[]; message: string }[];
  /** Kurala uymayan alanların iletileri. Uymayan bilgi kaydedilmez, profil yayına alınamaz. */
  checkProfile?: (profile: CheckedProfile) => Partial<Record<keyof CheckedProfile, string>>;
  /** Varsayılanların ikisi de true. externalLinks kapalıysa WhatsApp düğmesi de yoktur. */
  policy?: { externalLinks?: boolean; brandFooter?: boolean };
  /** Bölüm şeridindeki adı bu sektörde farklı olan bloklar. */
  navLabels?: Partial<Record<Type, string>>;
  // Bloğun veri tipi burada bilinemez, bu yüzden `any` kaçınılmaz.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  blockOverrides?: Partial<Record<Type, ComponentType<BlockViewProps<any>>>>;
  /** Ortak düzen (`CardTemplate`) yetmiyorsa sektörün kendi düzeni. */
  Template?: ComponentType<TemplateProps>;
  /** /demo/<sektor> için kurgusal veri. */
  demo: Omit<ProfileInput, "palette" | "blocks"> & { /** public/ içindeki örnek fotoğraf. */ photo?: string; blocks: { type: Type; data: unknown }[] };
}
