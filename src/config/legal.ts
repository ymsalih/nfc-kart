/**
 * KVKK ve gizlilik metinlerindeki kimlik bilgileri. null olan yer sayfada [DOLDURULACAK] görünür.
 * Metinleri hukukçu onaylayınca `isDraft` false yapılır, taslak uyarısı kalkar.
 */
export const legal: {
  isDraft: boolean;
  controllerName: string | null;
  address: string | null;
  email: string | null;
  hosting: string | null;
  mailProvider: string | null;
  leadRetention: string | null;
  scanRetention: string | null;
  accountRetention: string | null;
} = {
  isDraft: true,
  // TODO: Yayından önce doldurulacak (docs/YAYIN.md).
  controllerName: null,
  address: null,
  email: null,
  hosting: null,
  mailProvider: null,
  leadRetention: null,
  scanRetention: null,
  accountRetention: null,
};
