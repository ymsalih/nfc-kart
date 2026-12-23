import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "font-display flex min-h-14 items-center justify-center gap-2.5 rounded-(--radius) px-5 pt-3.5 pb-3 text-2xl leading-none uppercase";

/** Geniş ekranda fiyat tabelası ve IBAN solda, gerisi sağda. */
const MAIN_BLOCKS = new Set(["campaign", "services", "iban"]);

export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  const ordered = blocks.map((block, order) => ({ ...block, order }));
  const columns = [
    ordered.filter((block) => MAIN_BLOCKS.has(block.type)),
    ordered.filter((block) => !MAIN_BLOCKS.has(block.type)),
  ];
  // İsim afişi doldurur: yazı boyutu en uzun kelimeye göre ayarlanır.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));

  return (
    <div style={{ ...fontVariables, "--focus": "var(--accent)" } as CSSProperties} className={`${fontClass} font-body relative`}>
      <Background part="texture" />
      <header className="relative px-7 pt-8 text-center sm:pt-14">
        <h1
          style={{ "--longest-word": longestWord } as CSSProperties}
          className="font-display text-[clamp(1.75rem,min(30vw,(100vw-3.5rem)/var(--longest-word)/0.43),12rem)] leading-[0.98] text-balance uppercase"
        >
          {profile.fullName}
        </h1>
        {profile.title && <p className="font-display mt-4 text-3xl leading-none text-(--accent) uppercase">{profile.title}</p>}
        {profile.company && <p className="mt-2 text-lg leading-snug">{profile.company}</p>}
        <ActionLinks
          actions={actions}
          className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3 [&>li:last-child:nth-child(odd)]:col-span-2"
          primaryClass={`${button} bg-(--accent) text-(--accent-ink)`}
          secondaryClass={`${button} border-2 border-(--ink)`}
        />
      </header>
      <div className="relative mx-2.5 mt-8 h-[max(190px,25vw)] max-h-105 overflow-hidden">
        <Background part="scene" />
      </div>

      <main className="relative mx-auto flex max-w-6xl flex-col gap-12 px-7 pt-10 pb-14 sm:px-10 lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pt-14 [&_h2]:tracking-wide [&_h2]:uppercase [&_section>h2]:text-4xl">
        {columns.map((column, index) => (
          // Dar ekranda sütun kutusu yok sayılır, bloklar kart sahibinin sırasıyla dizilir.
          <div key={index} className="contents lg:flex lg:flex-col lg:gap-12">
            {column.map((block) => <div key={block.type} style={{ order: block.order }}>{block.content}</div>)}
          </div>
        ))}
      </main>
      {footer && <footer className="relative mx-7 border-t border-(--line) py-5 text-center text-(--muted)">{footer}</footer>}
    </div>
  );
}
