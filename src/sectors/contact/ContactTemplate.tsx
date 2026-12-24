import { Mail, MessageCircle, Phone } from "lucide-react";
import type { CSSProperties } from "react";
import { BlockSection, InfoRow } from "@/blocks/ui";
import { formatPhone } from "@/lib/phone";
import { ACTION_ICONS } from "../ActionLinks";
import { StickyActions } from "../StickyActions";
import type { ColorOf, ProfileAction, TemplateProps } from "../types";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** Telefon rehberindeki gibi yan yana yuvarlak düğmeler. Asıl eylem dolu renktedir. */
function QuickActions({ actions }: { actions: ProfileAction[] }) {
  return (
    <ul className="mt-7 flex w-full max-w-sm justify-center gap-2">
      {actions.map((action) => (
        <li key={action.kind} className="min-w-0 flex-1">
          <a href={action.href} className="group flex flex-col items-center gap-2 text-sm leading-tight font-medium text-balance">
            <span className={`grid size-14 place-content-center rounded-full border ${action.isPrimary ? "border-transparent bg-(--card-ink) text-(--card)" : "border-(--card-line)"}`}>
              {ACTION_ICONS[action.kind]}
            </span>
            {action.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * İletişim ağırlıklı sektörlerin ortak düzeni: ortada fotoğraf ya da baş harfler, ad ve hızlı düğmeler,
 * altında numaralar ve adres, sonra diğer bölümler. Fotoğraf yoksa yerinde sektörün deseni görünür.
 */
export function ContactTemplate({ profile, actions, blocks, leadBlock, footer, Motif, Corner, nameStyle, photoHref, monogram }: TemplateProps) {
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));
  const hrefOf = (kind: ProfileAction["kind"]) => actions.find((action) => action.kind === kind)?.href;
  const whatsapp = profile.whatsapp !== profile.phone ? hrefOf("whatsapp") : undefined;
  const rows = blocks.filter((block) => block.isRow);
  const sections = blocks.filter((block) => !block.isRow);
  const lead = sections[0]?.type === leadBlock ? sections.shift() : undefined;
  const hasContact = Boolean(hrefOf("call") || whatsapp || hrefOf("email") || rows.length);
  return (
    <div className="mx-auto max-w-[70rem] text-base leading-relaxed lg:grid lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-20 lg:px-8">
      <header className="p-2 lg:sticky lg:top-0 lg:h-dvh lg:max-h-[52rem] lg:px-0 lg:py-8">
        <div className="@container relative flex flex-col items-center overflow-hidden rounded-[1.75rem] bg-(--card) px-4 pt-8 pb-7 text-center text-(--card-ink) [--focus:var(--card-ink)] lg:h-full lg:justify-center lg:px-7">
          {Corner && (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 rounded-[1.25rem] border border-(--metal)" />
              {["left-4", "right-4 -scale-x-100"].map((side) => (
                <svg key={side} viewBox="0 0 116 116" aria-hidden="true" className={`pointer-events-none absolute top-4 size-20 ${side}`}><Corner color={cssColor} /></svg>
              ))}
            </>
          )}
          {/* Desenin ortası (270, 100) fotoğrafın ortasına gelir, bu yüzden kartla birlikte büyümez. */}
          <div className="relative size-28 shrink-0 lg:size-32">
            <svg viewBox="70 -100 400 400" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 size-[25rem] -translate-1/2 overflow-visible lg:size-[28.5rem]">
              <Motif color={cssColor} />
            </svg>
            {photoHref ? (
              // Küçük ve hazır boyutlu tek dosya: next/image'ın üreteceği ek boyutlara gerek yok.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoHref} alt={`${profile.fullName} fotoğrafı`} width={512} height={512} fetchPriority="high"
                className="relative size-full rounded-full bg-(--card) object-cover ring-2 ring-(color:--metal) ring-offset-4 ring-offset-(color:--card)"
              />
            ) : monogram && (
              <p aria-hidden="true" className="relative mx-auto grid size-full place-content-center border border-(--metal) bg-(--card) text-5xl font-light tracking-tight text-(--metal)">{monogram}</p>
            )}
          </div>
          <h1
            style={{
              "--longest-word": longestWord, "--glyph": nameStyle.glyph,
              fontStretch: nameStyle.stretch, fontWeight: nameStyle.weight, letterSpacing: nameStyle.tracking,
            } as CSSProperties}
            className="relative mt-7 w-full text-[clamp(1.25rem,min(10.5cqw,100cqw/var(--longest-word)/var(--glyph)),2.75rem)] leading-[1.06] text-balance"
          >
            {profile.fullName}
          </h1>
          {profile.title && <p className="relative mt-2 text-lg leading-snug text-balance text-(--card-muted)">{profile.title}</p>}
          {profile.company && <p className="relative mt-1 leading-snug font-medium text-balance">{profile.company}</p>}
          <div className="relative flex w-full justify-center"><QuickActions actions={actions} /></div>
        </div>
        <StickyActions actions={actions} />
      </header>
      <div className="px-5 lg:px-0">
        <main className="mx-auto flex max-w-xl flex-col gap-11 pt-8 pb-14 max-lg:last:pb-28 lg:mx-0 lg:pt-14 lg:pb-20">
          {lead?.content}
          {hasContact && (
            <BlockSection title="İletişim">
              <div className="divide-y divide-(--line) border-y border-(--line)">
                {profile.phone && <InfoRow icon={Phone} label="Telefon" href={hrefOf("call")}>{formatPhone(profile.phone)}</InfoRow>}
                {profile.whatsapp && whatsapp && <InfoRow icon={MessageCircle} label="WhatsApp" href={whatsapp}>{formatPhone(profile.whatsapp)}</InfoRow>}
                {profile.email && hrefOf("email") && <InfoRow icon={Mail} label="E-posta" href={hrefOf("email")}>{profile.email}</InfoRow>}
                {rows.map(({ type, content }) => <div key={type}>{content}</div>)}
              </div>
            </BlockSection>
          )}
          {sections.map(({ type, content }) => <div key={type}>{content}</div>)}
        </main>
        {footer && <footer className="mx-auto max-w-xl pb-28 text-(--muted) lg:mx-0 lg:pb-8">{footer}</footer>}
      </div>
    </div>
  );
}
