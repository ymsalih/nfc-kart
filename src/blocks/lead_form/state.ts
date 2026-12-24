export interface LeadValues {
  name: string;
  phone: string;
  note: string;
}

export type LeadState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message?: string; fields?: Partial<Record<keyof LeadValues, string>>; values: LeadValues };

export type LeadAction = (previous: LeadState, formData: FormData) => Promise<LeadState>;

/** İnsanın görmediği, botların doldurduğu alan. */
export const HONEYPOT_FIELD = "company_website";

/** Karttaki "Numara bırak" düğmesinin indiği yer. */
export const LEAD_FORM_ID = "numara-birak";
