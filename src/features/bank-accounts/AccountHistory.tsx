import { ActionButton } from "@/components/form";
import { Badge } from "@/components/ui/badge";
import { formatIban } from "@/lib/iban";
import { setIbanHidden } from "./actions";
import type { BankAccount } from "./queries";

const formatDate = (value: string) => new Date(value).toLocaleString("tr-TR", {
  day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul",
});

/** Yönetici bütün kayıtları görür ve gizler, IBAN giremez (SPEC, bölüm 7.2). */
export function AccountHistory({ profileId, accounts, isHidden }: { profileId: string; accounts: BankAccount[]; isHidden: boolean }) {
  return (
    <>
      {accounts.length === 0 && <p className="text-muted-foreground">Henüz IBAN eklenmedi. Yalnızca kart sahibi, kendi panelinden ekleyebilir.</p>}
      {accounts.length > 0 && (
        <ul className="divide-y border-y">
          {accounts.map((account) => (
            <li key={account.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="min-w-0 font-medium break-words">{account.holder_name}</p>
                <Badge variant={account.is_active && !isHidden ? "default" : "outline"}>
                  {account.is_active ? (isHidden ? "Gizli" : "Sayfada") : "Eski"}
                </Badge>
              </div>
              <p className="tabular-nums">{formatIban(account.iban)}{account.bank_name && `, ${account.bank_name}`}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(account.created_at)} eklendi
                {account.deactivated_at && `, ${formatDate(account.deactivated_at)} kaldırıldı`}
              </p>
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-2">
        <ActionButton variant="outline" action={setIbanHidden.bind(null, profileId, !isHidden)}>
          {isHidden ? "IBAN'ı yeniden göster" : "IBAN'ı gizle"}
        </ActionButton>
        <p className="text-sm text-muted-foreground">
          {isHidden
            ? "IBAN sayfada görünmüyor, kart sahibi yenisini de ekleyemiyor."
            : "Şüpheli bir değişiklikte gizleyin: IBAN sayfadan hemen kalkar, yenisi de eklenemez."}
        </p>
      </div>
    </>
  );
}
