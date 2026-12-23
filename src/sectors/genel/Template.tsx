import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "flex min-h-13 items-center justify-center gap-2 rounded-(--radius) px-3 py-3 font-semibold whitespace-nowrap";

/** Kartvizit düzeni: geniş ekranda kişi solda sabit durur, bölümler sağda akar. */
export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  // Uzun soyadı satıra sığsın diye yazı boyutu kutunun genişliğine (cqw) ve en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));

  return (
    <div style={{ ...fontVariables, "--focus": "var(--accent)" } as CSSProperties} className={`${fontClass} font-body`}>
      <div className="h-[clamp(132px,20vw,240px)] overflow-hidden"><Background part="scene" /></div>

      <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <header className="@container pt-9 lg:sticky lg:top-0 lg:self-start lg:py-16">
          <h1
            style={{ "--longest-word": longestWord } as CSSProperties}
            className="font-display text-[clamp(1.5rem,min(12vw,100cqw/var(--longest-word)/0.62),3.5rem)] leading-[1.02] font-bold tracking-[-0.02em] text-balance wrap-break-word"
          >
            {profile.fullName}
          </h1>
          {profile.title && <p className="mt-3 text-xl leading-snug text-(--accent)">{profile.title}</p>}
          {profile.company && <p className="mt-1 text-lg leading-snug text-(--muted)">{profile.company}</p>}
          <ActionLinks
            actions={actions}
            className="mt-7 grid grid-cols-2 gap-3 [&>li:last-child:nth-child(odd)]:col-span-2"
            primaryClass={`${button} bg-(--accent) text-(--accent-ink)`}
            secondaryClass={`${button} bg-(--surface) text-(--ink)`}
          />
        </header>

        <main className="flex flex-col gap-14 pt-14 pb-16 lg:pt-16 [&_h2]:font-semibold [&_h2]:tracking-[-0.01em]">
          {blocks.map((block) => <div key={block.type}>{block.content}</div>)}
        </main>
      </div>
      {footer && <footer className="mx-auto max-w-6xl px-6 pb-8 text-(--muted) sm:px-10">{footer}</footer>}
    </div>
  );
}
