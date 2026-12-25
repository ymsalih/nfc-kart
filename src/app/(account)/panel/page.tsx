import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { getScanSummary } from "@/features/analytics/queries";
import { getSiteUrl } from "@/config/site-url";
import { listBankAccounts } from "@/features/bank-accounts/queries";
import { countNewLeads } from "@/features/leads/queries";
import { emptyBlockLabels } from "@/features/profiles/completeness";
import { loadOwn } from "@/features/profiles/edit";
import { PageTitle, Section, TextLink } from "../ui";

export default async function SummaryPage() {
  const profile = await loadOwn();
  if (!profile) {
    return (
      <>
        <PageTitle>Hoş geldiniz</PageTitle>
        <p>Hesabınıza bağlı bir sayfa yok. Kartı aldığınız kişiye yazın, sayfanızı bu hesaba bağlasın.</p>
      </>
    );
  }
  const { row, sector, blocks } = profile;
  if (sector.onlyIban) redirect("/panel/iban");
  const hasIbanSection = blocks.some((block) => block.type === "iban" && block.isVisible);
  const [scans, newLeads, ibans] = await Promise.all([
    getScanSummary(profile),
    sector.allowedBlocks.includes("lead_form") ? countNewLeads(profile) : null,
    hasIbanSection ? listBankAccounts(profile) : null,
  ]);
  const empty = emptyBlockLabels(blocks);
  const missing = [
    !row.phone && { href: "/panel/bilgilerim", title: "Telefon numaranızı yazın", text: "Numara olmadan Ara düğmesi görünmez." },
    empty.length > 0 && { href: "/panel/sayfam", title: "Boş bölümleri doldurun", text: `${empty.join(", ")}. Boş bölüm ziyaretçiye görünmez.` },
    ibans?.length === 0 && { href: "/panel/iban", title: "IBAN'ınızı ekleyin", text: "IBAN bölümü açık ama içinde hesap yok." },
  ].filter((item) => item !== false);

  return (
    <>
      <div className="space-y-2">
        <PageTitle action={<Badge variant={row.is_published ? "default" : "outline"}>{row.is_published ? "Yayında" : "Yayında değil"}</Badge>}>
          {row.full_name}
        </PageTitle>
        {row.is_published
          ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href={`/${row.slug}`} target="_blank" className="inline-block py-2 font-medium underline underline-offset-4">Sayfamı gör</a>
              <CopyButton text={`${getSiteUrl()}/${row.slug}`} label="Sayfa linkini kopyala" />
            </div>
          )
          : <p>Sayfanızı biz yayına alıyoruz, sonra kartınız sayfanızı açacak.</p>}
      </div>

      {missing.length > 0 && (
        <Section title="Sayfanızı tamamlayın" description="Hiçbiri zorunlu değil.">
          <ul className="max-w-xl divide-y rounded-xl border">
            {missing.map(({ href, title, text }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 px-4 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{title}</span>
                    <span className="block text-sm text-muted-foreground">{text}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {newLeads !== null && (
        <Section title="Numara bırakanlar">
          {newLeads > 0
            ? <TextLink href="/panel/numaralar">{newLeads} yeni numara var</TextLink>
            : <p className="text-muted-foreground">Yeni numara yok.</p>}
        </Section>
      )}

      <Section title="Kartınız kaç kez okutuldu" description={scans.month.nfc + scans.month.qr ? undefined : "Bu ay henüz okutulmadı."}>
        <dl className="grid max-w-xl grid-cols-2 gap-3">
          {([["Bu hafta", scans.week], ["Bu ay", scans.month]] as const).map(([label, { nfc, qr }]) => (
            <div key={label} className="rounded-xl bg-muted p-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-4xl leading-tight font-semibold tracking-tight">{nfc + qr}</dd>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{nfc} yaklaştırma<br />{qr} QR kod</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
