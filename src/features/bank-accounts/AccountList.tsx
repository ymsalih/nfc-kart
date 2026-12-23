"use client";

import { useState } from "react";
import { ActionButton } from "@/components/form";
import { Button } from "@/components/ui/button";
import { formatIban } from "@/lib/iban";
import { removeBankAccount } from "./actions";
import type { BankAccount } from "./queries";

/** Sayfada görünen hesaplar. */
export function AccountList({ accounts }: { accounts: BankAccount[] }) {
  return (
    <ul className="max-w-xl divide-y border-y">
      {accounts.map((account) => <AccountItem key={account.id} account={account} />)}
    </ul>
  );
}

function AccountItem({ account: { id, iban, holder_name: holderName, bank_name: bankName } }: { account: BankAccount }) {
  const [isRemoving, setIsRemoving] = useState(false);
  return (
    <li className="space-y-3 py-4">
      <div>
        <p className="font-medium break-words">{holderName}</p>
        <p className="tabular-nums sm:text-lg">{formatIban(iban)}</p>
        {bankName && <p className="text-muted-foreground">{bankName}</p>}
      </div>
      {isRemoving ? (
        <div role="group" aria-label="Kaldırma onayı" className="flex flex-wrap items-center gap-2">
          <p className="w-full">Bu IBAN sayfanızdan kaldırılsın mı? Yeniden eklemek için şifreniz gerekir.</p>
          <ActionButton variant="destructive" action={removeBankAccount.bind(null, id)}>Evet, kaldır</ActionButton>
          <Button type="button" variant="outline" autoFocus onClick={() => setIsRemoving(false)}>Vazgeç</Button>
        </div>
      ) : (
        <Button type="button" variant="outline" aria-label={`${holderName}: IBAN'ı kaldır`} onClick={() => setIsRemoving(true)}>Kaldır</Button>
      )}
    </li>
  );
}
