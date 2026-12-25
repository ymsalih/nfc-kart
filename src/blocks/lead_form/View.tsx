import type { BlockViewProps } from "../types";
import { LeadForm } from "./LeadForm";
import { headingClass } from "../ui";
import type { LeadFormData } from "./schema";
import { LEAD_FORM_ID } from "./state";

export function LeadFormView({ context }: BlockViewProps<LeadFormData>) {
  if (!context.leadForm) return null;
  const { title, ...form } = context.leadForm;
  return (
    <section
      id={LEAD_FORM_ID}
      aria-label={title}
      data-panel className="relative scroll-mt-20 overflow-hidden rounded-[1.5rem] bg-(--panel) p-5 text-(--ink) sm:p-7"
    >
      <h2 className={headingClass}>{title}</h2>
      <div className="mt-5">
        <LeadForm {...form} />
      </div>
    </section>
  );
}
