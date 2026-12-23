import type { ReactNode } from "react";

/** Blokların ortak iskeleti. Renk ve font yalnızca sektörün CSS değişkenlerinden gelir. */
export function BlockSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="scroll-mt-6">
      <h2 className="font-display text-2xl leading-tight text-balance text-(--ink)">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export const buttonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-(--radius) px-5 py-3 text-base font-semibold";
export const primaryButtonClass = `${buttonClass} bg-(--accent) text-(--accent-ink)`;
export const secondaryButtonClass = `${buttonClass} border border-current text-(--ink)`;

/** Yeni sekmede açılan dış link. Karşı site bizim sayfamıza erişemez. */
export const externalLinkProps = { target: "_blank", rel: "noopener noreferrer" } as const;
