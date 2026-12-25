import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { ActionButton, ActionForm, TextField } from "@/components/form";
import { Badge } from "@/components/ui/badge";
import { AccountReview } from "@/features/bank-accounts/AccountReview";
import { listBankAccounts } from "@/features/bank-accounts/queries";
import { assignCardByCode } from "@/features/cards/actions";
import { listProfileCards } from "@/features/cards/queries";
import { CvForm } from "@/features/cv/CvForm";
import { OrganizationField } from "@/features/organizations/OrganizationField";
import { listOrganizations } from "@/features/organizations/queries";
import { PhotoForm } from "@/features/photo/PhotoForm";
import { savePlacement, setPublished } from "@/features/profiles/actions";
import { getOwner } from "@/features/profiles/admin-queries";
import { BlockList } from "@/features/profiles/BlockList";
import { hasOwnContent } from "@/features/profiles/completeness";
import { DetailsForm } from "@/features/profiles/DetailsForm";
import { loadForEdit } from "@/features/profiles/edit";
import { InviteForm } from "@/features/profiles/InviteForm";
import { PalettePicker } from "@/features/profiles/PalettePicker";
import { Preview } from "@/features/profiles/Preview";
import { deleteProfile } from "@/features/profiles/remove";
import { SetupSteps } from "@/features/profiles/SetupSteps";
import { swatchOf } from "@/sectors/print/design";
import { getPalette } from "@/sectors/resolve";
import { PageTitle, Section } from "../../../ui";

export const metadata: Metadata = { title: "Profil" };

const LOGIN_NOTES = {
  none: "Henüz davet edilmedi. Sayfası ve kartı davetsiz de çalışır.",
  pending: "Şifre belirlenmedi. Link süresi dolduysa yenisini oluşturun.",
  ready: "Şifresini belirledi. Şifresini unutursa buradan yenileme linki oluşturun.",
};

