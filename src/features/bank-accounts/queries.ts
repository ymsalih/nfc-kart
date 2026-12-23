import "server-only";
import type { EditableProfile } from "@/features/profiles/edit";

/** En yenisi başta. Eski IBAN saklanmaz. Kart sahibi RLS altında yalnızca kendisininkini okur. */
export async function listBankAccounts({ client, row }: EditableProfile) {
  const { data, error } = await client
    .from("bank_accounts")
    .select("id, iban, holder_name, bank_name, created_at")
    .eq("profile_id", row.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`IBAN kayıtları okunamadı: ${error.code}`);
  return data;
}
export type BankAccount = Awaited<ReturnType<typeof listBankAccounts>>[number];
