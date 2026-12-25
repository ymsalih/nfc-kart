import type { Metadata } from "next";
import { getSiteUrl } from "@/config/site-url";
import { ActionForm, TextField } from "@/components/form";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { CardTable } from "@/features/cards/CardTable";
import { generateCards } from "@/features/cards/actions";
import { CARD_LIST_LIMIT, CARD_STATUS_LABELS, isCardStatus, listCards } from "@/features/cards/queries";
import { cardLinks } from "@/lib/card-code";
import { namelessDesigns } from "@/sectors/registry";
import { PageTitle, Section } from "../../ui";
import { queryText, SearchForm, SiteAddressWarning } from "../ui";

export const metadata: Metadata = { title: "Kartlar" };

export default async function CardsPage({ searchParams }: PageProps<"/yonetim/kartlar">) {
  const params = await searchParams;
  const search = queryText(params.ara);
  const status = isCardStatus(params.durum) ? params.durum : null;
  const cards = await listCards({ search, status });
  const siteUrl = getSiteUrl();

  return (
    <>
      <PageTitle>Kartlar</PageTitle>
      <SiteAddressWarning />
      <SearchForm label="Kod, parti ya da kişi ara" value={search}>
        <NativeSelect name="durum" aria-label="Durum" defaultValue={status ?? ""}>
          <NativeSelectOption value="">Bütün kartlar</NativeSelectOption>
          {Object.entries(CARD_STATUS_LABELS).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
          ))}
        </NativeSelect>
      </SearchForm>
      {cards.length ? (
        <CardTable
          key={`${search}|${status}`}
          designs={namelessDesigns()}
          cards={cards.map((card) => ({
            id: card.id,
            code: card.code,
            status: card.status,
            statusLabel: isCardStatus(card.status) ? CARD_STATUS_LABELS[card.status] : card.status,
            batch: card.batch,
            isWritten: card.written_at !== null,
            nfcLink: cardLinks(siteUrl, card.code).nfc,
            person: card.profiles?.full_name ?? null,
          }))}
        />
      ) : (
        <p className="text-muted-foreground">{search || status ? "Aramaya uyan kart yok." : "Henüz kart yok. Aşağıdan üretin."}</p>
      )}
      {cards.length === CARD_LIST_LIMIT && (
        <p className="text-sm text-muted-foreground">En yeni {CARD_LIST_LIMIT} kart gösteriliyor. Eskiler için arama yapın.</p>
      )}
      <Section title="Yeni kart üret" description="Kartlar boş üretilir, sonra bir profile bağlanır. Üstünde ad yazmayan IBAN kartlarını kişi eklemeden bastırabilirsiniz: kartları seçin, tasarımı seçip dosyayı indirin.">
        <ActionForm action={generateCards} submitLabel="Üret" resetOnSuccess className="max-w-sm space-y-4">
          <TextField name="count" label="Adet" type="number" inputMode="numeric" min={1} max={500} />
          <TextField name="batch" label="Parti adı" maxLength={80} hint="Kartları sonradan bulmak için. Örnek: Ocak baskısı" />
        </ActionForm>
      </Section>
    </>
  );
}
