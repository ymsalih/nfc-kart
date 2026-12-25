import type { ReactNode } from "react";
import { panelClass } from "@/blocks/ui";
import { initials } from "@/lib/initials";
import { AccountShortcuts } from "./AccountShortcuts";
import { ActionLinks } from "./ActionLinks";
import { ProfileCard } from "./ProfileCard";
import { SectionNav } from "./SectionNav";
import { navOf, sectionId } from "./sections";
import { StickyActions } from "./StickyActions";
import type { TemplateBlock, TemplateProps } from "./types";

/** Art arda gelen satır blokları (saat, adres, belge) tek listede toplanır. */
function groupRows(blocks: TemplateBlock[]): { key: string; isRows: boolean; content: ReactNode[] }[] {
  const groups: { key: string; isRows: boolean; content: ReactNode[] }[] = [];
  for (const { type, isRow = false, content } of blocks) {
    const last = groups.at(-1);
    const item = <div key={type} id={sectionId(type)} tabIndex={-1} className="scroll-mt-20 outline-none">{content}</div>;
    if (isRow && last?.isRows) last.content.push(item);
    else groups.push({ key: type, isRows: isRow, content: [item] });
  }
  return groups;
}

/** Sektörlerin ortak düzeni: üstte kart, altında içerik. Geniş ekranda kart solda sabit durur. */
export function CardTemplate({ profile, actions, accounts, blocks, footer, poster, nameStyle }: TemplateProps) {
  return (
    <div className="mx-auto max-w-[70rem] text-base leading-relaxed lg:grid lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-20 lg:px-8">
      <header className="p-2 lg:sticky lg:top-0 lg:h-dvh lg:max-h-[43rem] lg:px-0 lg:py-8">
        <ProfileCard
          profile={profile} poster={poster} nameStyle={nameStyle}
          className="min-h-[min(31rem,100svh-5rem)] rounded-[1.75rem] [--focus:var(--card-ink)] lg:h-full"
        >
          <ActionLinks actions={actions} />
          <AccountShortcuts accounts={accounts} />
        </ProfileCard>
        <StickyActions actions={actions} />
      </header>
      <div className="px-2 lg:px-0">
        <main className="mx-auto flex max-w-xl flex-col gap-3 pt-1 pb-10 max-lg:last:pb-28 lg:mx-0 lg:gap-4 lg:pt-8 lg:pb-14">
          <SectionNav sections={navOf(blocks)} fullName={profile.fullName} initials={initials(profile.fullName)} />
          {groupRows(blocks).map(({ key, isRows, content }) => (
            <div key={key} className={isRows ? "divide-y divide-(--line) rounded-[1.5rem] bg-(--panel) px-5 py-1 sm:px-6" : panelClass}>{content}</div>
          ))}
        </main>
        {footer && <footer className="mx-auto max-w-xl px-5 pb-28 text-(--muted) lg:mx-0 lg:pb-8">{footer}</footer>}
      </div>
    </div>
  );
}
