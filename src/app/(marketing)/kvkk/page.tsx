import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { legal } from "@/config/legal";
import { NOTICE_VERSION } from "@/features/leads/notice";
import { Controller, Fill, LegalPage, Rights, TransferAbroad } from "../LegalPage";

export const metadata: Metadata = { title: "KVKK aydınlatma metni", robots: { index: false } };

// Metin değişince NOTICE_VERSION da değiştirilir.
export default function PrivacyNoticePage() {
  return (
    <LegalPage title="Numara bırakma formu için aydınlatma metni" version={NOTICE_VERSION}>
      <p>
        Bir kart sahibinin sayfasındaki formdan numaranızı bıraktığınızda geçerlidir. Sitenin tamamı için{" "}
        <Link href="/gizlilik" className="underline underline-offset-4">gizlilik sayfasına</Link> bakın.
      </p>
      <h2>Bilgilerinizden kim sorumlu?</h2>
      <Controller />
      <p>
        Numaranızı bıraktığınız kart sahibi de bilgilerinizi kendi işi için kullanır ve bu kullanımdan kendisi sorumludur.{" "}
        <Fill value={null} what="kart sahibi ile platformun veri sorumlusu / veri işleyen rolleri, hukukçu yazacak" />
      </p>
      <h2>Hangi bilgileri alıyoruz?</h2>
      <p>Forma yazdığınız adı, telefon numarasını ve notu. Gönderdiğiniz tarihi ve gördüğünüz metnin sürümünü de kaydederiz.</p>
      <h2>Neden alıyoruz?</h2>
      <p>Yalnızca sayfasını ziyaret ettiğiniz kişi ya da işletme size dönüş yapabilsin diye. Reklam için kullanmayız, satmayız.</p>
      <h2>Kimlere aktarıyoruz?</h2>
      <p>
        Numaranızı bıraktığınız kart sahibine iletiriz. {brand.name} yöneticisi destek vermek için kayıtları görebilir.
        Kanunen yetkili kurumlar isterse onlarla paylaşırız.
      </p>
      <h2>Hangi yolla ve hangi hukuki sebeple?</h2>
      <p>
        Bilgiler sitedeki formdan, elektronik yolla alınır.{" "}
        <Fill value={null} what="Kanun'un 5. maddesindeki hukuki sebep, hukukçu yazacak" />
      </p>
      <TransferAbroad />
      <h2>Ne kadar saklıyoruz?</h2>
      <p>
        Süre: <Fill value={legal.leadRetention} what="saklama süresi" />. Kart sahibi kaydınızı daha önce silebilir.
      </p>
      <Rights />
    </LegalPage>
  );
}
