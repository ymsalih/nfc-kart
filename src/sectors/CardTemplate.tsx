import type { ReactNode } from "react";
import { ActionLinks } from "./ActionLinks";
import { ProfileCard } from "./ProfileCard";
import { StickyActions } from "./StickyActions";
import type { TemplateBlock, TemplateProps } from "./types";

/** Art arda gelen satır blokları (saat, adres, belge) tek listede toplanır. */
function groupRows(blocks: TemplateBlock[]): { key: string; isRows: boolean; content: ReactNode[] }[] {
  const groups: { key: string; isRows: boolean; content: ReactNode[] }[] = [];
  for (const { type, isRow = false, content } of blocks) {
    const last = groups.at(-1);
    const item = <div key={type}>{content}</div>;
    if (isRow && last?.isRows) last.content.push(item);
    else groups.push({ key: type, isRows: isRow, content: [item] });
  }
  return groups;
}

/** Sektörlerin ortak düzeni: üstte kart, altında içerik. Geniş ekranda kart solda sabit durur. */
export function CardTemplate({ profile, actions, blocks, footer, Motif, nameStyle }: TemplateProps) {
  return (
    <div className="mx-auto max-w-[70rem] text-base leading-relaxed lg:grid lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-20 lg:px-8">
      <header className="p-2 lg:sticky lg:top-0 lg:h-dvh lg:max-h-[52rem] lg:px-0 lg:py-8">
        <ProfileCard
          profile={profile} Motif={Motif} nameStyle={nameStyle}
          className="min-h-[min(31rem,100svh-5rem)] rounded-[1.75rem] p-5 [--focus:var(--card-ink)] lg:h-full lg:p-7"
        >
          <ActionLinks actions={actions} />
        </ProfileCard>
        <StickyActions actions={actions} />
      </header>
      <div className="px-5 lg:px-0">
        <main className="mx-auto flex max-w-xl flex-col gap-12 pt-8 pb-14 max-lg:last:pb-28 lg:mx-0 lg:pt-14 lg:pb-20">
          {groupRows(blocks).map(({ key, isRows, content }) => (
            <div key={key} className={isRows ? "divide-y divide-(--line) border-y border-(--line)" : undefined}>{content}</div>
          ))}
        </main>
        {footer && <footer className="mx-auto max-w-xl pb-28 text-(--muted) lg:mx-0 lg:pb-8">{footer}</footer>}
      </div>
    </div>
  );
}
