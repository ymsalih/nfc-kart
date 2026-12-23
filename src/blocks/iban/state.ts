export interface PublicIban {
  iban: string;
  holderName: string;
  bankName: string | null;
}

export type RevealIbansResult = { ok: true; accounts: PublicIban[] } | { ok: false; message: string };

/** Ziyaretçi düğmeye basınca çağrılır. IBAN sayfanın kendisinde yer almaz (SPEC, bölüm 7.2). */
export type RevealIbans = () => Promise<RevealIbansResult>;
