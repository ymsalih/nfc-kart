import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "flex min-h-12 flex-wrap items-center justify-center gap-x-2.5 border border-(--accent) px-5 py-2.5 whitespace-nowrap text-(--accent)";

/** Antetli kâğıt: çerçeveli tek sayfa, başta ad ve büro, altında yalnızca bilgi. */
export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  // Uzun soyadı satıra sığsın diye yazı boyutu kutunun genişliğine (cqw) ve en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));

  return (
    <div
      style={{ ...fontVariables, "--focus": "var(--accent)" } as CSSProperties}
      className={`${fontClass} font-body mx-auto min-h-dvh max-w-[52rem] p-2.5 text-lg sm:p-8 lg:py-14`}
    >
      <div className="relative min-h-[calc(100dvh-1.25rem)] px-6 pt-10 pb-12 sm:min-h-[calc(100dvh-4rem)] sm:px-16 sm:pt-16 sm:pb-20 lg:min-h-[calc(100dvh-7rem)]">
        <div className="absolute inset-0"><Background part="scene" /></div>
        <div className="relative">
          <header className="@container">
            <h1
              style={{ "--longest-word": longestWord } as CSSProperties}
              className="font-display text-[clamp(1.375rem,min(10.5cqw,100cqw/var(--longest-word)/0.6),3.25rem)] leading-[1.08] font-semibold text-balance text-(--accent) wrap-break-word"
            >
              {profile.fullName}
            </h1>
            {profile.title && <p className="mt-3 text-xl">{profile.title}</p>}
            {profile.company && <p className="mt-0.5 text-xl text-balance">{profile.company}</p>}
            {/* Telefon numarası antetli kâğıttaki gibi her genişlikte yazılı durur. */}
            <ActionLinks
              actions={actions} primaryClass={button} secondaryClass={button}
              className="mt-8 grid gap-3 sm:flex sm:flex-wrap [&_span]:inline"
            />
          </header>
          <main className="mt-12 flex flex-col gap-10 sm:mt-14 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-(--accent)">
            {blocks.map((block) => <div key={block.type}>{block.content}</div>)}
          </main>
          {footer && <footer className="mt-12 text-(--muted)">{footer}</footer>}
        </div>
      </div>
    </div>
  );
}
