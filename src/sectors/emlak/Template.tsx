import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "flex min-h-13 items-center justify-center gap-2.5 rounded-(--radius) px-5 py-3 font-semibold";

/** Geniş ekranda sağ sütuna geçen, bakılıp geçilen bilgiler. */
const SIDE_BLOCKS = new Set(["working_hours", "location", "google_review", "social", "trade_license"]);

/** Numara formu üst bölümün renklerini alır, sayfanın ikinci odağı olur. */
const inverted = {
  "--surface": "var(--hero)", "--ink": "var(--hero-ink)", "--accent": "var(--brass)",
  "--accent-ink": "var(--hero)", "--focus": "var(--brass)",
} as CSSProperties;

export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  const ordered = blocks.map((block, order) => ({ ...block, order }));
  const columns = [
    ordered.filter((block) => !SIDE_BLOCKS.has(block.type)),
    ordered.filter((block) => SIDE_BLOCKS.has(block.type)),
  ];

  // Uzun soyadı satıra sığsın diye yazı boyutu en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));

  return (
    <div style={fontVariables as CSSProperties} className={`${fontClass} font-body`}>
      <header className="bg-(--hero) text-(--hero-ink) [--focus:var(--brass)]">
        <div className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-16">
          <h1
            style={{ "--longest-word": longestWord } as CSSProperties}
            className="font-display text-[clamp(1.5rem,min(13vw,(100vw-2.5rem)/var(--longest-word)/0.58),6rem)] leading-[0.98] text-balance wrap-break-word"
          >
            {profile.fullName}
          </h1>
          {profile.title && <p className="mt-4 text-xl leading-snug text-(--brass)">{profile.title}</p>}
          {profile.company && <p className="mt-1 text-lg leading-snug">{profile.company}</p>}
          <ActionLinks
            actions={actions}
            className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap [&>li:last-child:nth-child(odd)]:col-span-2"
            primaryClass={`${button} bg-(--brass) text-(--hero)`}
            secondaryClass={`${button} border border-(--hero-ink)`}
          />
        </div>
        <div className="mt-9 h-[max(172px,21.7vw)]">
          <Background part="scene" />
        </div>
      </header>

      {/* Bir piksel yukarı: kesirli yükseklikte sahnenin altında çizgi kalmasın. */}
      <main className="relative -mt-px bg-(--bg)">
        <Background part="texture" />
        <div className="relative mx-auto flex max-w-5xl flex-col gap-12 px-5 pt-10 pb-14 sm:px-8 lg:grid lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pt-14">
          {columns.map((column, index) => (
            // Dar ekranda sütun kutusu yok sayılır, bloklar kart sahibinin sırasıyla dizilir.
            <div key={index} className="contents lg:flex lg:flex-col lg:gap-12">
              {column.map((block) => (
                <div
                  key={block.type}
                  style={{ order: block.order, ...(block.type === "lead_form" && inverted) }}
                >
                  {block.content}
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>

      {footer && (
        <footer className="border-t border-(--line) bg-(--bg) px-5 py-5 text-center text-(--muted)">{footer}</footer>
      )}
    </div>
  );
}
