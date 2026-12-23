import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { NOTICE_VERSION } from "@/features/leads/notice";

export const metadata: Metadata = { title: "KVKK aydınlatma metni", robots: { index: false } };

// Metin değişince NOTICE_VERSION da değiştirilir.
export default function PrivacyNoticePage() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 py-12 leading-relaxed">
      <h1 className="text-3xl font-semibold text-balance">Numara bırakma formu için aydınlatma metni</h1>
      <p className="border-l-4 border-amber-700 bg-amber-50 px-4 py-3 font-medium text-amber-950">
        [HUKUKÇU KONTROLÜ GEREKLİ] Bu metin taslaktır, yayına alınmadan önce tamamlanacaktır.
      </p>
      <h2 className="text-xl font-semibold">Hangi bilgileri alıyoruz?</h2>
      <p>Formu doldurursanız adınızı, telefon numaranızı ve yazdığınız notu alırız.</p>
      <h2 className="text-xl font-semibold">Neden alıyoruz?</h2>
      <p>
        Yalnızca sayfasını ziyaret ettiğiniz kişi ya da işletme size dönüş yapabilsin diye. Bilgileriniz o kişi
        ya da işletmeye iletilir ve {brand.name} altyapısında saklanır.
      </p>
      <h2 className="text-xl font-semibold">Haklarınız</h2>
      <p>
        6698 sayılı Kanun&apos;un 11. maddesine göre bilgilerinize erişmeyi, düzeltilmesini ve silinmesini
        isteyebilirsiniz.
      </p>
      <p className="text-sm text-neutral-600">Metin sürümü: {NOTICE_VERSION}</p>
    </main>
  );
}
