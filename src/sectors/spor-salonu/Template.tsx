import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "flex min-h-13 items-center justify-center gap-2 rounded-(--radius) px-2 py-3 text-base leading-none sm:text-lg font-semibold whitespace-nowrap";

/** Geniş ekranda sayfanın tamamını kaplayanlar. Diğerleri altında iki sütuna ayrılır. */
const WIDE_BLOCKS = new Set(["campaign", "class_schedule", "packages"]);
const SIDE_BLOCKS = new Set(["working_hours", "location", "google_review", "social"]);

/** Ders programı sayfanın kahramanı: koyu pano, kendi renkleriyle. */
const board = {
  "--bg": "var(--board)", "--ink": "var(--board-ink)", "--line": "var(--board-line)", "--focus": "var(--board-ink)",
} as CSSProperties;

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
    <div style={{ ...fontVariables, "--focus": "var(--ink)" } as CSSProperties} className={`${fontClass} font-body text-[1.0625rem]`}>
      <header className="overflow-hidden bg-(--hero) text-(--hero-ink) [--focus:var(--hero-ink)]">
        <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-12 lg:flex lg:items-end lg:justify-between lg:gap-12">
          <div className="@container min-w-0 flex-1">
            <h1
              style={{ "--longest-word": longestWord } as CSSProperties}
              className="font-display text-[clamp(1.75rem,min(19vw,100cqw/var(--longest-word)/0.5),8rem)] leading-[0.88] tracking-[-0.01em] text-balance wrap-break-word"
            >
              {profile.fullName}
            </h1>
            {profile.title && <p className="mt-5 text-xl leading-snug font-semibold">{profile.title}</p>}
            {profile.company && <p className="mt-0.5 text-lg leading-snug">{profile.company}</p>}
          </div>
          <ActionLinks
            actions={actions}
            className="mt-6 grid shrink-0 grid-cols-2 gap-2.5 sm:max-w-md lg:w-md [&>li:last-child:nth-child(odd)]:col-span-2"
            primaryClass={`${button} bg-(--hero-ink) text-(--hero)`}
            secondaryClass={`${button} border-2 border-(--hero-ink)`}
          />
        </div>
        <div className="mt-5 h-[max(176px,25vw)] max-h-90"><Background part="scene" /></div>
      </header>

      <main className="relative">
        <Background part="texture" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-5 pt-8 pb-16 sm:px-8 lg:grid lg:grid-cols-2 lg:gap-x-16 [&_section>h2]:text-4xl [&_section>h2]:leading-none">
          {ordered.filter((block) => WIDE_BLOCKS.has(block.type)).map((block) => (
            <div
              key={block.type}
              style={{ order: block.order, ...(block.type === "class_schedule" && board) }}
              className={block.type === "class_schedule" ? "-mx-5 bg-(--bg) px-5 py-7 text-(--ink) sm:mx-0 sm:p-7 lg:col-span-2" : "lg:col-span-2"}
            >
              {block.content}
            </div>
          ))}
          {columns.map((column, index) => (
            // Dar ekranda sütun kutusu yok sayılır, bloklar kart sahibinin sırasıyla dizilir.
            <div key={index} className="contents lg:order-last lg:flex lg:flex-col lg:gap-12">
              {column.map((block) => <div key={block.type} style={{ order: block.order }}>{block.content}</div>)}
            </div>
          ))}
        </div>
      </main>
      {footer && <footer className="border-t-6 border-(--accent) bg-(--bg) px-5 py-6 text-center text-(--muted)">{footer}</footer>}
    </div>
  );
}
