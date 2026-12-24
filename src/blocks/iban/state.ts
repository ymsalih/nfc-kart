export interface PublicIban {
  iban: string;
  holderName: string;
  bankName: string | null;
}

export type RevealIbansResult = { ok: true; accounts: PublicIban[] } | { ok: false; message: string };

/** Ziyaretçi düğmeye basınca, kuyumcu gibi IBAN'ı öne çıkaran sektörde sayfa açılınca çağrılır. IBAN sayfanın kendisinde yer almaz (SPEC, bölüm 7.2). */
export type RevealIbans = () => Promise<RevealIbansResult>;
