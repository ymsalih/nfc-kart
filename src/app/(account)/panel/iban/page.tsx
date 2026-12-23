import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountList } from "@/features/bank-accounts/AccountList";
import { IbanForm } from "@/features/bank-accounts/IbanForm";
import { activeAccounts, listBankAccounts } from "@/features/bank-accounts/queries";
import { requireOwn } from "@/features/profiles/edit";
import { PageTitle, Section, TextLink } from "../../ui";

export const metadata: Metadata = { title: "IBAN" };

const MAX_ACCOUNTS = 2;

export default async function OwnIbanPage() {
  const profile = await requireOwn();
  if (!profile.sector.allowedBlocks.includes("iban")) redirect("/panel");
  const accounts = activeAccounts(await listBankAccounts(profile));
  const isBlockVisible = profile.blocks.some((block) => block.type === "iban" && block.isVisible);
  const isHidden = profile.row.iban_locked_at !== null;

  return (
    <>
      <div className="space-y-2">
        <PageTitle>IBAN</PageTitle>
        <p className="max-w-xl text-muted-foreground">Ziyaretçi sayfanızda &quot;IBAN&apos;ı göster&quot; düğmesine basınca görünür. Yalnızca gösterilir, ödemeyi biz almayız ve takip etmeyiz.</p>
      </div>

      {isHidden && <p className="max-w-xl font-medium">IBAN bölümünüzü güvenlik için gizledik, ziyaretçiler görmüyor. Açılması için bize ulaşın.</p>}
      {!isHidden && !isBlockVisible && (
        <p className="max-w-xl">
          IBAN bölümü sayfanızda kapalı. <TextLink href="/panel/sayfam">Sayfam bölümünden açın</TextLink>
        </p>
      )}

      <Section title="Sayfanızdaki IBAN">
        {accounts.length ? <AccountList accounts={accounts} /> : <p className="text-muted-foreground">Henüz IBAN eklemediniz.</p>}
      </Section>

      {!isHidden && (
        <Section title="Yeni IBAN ekle">
          <IbanForm replaceable={accounts.length === 1 ? accounts[0]!.id : null} isFull={accounts.length >= MAX_ACCOUNTS} />
        </Section>
      )}
    </>
  );
}
