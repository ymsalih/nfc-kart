import "server-only";
import type { EditableProfile } from "@/features/profiles/edit";

/** Yayındaki ve eski kayıtlar, en yenisi başta. Kart sahibi RLS altında yalnızca kendisininkini okur. */
export async function listBankAccounts({ client, row }: EditableProfile) {
  const { data, error } = await client
    .from("bank_accounts")
    .select("id, iban, holder_name, bank_name, is_active, created_at, deactivated_at")
    .eq("profile_id", row.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`IBAN kayıtları okunamadı: ${error.code}`);
  return data;
}
export type BankAccount = Awaited<ReturnType<typeof listBankAccounts>>[number];

export const activeAccounts = (accounts: BankAccount[]) => accounts.filter((account) => account.is_active);
