import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { whatsappUrl } from "@/lib/phone";
import { getSector, sectorIds } from "@/sectors/registry";
import { Waves } from "../BrandLink";
import { PhonePreview } from "./PhonePreview";
import { SectorCard } from "./SectorCard";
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

const container = "mx-auto max-w-[70rem] px-5 sm:px-8";
const heading = "text-[1.75rem] leading-tight font-semibold tracking-[-0.025em] text-balance sm:text-[2.5rem]";
const button = "inline-flex min-h-14 items-center justify-center rounded-[14px] bg-[#16181c] px-7 text-lg font-semibold text-white";

export default function HomePage() {
  const showcase = getSector(sectorIds[0]!)!;
  return (
    <>
      <div className="overflow-hidden bg-[#eff0f2]">
        <header className={`${container} flex items-center justify-between gap-4 pt-4`}>
          <p className="flex items-center gap-2 text-lg font-semibold"><Waves className="size-6" />{brand.name}</p>
          <Link href="/giris" className="flex min-h-11 items-center font-medium">Giriş yap</Link>
        </header>
        <div className={`${container} grid items-center gap-14 pt-12 lg:h-[42rem] lg:grid-cols-[minmax(0,1fr)_36rem] lg:gap-6 lg:pt-0`}>
          <div className="lg:pb-16">
            <h1 className="text-[clamp(2.5rem,11vw,4rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">{HEADLINE}</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-[#4c5158] sm:text-xl sm:leading-relaxed">{SUMMARY}</p>
            <a href="#ornekler" className={`${button} mt-8`}>Örnek sayfaları görün</a>
          </div>
          {/* Dar ekranda kart telefonun üst kenarına, geniş ekranda arkasına yaklaşır. İkisinde de gerçek okutma yeridir. */}
          <div className="relative mx-auto h-[35rem] w-full max-w-[21rem] sm:h-[34rem] sm:max-w-[36rem] lg:h-full">
            <PhonePreview sector={showcase} className="absolute top-44 right-0 sm:top-0 sm:z-10 lg:top-14" />
            <div inert aria-hidden="true" className="absolute top-3 left-0 w-68 -rotate-6 rounded-[4.5%/7.2%] shadow-[0_20px_40px_-12px_rgb(20_24_32/0.45)] sm:top-60 sm:left-2 sm:w-72">
              <SectorCard sector={showcase} />
            </div>
          </div>
        </div>
      </div>

      <main>
        <section aria-labelledby="ornekler" className={`${container} py-20 sm:py-28`}>
          <h2 id="ornekler" className={`${heading} scroll-mt-8`}>Mesleğinizi seçin, örnek sayfayı görün</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-12 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4">
            {sectorIds.map((id) => {
              const sector = getSector(id)!;
              return (
                <li key={id}>
                  <Link href={`/demo/${id}`} className="block rounded-xl font-medium sm:text-lg">
                    <SectorCard sector={sector} />
                    <span className="flex min-h-11 items-center pt-1">{sector.label}</span>
                  </Link>
                </li>
              );
            })}
            <li className="text-pretty text-[#4c5158] sm:text-lg">Mesleğiniz burada yok mu? Genel sayfa her işe uyar.</li>
          </ul>
        </section>

        <section className="bg-[#eff0f2]">
          <div className={`${container} py-20 sm:py-28`}>
            <h2 className={heading}>Kart bir kez basılır, sayfa hep güncel kalır</h2>
            <ol className="mt-10 grid gap-9 sm:mt-14 md:grid-cols-3 md:gap-10">
              {STEPS.map(([title, text], index) => (
                <li key={title}>
                  <p aria-hidden="true" className="text-lg font-medium text-[#5d6269]">{index + 1}</p>
                  <h3 className="mt-2 text-xl leading-snug font-semibold tracking-[-0.01em]">{title}</h3>
                  <p className="mt-2 max-w-sm leading-relaxed text-pretty text-[#4c5158]">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={`${container} grid gap-8 py-20 sm:py-28 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}>
          <h2 className={heading}>Sık sorulanlar</h2>
          <div className="divide-y divide-[#e4e5e8] border-y border-[#e4e5e8]">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg leading-snug font-medium [&::-webkit-details-marker]:hidden">
                  {question}
                  <span aria-hidden="true" className="text-2xl leading-none font-normal text-[#5d6269] group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-prose pb-5 leading-relaxed text-[#4c5158]">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        {brand.whatsapp && (
          <section className={`${container} pb-20 sm:pb-28`}>
            <h2 className={heading}>Kart almak için bize yazın</h2>
            <a href={whatsappUrl(brand.whatsapp, "Merhaba, NFC kart hakkında bilgi almak istiyorum.")} className={`${button} mt-6`}>WhatsApp&apos;tan yazın</a>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
