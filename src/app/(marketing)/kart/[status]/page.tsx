import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { whatsappUrl } from "@/lib/phone";

// /k/KOD profile gidemezse buradaki sayfalardan birine yönlendirir.
const NOTICES: Record<string, { title: string; text: string; hasContact: boolean }> = {
  bulunamadi: {
    title: "Kart bulunamadı",
    text: "Bu adrese bağlı bir kart yok. Adresi elle yazdıysanız kodu kontrol edin.",
    hasContact: false,
  },
  "etkin-degil": {
    title: "Bu kart henüz etkinleştirilmedi",
    text: "Kart size aitse etkinleştirmemiz için bize ulaşın.",
    hasContact: true,
  },
  kullanilamiyor: {
    title: "Bu kart şu an kullanılamıyor",
    text: "Kart size aitse yeniden açmamız için bize ulaşın.",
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
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-3 p-6">
      <h1 className="text-3xl leading-tight font-semibold tracking-[-0.025em] text-balance">{title}</h1>
      <p className="text-lg leading-relaxed text-[#4c5158]">{text}</p>
      {hasContact && brand.whatsapp && (
        <a
          href={whatsappUrl(brand.whatsapp, "Merhaba, kartımla ilgili yazıyorum.")}
          className="mt-3 inline-flex min-h-12 items-center justify-center rounded-[14px] bg-[#16181c] px-5 py-3 font-semibold text-white"
        >
          WhatsApp&apos;tan yaz
        </a>
      )}
    </main>
  );
}
