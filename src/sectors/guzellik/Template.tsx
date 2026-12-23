import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "flex min-h-13 items-center justify-center gap-2.5 rounded-full px-4 py-3 font-medium whitespace-nowrap";

/** Geniş ekranda sayfanın tamamını kaplayanlar. Diğerleri altında iki sütuna ayrılır. */
const WIDE_BLOCKS = new Set(["campaign", "services", "packages"]);
const SIDE_BLOCKS = new Set(["working_hours", "location", "google_review", "social"]);

export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  const ordered = blocks.map((block, order) => ({ ...block, order }));
  const narrow = ordered.filter((block) => !WIDE_BLOCKS.has(block.type));
  const columns = [
    narrow.filter((block) => !SIDE_BLOCKS.has(block.type)),
    narrow.filter((block) => SIDE_BLOCKS.has(block.type)),
  ];
  // Uzun soyadı satıra sığsın diye yazı boyutu kutunun genişliğine (cqw) ve en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));

  return (
    <div style={{ ...fontVariables, "--focus": "var(--accent)" } as CSSProperties} className={`${fontClass} font-body`}>
      <header className="lg:grid lg:grid-cols-2">
        <div className="bg-(--surface) px-3 pt-3 lg:order-2 lg:grid lg:place-items-center lg:p-8">
          <div className="h-[min(52vw,300px)] lg:h-auto lg:w-full lg:max-w-2xl"><Background part="scene" /></div>
        </div>
        <div className="@container px-6 pt-8 text-center sm:px-10 lg:self-center lg:py-16">
          <h1
            style={{ "--longest-word": longestWord } as CSSProperties}
            className="font-display text-[clamp(1.75rem,min(15vw,100cqw/var(--longest-word)/0.5),5.25rem)] leading-[0.95] tracking-[-0.01em] text-balance wrap-break-word"
          >
            {profile.fullName}
          </h1>
          {profile.title && <p className="mt-4 text-lg leading-snug text-(--accent)">{profile.title}</p>}
          {profile.company && <p className="mt-1 leading-snug text-(--muted)">{profile.company}</p>}
          <ActionLinks
            actions={actions}
            className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 [&>li:last-child:nth-child(odd)]:col-span-2"
            primaryClass={`${button} bg-(--accent) text-(--accent-ink)`}
            secondaryClass={`${button} border border-(--accent)`}
          />
        </div>
      </header>

      <main className="relative">
        <Background part="texture" />
        <div className="relative mx-auto flex max-w-5xl flex-col gap-14 px-6 pt-14 pb-16 sm:px-10 lg:grid lg:grid-cols-2 lg:gap-x-20 lg:pt-20 [&_section>h2]:text-[2rem]">
          {ordered.filter((block) => WIDE_BLOCKS.has(block.type)).map((block) => (
            <div key={block.type} style={{ order: block.order }} className="lg:col-span-2">{block.content}</div>
          ))}
          {columns.map((column, index) => (
            // Dar ekranda sütun kutusu yok sayılır, bloklar kart sahibinin sırasıyla dizilir.
            <div key={index} className="contents lg:order-last lg:flex lg:flex-col lg:gap-14">
              {column.map((block) => <div key={block.type} style={{ order: block.order }}>{block.content}</div>)}
            </div>
          ))}
        </div>
      </main>
      {footer && <footer className="bg-(--surface) px-6 py-6 text-center text-(--muted)">{footer}</footer>}
    </div>
  );
}
