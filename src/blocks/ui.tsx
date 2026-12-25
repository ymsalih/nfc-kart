import { ChevronRight } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

/** Blokların ortak iskeleti. Renk yalnızca CSS değişkenlerinden gelir. */
export function BlockSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="scroll-mt-20">
      <h2 className={headingClass}>{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Renkli zeminde beyaz pano. Kendi zemini olan blok `data-panel` taşır, ikinci kez sarılmaz. */
export const panelClass =
  "rounded-[1.5rem] bg-(--panel) p-5 sm:p-6 has-data-panel:rounded-none has-data-panel:bg-transparent has-data-panel:p-0";

export const headingClass = "text-xl leading-snug font-semibold tracking-[-0.01em] text-balance text-(--ink)";

/** Meslek bilgileri gibi etiketli kısa bilgiler. */
export const FactList = ({ children }: { children: ReactNode }) => <dl>{children}</dl>;

export function FactRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-2 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-(--muted)">{label}</dt>
      <dd className="wrap-anywhere text-(--ink)">{children}</dd>
    </div>
  );
}

/** Tek satırlık bilgi: küçük etiket, altında kendisi. `href` varsa bütün satır linktir, `action` dokununca ne olacağını söyler. */
export function InfoRow({ icon: Icon, label, href, action, children }: { icon: ComponentType<{ className?: string; strokeWidth?: number }>; label: string; href?: string; action?: string; children: ReactNode }) {
  const content = (
    <>
      <span className="grid size-10 shrink-0 place-content-center rounded-full bg-(--tone)/10 text-(--tone)"><Icon aria-hidden="true" className="size-5" strokeWidth={1.75} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-snug text-(--muted)">{label}</span>
        <span className="mt-0.5 block leading-snug text-pretty whitespace-pre-line text-(--ink) wrap-break-word">{children}</span>
        {/* Telefonda altta durur, uzun adresi daraltmaz. */}
        {action && <span className="mt-1 block text-sm font-semibold text-(--ink) underline underline-offset-4 sm:hidden">{action}</span>}
      </span>
    </>
  );
  if (!href) return <section aria-label={label} className="flex gap-4 py-4">{content}</section>;
  return (
    // Telefon ve e-posta kendi uygulamasını açar, boş sekme bırakmaz.
    <a href={href} {...(href.startsWith("http") ? externalLinkProps : {})} className="flex items-start gap-4 py-4">
      {content}
      {action && <span className="shrink-0 self-center text-sm font-semibold text-(--ink) max-sm:hidden">{action}</span>}
      <ChevronRight aria-hidden className="size-5 shrink-0 self-center text-(--muted)" strokeWidth={1.75} />
    </a>
  );
}

export const buttonClass =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-(--radius) px-5 py-3 text-base leading-tight font-semibold";
export const primaryButtonClass = `${buttonClass} bg-(--accent) text-(--accent-ink)`;
export const secondaryButtonClass = `${buttonClass} border border-(--field-line) text-(--ink)`;

/** Yeni sekmede açılan dış link. Karşı site bizim sayfamıza erişemez. */
export const externalLinkProps = { target: "_blank", rel: "noopener noreferrer" } as const;