export default async function ProfilePage({ params }: PageProps<"/yonetim/profiller/[id]">) {
  const profile = await loadForEdit((await params).id);
  if (!profile) notFound();
  const { row, sector, organization, blocks, photoHref } = profile;
  const [owner, organizations, cards, bankAccounts] = await Promise.all([
    getOwner(row.owner_id), listOrganizations(), listProfileCards(row.id), listBankAccounts(profile),
  ]);

  const activeCards = cards.filter((card) => card.status === "active");

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_375px]">
      <div className="space-y-10">
        <div className="space-y-4">
          <PageTitle action={<Badge variant={row.is_published ? "default" : "outline"}>{row.is_published ? "Yayında" : "Taslak"}</Badge>}>
            {row.full_name}
          </PageTitle>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <ActionButton
              variant={row.is_published ? "outline" : "default"}
              action={setPublished.bind(null, row.id, !row.is_published)}
            >
              {row.is_published ? "Yayından kaldır" : "Yayına al"}
            </ActionButton>
            <a
              href={row.is_published ? `/${row.slug}` : `/onizleme/${row.id}`} target="_blank"
              className="py-2 font-medium underline underline-offset-4"
            >
              {row.is_published ? "Sayfayı aç" : "Önizlemeyi aç"}
            </a>
          </div>
        </div>

        <SetupSteps
          steps={[
            ...(sector.onlyIban ? [] : [{ title: "Bölümleri doldurun", text: "Hizmet, adres, hakkında gibi en az bir bölüm yazın.", href: "#bolumler", isDone: hasOwnContent(blocks) }]),
            { title: "Sayfayı yayına alın", text: "Yukarıdaki Yayına al düğmesine basın.", isDone: row.is_published },
            { title: "Kart bağlayın", text: "Kartlar ekranında kart üretin, kodunu buraya yazın.", href: "#kartlar", isDone: activeCards.length > 0 },
            {
              title: "Kartı bastırın ve çipe yazın", text: "Kartın ekranından baskı dosyalarını ve NFC linkini alın, sonra Yazıldı işaretleyin.",
              href: activeCards[0] && `/yonetim/kartlar/${activeCards[0].code}`, isDone: activeCards.some((card) => card.written_at !== null),
            },
            ...(sector.onlyIban
              ? [
                { title: "Kart sahibine linki gönderin", text: "Şifresini belirler, karşısına IBAN ekranı çıkar.", href: "#davet", isDone: owner.login !== "none" },
                { title: "Kart sahibi IBAN'ını yazsın", text: "IBAN'ı yalnızca kendisi ekleyebilir. Eklemeden kartı teslim etmeyin.", isDone: bankAccounts.length > 0 },
              ]
              : [{ title: "Kart sahibini davet edin", text: "Sayfasını kendisi değiştirebilsin.", href: "#davet", isDone: owner.login !== "none", isOptional: true }]),
          ]}
        />

        <Section title="Bilgiler"><DetailsForm row={row} organization={organization} sector={sector} /></Section>

        {sector.hasPhoto && (
          <Section title="Fotoğraf" description="Kart sahibi kendi panelinden de yükleyebilir.">
            <PhotoForm profileId={row.id} photoHref={photoHref} />
          </Section>
        )}

        <Section id="bolumler" title="Bölümler" description="Hiçbiri zorunlu değil. Boş bölümler sayfada görünmez.">
          <BlockList profileId={row.id} blocks={blocks} />
        </Section>

        <Section title="Renk">
          <PalettePicker
            profileId={row.id} value={getPalette(sector, row.palette).id}
            options={sector.palettes.map((palette) => swatchOf(sector, palette))}
          />
        </Section>

        {sector.allowedBlocks.includes("cv") && (
          <Section title="CV" description="Kart sahibi kendi panelinden de yükleyebilir.">
            <CvForm profileId={row.id} uploadedAt={row.cv_files?.uploaded_at ?? null} />
          </Section>
        )}

        {sector.allowedBlocks.includes("iban") && (
          <Section title="IBAN">
            <AccountReview profileId={row.id} accounts={bankAccounts} isHidden={row.iban_locked_at !== null} />
          </Section>
        )}

        <Section id="kartlar" title="Kartlar">
          {cards.length > 0 && (
            <ul className="flex flex-wrap gap-x-6">
              {cards.map((card) => (
                <li key={card.id}>
                  <Link href={`/yonetim/kartlar/${card.code}`} className="inline-block py-2 font-mono underline underline-offset-4">{card.code}</Link>
                  {card.status === "disabled" && " (kapalı)"}
                </li>
              ))}
            </ul>
          )}
          <ActionForm action={assignCardByCode.bind(null, row.id)} submitLabel="Kart bağla" resetOnSuccess className="max-w-sm space-y-4">
            <TextField name="code" label="Kart kodu" className="font-mono uppercase" autoComplete="off" spellCheck={false} maxLength={8} />
          </ActionForm>
        </Section>

        <Section id="davet" title="Kart sahibinin girişi" description={LOGIN_NOTES[owner.login]}>
          <InviteForm profileId={row.id} email={owner.email ?? row.email ?? ""} whatsapp={row.whatsapp ?? row.phone} brandName={brand.name} />
        </Section>

        <Section title="Adres ve organizasyon">
          <ActionForm action={savePlacement.bind(null, row.id)} submitLabel="Kaydet" className="max-w-md space-y-4">
            <TextField
              key={row.slug} name="slug" label="Sayfa adresi" defaultValue={row.slug} maxLength={60} autoCapitalize="none" spellCheck={false}
              hint="Değişirse eski adres yenisine yönlenir. Kartlar etkilenmez."
            />
            <OrganizationField organizations={organizations} value={row.organization_id} />
          </ActionForm>
        </Section>

        <Section
          title="Kalıcı silme"
          description="Sayfası, giriş hesabı, IBAN'ı, CV'si, fotoğrafı, bırakılan numaralar ve okutma sayıları silinir, geri getirilemez. Kartları boşa çıkar ve kapanır."
        >
          <ActionForm action={deleteProfile.bind(null, row.id)} submitLabel="Kalıcı olarak sil" submitVariant="destructive" className="max-w-md space-y-4">
            <TextField
              name="confirm_slug" label="Onay" autoComplete="off" autoCapitalize="none" spellCheck={false}
              hint={`Silmek için sayfa adresini yazın: ${row.slug}`}
            />
          </ActionForm>
        </Section>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-6"><Preview profileId={row.id} version={JSON.stringify([row, blocks, bankAccounts, photoHref])} /></div>
      </aside>
    </div>
  );
}
