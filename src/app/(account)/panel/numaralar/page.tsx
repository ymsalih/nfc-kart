import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LeadList } from "@/features/leads/LeadList";
import { listLeads } from "@/features/leads/queries";
import { type EditableProfile, requireOwn } from "@/features/profiles/edit";
import { PageTitle, Section, TextLink } from "../../ui";

export const metadata: Metadata = { title: "Numara bırakanlar" };

export default async function LeadsPage({ searchParams }: PageProps<"/panel/numaralar">) {
  const profile = await requireOwn();
  if (!profile.sector.allowedBlocks.includes("lead_form")) redirect("/panel");
  const page = Math.min(Math.max(Math.trunc(Number((await searchParams).sayfa)) || 1, 1), 10_000);
  const { leads, hasMore } = await listLeads(profile, page);
  const waiting = leads.filter((lead) => lead.status === "new");
  const contacted = leads.filter((lead) => lead.status === "contacted");
  const ownerName = profile.row.full_name;

  return (
    <div className="max-w-2xl space-y-8">
      <PageTitle>Numara bırakanlar</PageTitle>
      {leads.length === 0 && <Empty profile={profile} page={page} />}
      {waiting.length > 0 && <Section title="Aranacaklar"><LeadList leads={waiting} ownerName={ownerName} /></Section>}
      {contacted.length > 0 && <Section title="Arananlar"><LeadList leads={contacted} ownerName={ownerName} /></Section>}
      {(page > 1 || hasMore) && (
        <nav aria-label="Sayfalar" className="flex justify-between">
          {page > 1 ? <TextLink href={`/panel/numaralar?sayfa=${page - 1}`}>Önceki sayfa</TextLink> : <span />}
          {hasMore && <TextLink href={`/panel/numaralar?sayfa=${page + 1}`}>Sonraki sayfa</TextLink>}
        </nav>
      )}
    </div>
  );
}

function Empty({ profile, page }: { profile: EditableProfile; page: number }) {
  if (page > 1) return <p className="text-muted-foreground">Bu sayfada numara yok.</p>;
  if (!profile.blocks.some((block) => block.type === "lead_form" && block.isVisible)) {
    return (
      <p>
        Henüz numara bırakan yok. Sayfanızda numara bırakma bölümü kapalı.{" "}
        <TextLink href="/panel/sayfam">Sayfam bölümünden açın</TextLink>
      </p>
    );
  }
  return <p className="text-muted-foreground">Henüz numara bırakan yok. Sayfanızdaki formu dolduranlar burada görünür.</p>;
}
