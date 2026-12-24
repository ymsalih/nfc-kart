import type { Metadata } from "next";
import Link from "next/link";
import { legal } from "@/config/legal";
import { Controller, Fill, LegalPage, Rights, TransferAbroad } from "../LegalPage";

export const metadata: Metadata = { title: "Gizlilik", robots: { index: !legal.isDraft } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Gizlilik" version="taslak-4">
      <p>Bu sayfa hangi bilgiyi neden tuttuğumuzu anlatır. Reklam göstermeyiz, bilgileri satmayız.</p>
      <h2>Bilgilerinizden kim sorumlu?</h2>
      <Controller />

      <h2>Kart okuttuysanız</h2>
      <ul>
        <li>Kartın NFC ile mi QR ile mi okutulduğunu, telefonunuzun türünü (iPhone, Android ya da diğer) ve zamanı kaydederiz. Kart sahibi yalnızca toplam sayıyı görür.</li>
        <li>Aynı kişinin sayacı şişirmesini önlemek için IP adresinizden ve tarayıcı bilginizden her gün değişen bir özet üretiriz. IP adresinizi veritabanımızda saklamayız.</li>
        <li>Sayfayı gezerken adınızı ya da numaranızı istemeyiz. Kendiniz numara bırakırsanız <Link href="/kvkk" className="underline underline-offset-4">aydınlatma metni</Link> geçerlidir.</li>
        <li>Okutma kayıtlarını saklama süresi: <Fill value={legal.scanRetention} what="saklama süresi" />.</li>
      </ul>

      <h2>Kart sahibiyseniz</h2>
      <ul>
        <li><strong>Sayfanızda herkesin gördüğü bilgiler:</strong> adınız, unvanınız, işletmeniz, telefonunuz, adresiniz ve bölümlere kendi yazdıklarınız. Sayfanızın adresini bilen herkes görebilir. Arama motorlarına sayfanızı listelememelerini söyleriz.</li>
        <li><strong>E-posta adresiniz:</strong> giriş yapmanız, şifre yenilemeniz ve güvenlik bildirimleri içindir. Sayfanıza ayrıca bir e-posta eklerseniz o adres sayfanızda ya da kişi kartınızda görünür.</li>
        <li><strong>Şifreniz:</strong> okunamayacak biçimde saklanır, biz de göremeyiz.</li>
        <li><strong>IBAN eklediyseniz:</strong> IBAN ve hesap sahibinin adı, ziyaretçi düğmeye bastığında, kuyumcu sayfalarında ise sayfa açılınca görünür. Kaldırdığınız ya da değiştirdiğiniz IBAN hemen silinir, kaydını tutmayız. Ödemeler bizim üzerimizden geçmez.</li>
        <li><strong>CV yüklediyseniz:</strong> PDF dosyanız sayfanızı açan herkese açıktır. Kaldırdığınız ya da değiştirdiğiniz dosya hemen silinir.</li>
        <li><strong>Fotoğraf ya da logo yüklediyseniz:</strong> sayfanızı açan herkes görebilir. Cihazınızda küçültülür, asıl dosya ve çekildiği yer gibi bilgiler bize gelmez. Kaldırdığınız ya da değiştirdiğiniz fotoğraf hemen silinir.</li>
        <li><strong>Silinmek isterseniz:</strong> sayfanız, giriş hesabınız, IBAN&apos;ınız, CV&apos;niz, fotoğrafınız, size bırakılan numaralar ve okutma kayıtlarınız kalıcı olarak silinir. Şifreli yedeklerden de şu sürede çıkar: <Fill value={legal.backupRetention} what="yedek saklama süresi" />.</li>
      </ul>
      <p>
        Hukuki sebep: <Fill value={null} what="Kanun'un 5. maddesindeki sebepler, hukukçu yazacak" />
      </p>

      <h2>Çerezler</h2>
      <p>
        Kart okutan ziyaretçiye çerez bırakmayız. Yalnızca panele giriş yapan kart sahibinin tarayıcısında, oturumu açık
        tutan zorunlu bir çerez bulunur. Reklam ve izleme çerezi yoktur.
      </p>

      <h2>Kimlere aktarıyoruz?</h2>
      <p>
        Veritabanı ve barındırma hizmeti aldığımız şirketlere, e-posta gönderdiğimizde{" "}
        <Fill value={legal.mailProvider} what="e-posta şirketi" /> hizmetine ve kanunen yetkili kurumlar isterse onlara.
        WhatsApp, harita ya da sosyal medya linkine basarsanız o sitenin kendi kuralları geçerli olur.
      </p>
      <TransferAbroad />
      <Rights />
    </LegalPage>
  );
}
