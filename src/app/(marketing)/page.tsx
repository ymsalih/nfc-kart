import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { whatsappUrl } from "@/lib/phone";
import { getSector, sectorIds } from "@/sectors/registry";
import { SectorCard, Waves } from "./SectorCard";
import { SiteFooter } from "./SiteFooter";

const HEADLINE = "Kartınızı yaklaştırın, sayfanız açılsın.";
const SUMMARY = "Mesleğinize göre hazırlanmış bir sayfa ve onu açan bir NFC kart. Karşınızdaki kişi uygulama indirmez.";

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: ${brand.description}` },
  description: SUMMARY,
  openGraph: { title: HEADLINE, description: SUMMARY, type: "website", locale: "tr_TR" },
};

const STEPS = [
  ["Bilgilerinizi verin", "Adınız, telefonunuz ve ne iş yaptığınız yeter. Sayfanızı biz açarız."],
  ["Kartınız basılsın", "Her kart yalnızca sahibinin sayfasını açar. Üstünde bir de QR kod bulunur."],
  ["Sayfanızı kendiniz yönetin", "Fiyatınız ya da numaranız değişince telefonunuzdan düzeltirsiniz. Kart aynı kalır."],
];

const QUESTIONS = [
  ["Karşımdaki kişinin telefonunda NFC yoksa?", "Kartın üstündeki QR kodu kamerasıyla okutur, aynı sayfa açılır."],
  ["Bilgilerim değişince yeni kart mı almam gerekir?", "Hayır. Kart yalnızca sayfanızın adresini taşır. Bilgileri panelden değiştirirsiniz, kart yeni halini açar."],
  ["Kartımı kaybedersem ne olur?", "Bize haber verin, o kartı kapatalım. Sayfanız durur, yeni bir karta bağlanır."],
  ["Kartım kaç kez okutuldu, görebilir miyim?", "Evet. Panelinizde haftalık ve aylık okutma sayısı var. Kimin okuttuğu görünmez."],
];

const heading = "text-3xl leading-tight font-extrabold tracking-[-0.02em] text-balance sm:text-4xl";

export default function HomePage() {
  return (
    <>
      <div className="bg-[#ffc42e]">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <p className="flex items-center gap-2 text-lg font-bold"><Waves className="size-6" />{brand.name}</p>
          <Link href="/giris" className="flex min-h-11 items-center font-semibold underline underline-offset-4">Giriş yap</Link>
        </header>
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-10 sm:px-8 sm:pt-16 sm:pb-16">
          <h1 className="text-[clamp(2.5rem,8.2vw,5.75rem)] leading-[0.98] font-black tracking-[-0.035em] text-balance">{HEADLINE}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed sm:mt-7 sm:text-xl">{SUMMARY}</p>
        </div>
      </div>

      <main>
        <section aria-labelledby="ornekler" className="bg-[linear-gradient(#ffc42e_7rem,transparent_7rem)] sm:bg-[linear-gradient(#ffc42e_9rem,transparent_9rem)]">
          <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
            <h2 id="ornekler" className="pb-4 text-xl font-bold sm:text-2xl">Mesleğinizi seçin, örnek sayfayı görün</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-6 sm:gap-y-6 md:grid-cols-3 lg:grid-cols-4">
              {sectorIds.map((id) => <li key={id}><SectorCard sector={getSector(id)!} /></li>)}
              <li className="max-w-xs text-base leading-relaxed text-pretty text-[#4d4839] sm:pt-2 sm:text-lg">
                Mesleğiniz burada yok mu? Genel sayfa her işe uyar.
              </li>
            </ul>
          </div>
        </section>

        <section className="border-t border-[#16130a]/15">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
            <h2 className={heading}>Kart bir kez basılır, sayfa hep güncel kalır</h2>
            <ol className="divide-y divide-[#16130a]/15 border-y border-[#16130a]/15">
              {STEPS.map(([title, text], index) => (
                <li key={title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] py-5 sm:grid-cols-[4rem_minmax(0,1fr)] sm:py-7">
                  <span aria-hidden="true" className="text-2xl leading-tight font-black tabular-nums sm:text-3xl">{index + 1}</span>
                  <div>
                    <h3 className="text-xl leading-snug font-bold sm:text-2xl">{title}</h3>
                    <p className="mt-1.5 max-w-prose text-lg leading-relaxed text-[#4d4839]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[#16130a] text-white [--focus:#ffc42e]">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 sm:py-24 md:grid-cols-2 md:gap-16">
            <div>
              <h2 className={heading}>Kartı okutan kişi</h2>
              <ul className="mt-6 space-y-3 text-lg leading-relaxed text-[#ddd8ca]">
                <li>Sizi rehberine kaydeder, numaranızı elle yazmaz.</li>
                <li>Arar ya da WhatsApp&apos;tan yazar.</li>
                <li>Fiyat listenizi, ürünlerinizi ya da portföyünüzü görür.</li>
                <li>Müsait değilseniz numarasını bırakır.</li>
              </ul>
            </div>
            <div>
              <h2 className={heading}>Siz</h2>
              <ul className="mt-6 space-y-3 text-lg leading-relaxed text-[#ddd8ca]">
                <li>Sayfanızı telefonunuzdan düzenlersiniz.</li>
                <li>Bırakılan numaraları panelinizde görürsünüz.</li>
                <li>Kartınızın kaç kez okutulduğunu izlersiniz.</li>
                <li>Çalışanlarınız için ayrı kartlar alır, ofis bilgisini ortak kullanırsınız.</li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
            <h2 className={heading}>Sık sorulanlar</h2>
            <div className="mt-6 divide-y divide-[#16130a]/15 border-y border-[#16130a]/15">
              {QUESTIONS.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {question}
                    <span aria-hidden="true" className="text-2xl leading-none font-normal group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-prose pb-5 text-lg leading-relaxed text-[#4d4839]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {brand.whatsapp && (
          <section className="bg-[#ffc42e]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12 sm:px-8 sm:py-16">
              <h2 className={heading}>Kart almak için bize yazın</h2>
              <a
                href={whatsappUrl(brand.whatsapp, "Merhaba, NFC kart hakkında bilgi almak istiyorum.")}
                className="flex min-h-14 items-center rounded-[0.6rem] bg-[#16130a] px-7 text-lg font-bold text-white"
              >
                WhatsApp&apos;tan yazın
              </a>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
