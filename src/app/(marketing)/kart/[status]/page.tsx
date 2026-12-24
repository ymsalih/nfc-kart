import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { whatsappUrl } from "@/lib/phone";
import { Notice, noticeButtonClass } from "../../../Notice";

// /k/KOD profile gidemezse buradaki sayfalardan birine yönlendirir.
const NOTICES: Record<string, { title: string; text: string; hasContact: boolean }> = {
  bulunamadi: {
    title: "Kart bulunamadı",
    text: "Bu adrese bağlı bir kart yok. Adresi elle yazdıysanız kodu kontrol edin.",
    hasContact: false,
  },
  "etkin-degil": {
    title: "Bu kart henüz etkinleştirilmedi",
    text: "Kart size aitse kartı aldığınız kişiye haber verin, sayfanıza bağlasın.",
    hasContact: true,
  },
  kullanilamiyor: {
    title: "Bu kart şu an kullanılamıyor",
    text: "Kart size aitse kartı aldığınız kişiye haber verin, yeniden açsın.",
    hasContact: true,
  },
  ulasilamiyor: {
    title: "Karta şu an ulaşılamıyor",
    text: "Sorun bizden kaynaklanıyor. Biraz sonra kartı yeniden okutun.",
    hasContact: false,
  },
};

export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return Object.keys(NOTICES).map((status) => ({ status }));
}

async function loadNotice(params: PageProps<"/kart/[status]">["params"]) {
  const { status } = await params;
  return (Object.hasOwn(NOTICES, status) && NOTICES[status]) || notFound();
}

export async function generateMetadata({ params }: PageProps<"/kart/[status]">): Promise<Metadata> {
  return { title: (await loadNotice(params)).title, robots: { index: false } };
}

export default async function CardNoticePage({ params }: PageProps<"/kart/[status]">) {
  const { title, text, hasContact } = await loadNotice(params);
  return (
    // "şu an" satır sonunda ikiye bölünmesin.
    <Notice title={title.replace("şu an", "şu\u00a0an")} text={text}>
      {hasContact && brand.whatsapp && (
        <a
          href={whatsappUrl(brand.whatsapp, "Merhaba, kartımla ilgili yazıyorum.")}
          className={noticeButtonClass}
        >
          WhatsApp&apos;tan yaz
        </a>
      )}
    </Notice>
  );
}
