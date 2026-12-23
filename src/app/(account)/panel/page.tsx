import { Badge } from "@/components/ui/badge";
import { getScanSummary } from "@/features/analytics/queries";
import { countNewLeads } from "@/features/leads/queries";
import { type EditableProfile, loadOwn, missingBlockLabels } from "@/features/profiles/edit";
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
  const { row, sector } = profile;
  const [scans, newLeads] = await Promise.all([
    getScanSummary(profile),
    sector.allowedBlocks.includes("lead_form") ? countNewLeads(profile) : null,
  ]);
  const total = scans.month.nfc + scans.month.qr;

  return (
    <>
      <div className="space-y-2">
        <PageTitle action={<Badge variant={row.is_published ? "default" : "outline"}>{row.is_published ? "Yayında" : "Yayında değil"}</Badge>}>
          {row.full_name}
        </PageTitle>
        {row.is_published
          ? <a href={`/${row.slug}`} target="_blank" className="inline-block py-2 font-medium underline underline-offset-4">Sayfamı gör</a>
          : <DraftNote profile={profile} />}
      </div>

      {newLeads !== null && (
        <Section title="Numara bırakanlar">
          {newLeads > 0
            ? <TextLink href="/panel/numaralar">{newLeads} yeni numara var</TextLink>
            : <p className="text-muted-foreground">Yeni numara yok.</p>}
        </Section>
      )}

      <Section title="Kartınız kaç kez okutuldu" description={total ? undefined : "Bu ay henüz okutulmadı."}>
        <table className="w-full max-w-md tabular-nums">
          <thead>
            <tr className="border-b text-left text-sm text-muted-foreground">
              <td />
              <th scope="col" className="py-2 font-medium">Bu hafta</th>
              <th scope="col" className="py-2 font-medium">Bu ay</th>
            </tr>
          </thead>
          <tbody className="divide-y border-b">
            <tr>
              <th scope="row" className="py-3 pr-4 text-left font-medium">Toplam</th>
              <td className="py-3 text-3xl font-semibold">{scans.week.nfc + scans.week.qr}</td>
              <td className="py-3 text-3xl font-semibold">{total}</td>
            </tr>
            <tr>
              <th scope="row" className="py-3 pr-4 text-left font-normal">Telefon yaklaştırma (NFC)</th>
              <td className="py-3">{scans.week.nfc}</td>
              <td className="py-3">{scans.month.nfc}</td>
            </tr>
            <tr>
              <th scope="row" className="py-3 pr-4 text-left font-normal">QR kod</th>
              <td className="py-3">{scans.week.qr}</td>
              <td className="py-3">{scans.month.qr}</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </>
  );
}

function DraftNote({ profile }: { profile: EditableProfile }) {
  const missing = missingBlockLabels(profile, profile.blocks);
  if (!missing.length) return <p>Sayfanızda eksik yok. Yayına biz alıyoruz, sonra kartınız sayfanızı açacak.</p>;
  return (
    <p>
      Yayına alınabilmesi için önce şunu doldurun: <strong>{missing.join(", ")}</strong>.{" "}
      <TextLink href="/panel/sayfam">Sayfam bölümünden doldurun</TextLink>
    </p>
  );
}
