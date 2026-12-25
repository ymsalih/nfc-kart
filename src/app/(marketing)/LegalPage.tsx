import Link from "next/link";
import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { legal } from "@/config/legal";
import { SiteFooter } from "./SiteFooter";

/** Hukuki metinlerin ortak düzeni. Onaylanana kadar başında taslak uyarısı durur. */
export function LegalPage({ title, version, children }: { title: string; version: string; children: ReactNode }) {
  return (
    <>
      <main className="mx-auto max-w-2xl px-5 pt-4 pb-16 text-lg leading-relaxed [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:leading-snug [&_h2]:font-semibold [&_li]:mt-2 [&_p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <Link href="/" className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4">{brand.name}</Link>
        <h1 className="mt-6 text-3xl leading-tight font-semibold tracking-[-0.025em] text-balance sm:text-4xl">{title}</h1>
        {legal.isDraft && (
          <p className="bg-[#ffc42e] px-4 py-3 font-semibold">
            [HUKUKÇU KONTROLÜ GEREKLİ] Bu metin taslaktır, yayına alınmadan önce tamamlanacaktır.
          </p>
        )}
        {children}
        <p className="pt-6 text-base text-[#4c5158]">Metin sürümü: {version}</p>
      </main>
      <SiteFooter />
    </>
  );
}

/** Yapılandırmadaki değer, boşsa gözden kaçmayacak bir işaret. */
export function Fill({ value, what }: { value: string | null; what: string }) {
  return value ?? <mark className="bg-[#ffc42e] px-1">[DOLDURULACAK: {what}]</mark>;
}

export function Controller() {
  return (
    <p>
      <Fill value={legal.controllerName} what="ticari unvan" /> ({brand.name})<br />
      Adres: <Fill value={legal.address} what="açık adres" /><br />
      E-posta: <Fill value={legal.email} what="başvuru e-postası" />
    </p>
  );
}

/** Sunucuların yurt dışında olduğu iki metinde de aynı sözlerle söylenir. */
export function TransferAbroad() {
  return (
    <>
      <h2>Bilgiler nerede saklanır?</h2>
      <p>
        <strong>Sunucularımız yurt dışındadır.</strong> Bilgiler, veritabanı hizmeti aldığımız Supabase&apos;in Almanya&apos;daki
        (Frankfurt) sunucularında saklanır. Site şu hizmetin sunucularında çalışır: <Fill value={legal.hosting} what="barındırma şirketi ve ülkesi" />.
        Bu şirketler bilgileri yalnızca bize hizmet vermek için işler.
      </p>
      <p>
        <Fill value={null} what="Kanun'un 9. maddesine göre yurt dışına aktarımın dayanağı, hukukçu yazacak" />
      </p>
    </>
  );
}

export function Rights() {
  return (
    <>
      <h2>Haklarınız</h2>
      <p>6698 sayılı Kanun&apos;un 11. maddesine göre bize başvurarak:</p>
      <ul>
        <li>bilgilerinizin işlenip işlenmediğini, neden işlendiğini ve amacına uygun kullanılıp kullanılmadığını öğrenebilir,</li>
        <li>yurt içinde ve yurt dışında kimlere aktarıldığını öğrenebilir,</li>
        <li>yanlış ya da eksikse düzeltilmesini, silinmesini veya yok edilmesini isteyebilir,</li>
        <li>bu işlemlerin bilgilerin aktarıldığı kişilere bildirilmesini isteyebilir,</li>
        <li>yalnızca otomatik sistemlerle yapılan bir inceleme aleyhinize sonuç doğurduysa itiraz edebilir,</li>
        <li>kanuna aykırı işleme nedeniyle zarara uğradıysanız zararınızın giderilmesini isteyebilirsiniz.</li>
      </ul>
      <p>
        Başvurunuzu <Fill value={legal.email} what="başvuru e-postası" /> adresine gönderin. En geç 30 gün içinde
        yanıtlarız. Yanıtımızı yeterli bulmazsanız Kişisel Verileri Koruma Kurulu&apos;na şikâyette bulunabilirsiniz.
      </p>
    </>
  );
}
