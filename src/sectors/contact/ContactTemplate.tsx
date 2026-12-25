import { Mail, Phone } from "lucide-react";
import { BlockSection, InfoRow, panelClass } from "@/blocks/ui";
import { initials } from "@/lib/initials";
import { formatPhone } from "@/lib/phone";
import { AccountShortcuts } from "../AccountShortcuts";
import { ACTION_ICONS, WhatsAppIcon } from "../ActionLinks";
import { ProfileCard } from "../ProfileCard";
import { SectionNav } from "../SectionNav";
import { navOf, sectionId } from "../sections";
import { StickyActions } from "../StickyActions";
import type { ProfileAction, TemplateProps } from "../types";

/** Numaralar, saatler ve adres tek bölümdür. */
const CONTACT = "iletisim";
const sectionClass = `${panelClass} scroll-mt-20 outline-none`;

/** Telefon rehberindeki gibi yan yana yuvarlak düğmeler. Asıl eylem dolu renktedir. */
function QuickActions({ actions }: { actions: ProfileAction[] }) {
  return (
    <ul className="mx-auto mt-3 flex w-full max-w-sm justify-center gap-2">
      {actions.map((action) => (
        <li key={action.kind} className="min-w-0 flex-1">
          <a href={action.href} className="group flex flex-col items-center gap-2 text-sm leading-tight font-medium text-balance">
            <span className={`grid size-14 place-content-center rounded-full border ${action.isPrimary ? "border-transparent bg-(--card-action) text-(--card-action-ink)" : "border-(--card-line) bg-(--card)"}`}>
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
 * altında numaralar ve adres, sonra diğer bölümler. Fotoğraf yoksa yerinde sektörün simgesi görünür.
 */
export function ContactTemplate({ profile, actions, accounts, blocks, leadBlock, footer, poster, nameStyle, photoHref, monogram }: TemplateProps) {
  const hrefOf = (kind: ProfileAction["kind"]) => actions.find((action) => action.kind === kind)?.href;
  const whatsapp = profile.whatsapp !== profile.phone ? hrefOf("whatsapp") : undefined;
  const rows = blocks.filter((block) => block.isRow);
  const sections = blocks.filter((block) => !block.isRow);
  const lead = sections[0]?.type === leadBlock ? sections.shift() : undefined;
  const hasContact = Boolean(hrefOf("call") || whatsapp || hrefOf("email") || rows.length);
  return (
    <div className="mx-auto max-w-[70rem] text-base leading-relaxed lg:grid lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-20 lg:px-8">
      <header className="p-2 lg:sticky lg:top-0 lg:h-dvh lg:max-h-[43rem] lg:px-0 lg:py-8">
        <ProfileCard
          profile={profile} poster={poster} nameStyle={nameStyle}
          className="rounded-[1.75rem] [--focus:var(--card-ink)] lg:h-full"
          media={photoHref ? (
            // Küçük ve hazır boyutlu tek dosya: next/image'ın üreteceği ek boyutlara gerek yok.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoHref} alt={`${profile.fullName} fotoğrafı`} width={512} height={512} fetchPriority="high"
              className="size-[33cqw] rounded-full bg-(--card) object-cover ring-2 ring-(color:--metal) ring-offset-4 ring-offset-(color:--card)"
            />
          ) : monogram && (
            <p aria-hidden="true" className="grid place-content-center text-[17cqw] leading-none font-normal tracking-tight text-(--metal)">{monogram}</p>
          )}
        >
          <QuickActions actions={actions} />
          <AccountShortcuts accounts={accounts} />
        </ProfileCard>
        <StickyActions actions={actions} />
      </header>
      <div className="px-2 lg:px-0">
        <main className="mx-auto flex max-w-xl flex-col gap-3 pt-1 pb-10 max-lg:last:pb-28 lg:mx-0 lg:gap-4 lg:pt-8 lg:pb-14">
          <SectionNav
            sections={navOf([...(lead ? [lead] : []), ...(hasContact ? [{ type: CONTACT, nav: "İletişim", content: null }] : []), ...sections])}
            fullName={profile.fullName} initials={initials(profile.fullName)}
          />
          {lead && <div id={sectionId(lead.type)} tabIndex={-1} className={sectionClass}>{lead.content}</div>}
          {hasContact && (
            <div id={sectionId(CONTACT)} tabIndex={-1} className={sectionClass}><BlockSection title="İletişim">
              <div className="divide-y divide-(--line) border-t border-(--line)">
                {profile.phone && <InfoRow icon={Phone} label="Telefon" href={hrefOf("call")}>{formatPhone(profile.phone)}</InfoRow>}
                {profile.whatsapp && whatsapp && <InfoRow icon={WhatsAppIcon} label="WhatsApp" href={whatsapp}>{formatPhone(profile.whatsapp)}</InfoRow>}
                {profile.email && hrefOf("email") && <InfoRow icon={Mail} label="E-posta" href={hrefOf("email")}>{profile.email}</InfoRow>}
                {rows.map(({ type, content }) => <div key={type}>{content}</div>)}
              </div>
            </BlockSection></div>
          )}
          {sections.map(({ type, content }) => <div key={type} id={sectionId(type)} tabIndex={-1} className={sectionClass}>{content}</div>)}
        </main>
        {footer && <footer className="mx-auto max-w-xl px-5 pb-28 text-(--muted) lg:mx-0 lg:pb-8">{footer}</footer>}
      </div>
    </div>
  );
}
