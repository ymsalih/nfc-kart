import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getSiteUrl } from "@/config/site-url";
import { CopyButton } from "@/components/copy-button";
import { ActionButton, ActionForm, TextAreaField, TextField } from "@/components/form";
import { Badge } from "@/components/ui/badge";
import { WrittenButton } from "@/features/cards/CardTable";
import { assignCard, detachCard, saveCardNote, setCardEnabled } from "@/features/cards/actions";
import { CARD_STATUS_LABELS, getCard, isCardStatus } from "@/features/cards/queries";
import { listProfileOptions } from "@/features/profiles/admin-queries";
import { cardLinks } from "@/lib/card-code";
import { getSector } from "@/sectors/registry";
import { PageTitle, Section, TextLink } from "../../../ui";
import { SiteAddressWarning } from "../../ui";

export const metadata: Metadata = { title: "Kart" };

export default async function CardPage({ params }: PageProps<"/yonetim/kartlar/[kod]">) {
  const { kod } = await params;
  const [card, profiles] = await Promise.all([getCard(kod), listProfileOptions()]);
  if (!card) notFound();
  const { nfc, qr } = cardLinks(getSiteUrl(), card.code);
  const isEnabled = card.status !== "disabled";
  const hasDesign = card.profiles && getSector(card.profiles.sector)?.print;

  return (
    <>
      <PageTitle action={isCardStatus(card.status) && <Badge variant={isEnabled ? "outline" : "destructive"}>{CARD_STATUS_LABELS[card.status]}</Badge>}>
        <span className="font-mono">{card.code}</span>
      </PageTitle>
      <SiteAddressWarning />

      <Section title="Açtığı profil">
        {card.profiles ? (
          <div className="space-y-2">
            <TextLink href={`/yonetim/profiller/${card.profiles.id}`}>{card.profiles.full_name}</TextLink>
            {!card.profiles.is_published && <p className="text-sm">Profil yayında değil. Kartı okutan &quot;Bu kart şu an kullanılamıyor&quot; sayfasını görür.</p>}
          </div>
        ) : (
          <p className="text-muted-foreground">Bu kart bir profile bağlı değil. Üstünde ad yazmayan IBAN kartının baskısını Kartlar ekranından, kişi bağlamadan alabilirsiniz.</p>
        )}
        <ActionForm
          key={card.profile_id}
          action={assignCard.bind(null, card.id, card.profile_id)}
          submitLabel={card.profile_id ? "Kartı aktar" : "Bağla"}
          submitVariant={card.profile_id ? "outline" : "default"}
          className="max-w-sm space-y-4"
        >
          <TextField
            name="slug" label={card.profile_id ? "Aktarılacak profilin adresi" : "Profilin adresi"} list="profiller"
            autoCapitalize="none" autoComplete="off" spellCheck={false}
            hint={card.profile_id ? "Kart bundan sonra yeni profili açar. Eski istatistikler eski profilde kalır." : "Adı yazıp listeden seçin."}
          />
          <datalist id="profiller">
            {profiles.map((profile) => <option key={profile.slug} value={profile.slug}>{profile.full_name}</option>)}
          </datalist>
        </ActionForm>
        <div className="flex flex-wrap gap-3">
          <ActionButton variant="outline" action={setCardEnabled.bind(null, card.id, card.profile_id, !isEnabled)}>
            {isEnabled ? "Kartı kapat" : "Kartı yeniden aç"}
          </ActionButton>
          {card.profile_id && <ActionButton variant="outline" action={detachCard.bind(null, card.id)}>Profilden ayır</ActionButton>}
        </div>
      </Section>

      {hasDesign && (
        <Section title="Kartın baskısı" description="Matbaaya iki dosyayı da verin. Kenarlarda 3 mm kesim payı vardır, basılan kart 85,6 × 54 mm olur.">
          <ul className="grid max-w-2xl gap-6 sm:grid-cols-2">
            {[["Ön yüz", "on-yuz.png"], ["Arka yüz", "arka-yuz.png"]].map(([label, file]) => {
              const url = `/yonetim/kartlar/${card.code}/baski/${file}`;
              return (
                <li key={file} className="space-y-1">
                  <Image unoptimized src={url} alt={`${label} önizlemesi`} width={916} height={600} className="h-auto w-full rounded-lg bg-muted" />
                  <a href={url} download={`${card.code}-${file}`} className="inline-block py-2 font-medium underline underline-offset-4">{label} dosyasını indir</a>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <Section title="Çipe ve QR'a yazılan adresler" description="Bu adresler kartın ömrü boyunca değişmez.">
        <dl className="space-y-3">
          {[["NFC", nfc], ["QR", qr]].map(([label, link]) => (
            <div key={label} className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <dt className="w-10 font-medium">{label}</dt>
              <dd className="min-w-0 font-mono text-sm break-all">{link}</dd>
              <CopyButton text={link!} label={`${label} linkini kopyala`} />
            </div>
          ))}
        </dl>
        <WrittenButton cardId={card.id} isWritten={card.written_at !== null} />
      </Section>

      <Section title="Not" description="Yalnızca siz görürsünüz.">
        <ActionForm action={saveCardNote.bind(null, card.id)} submitLabel="Notu kaydet" className="max-w-md space-y-4">
          <TextAreaField name="note" label="Not" rows={3} maxLength={500} defaultValue={card.note ?? ""} />
        </ActionForm>
      </Section>
    </>
  );
}
