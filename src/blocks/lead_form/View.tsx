import type { BlockViewProps } from "../types";
import { LeadForm } from "./LeadForm";
import { headingClass } from "../ui";
import type { LeadFormData } from "./schema";

export const LEAD_FORM_ID = "numara-birak";

export function LeadFormView({ context }: BlockViewProps<LeadFormData>) {
  if (!context.leadForm) return null;
  const { title, ...form } = context.leadForm;
  return (
    <section
      id={LEAD_FORM_ID}
      aria-label={title}
      className="relative scroll-mt-6 overflow-hidden rounded-[1.25rem] bg-(--surface) p-5 text-(--ink) sm:p-7"
    >
      <h2 className={headingClass}>{title}</h2>
      <div className="mt-5">
        <LeadForm {...form} />
      </div>
    </section>
  );
}
