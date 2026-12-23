import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const cell = "flex min-h-14 items-center justify-center gap-2 px-3 py-3 font-semibold whitespace-nowrap";

/** Geniş ekranda solda kalanlar: katalog ve onu anlatanlar. Diğerleri sağdaki dar sütunda. */
const MAIN_BLOCKS = new Set(["campaign", "catalog", "company_info", "about"]);

/** İrsaliye gibi çizgili düzen: köşe yok, boşluk az, her şey kendi gözünde. */
export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  const ordered = blocks.map((block, order) => ({ ...block, order }));
  const columns = [
    ordered.filter((block) => MAIN_BLOCKS.has(block.type)),
    ordered.filter((block) => !MAIN_BLOCKS.has(block.type)),
  ];
  // Uzun soyadı satıra sığsın diye yazı boyutu kutunun genişliğine (cqw) ve en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));

  return (
    <div style={{ ...fontVariables, "--focus": "var(--ink)" } as CSSProperties} className={`${fontClass} font-body`}>
      <header>
        <div className="h-[max(140px,17vw)] bg-(--stage)"><Background part="scene" /></div>
        <div className="border-b-2 border-(--ink) lg:grid lg:grid-cols-[minmax(0,1fr)_30rem]">
          <div className="@container px-4 py-5 sm:px-8 lg:py-8">
            <h1
              style={{ "--longest-word": longestWord } as CSSProperties}
              className="font-display text-[clamp(1.5rem,min(11vw,100cqw/var(--longest-word)/0.62),4rem)] leading-none font-bold tracking-[-0.03em] text-balance wrap-break-word"
            >
              {profile.fullName}
            </h1>
            {profile.title && <p className="mt-3 text-lg leading-snug">{profile.title}</p>}
            {profile.company && <p className="leading-snug text-(--muted)">{profile.company}</p>}
          </div>
          <ActionLinks
            actions={actions}
            className="grid grid-cols-2 gap-0.5 border-t-2 border-(--ink) bg-(--ink) lg:border-t-0 lg:border-l-2 [&>li]:grid [&>li:last-child:nth-child(odd)]:col-span-2"
            primaryClass={`${cell} bg-(--accent) text-(--accent-ink) focus-visible:-outline-offset-4`}
            secondaryClass={`${cell} bg-(--bg) focus-visible:-outline-offset-4`}
          />
        </div>
      </header>

      <main className="relative">
        <Background part="texture" />
        <div className="relative flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] [&_h2]:text-xl [&_h2]:font-bold">
          {columns.map((column, index) => (
            // Dar ekranda sütun kutusu yok sayılır, bloklar kart sahibinin sırasıyla dizilir.
            <div key={index} className="contents lg:block lg:border-(--ink) lg:last:border-l-2">
              {column.map((block) => (
                <div key={block.type} style={{ order: block.order }} className="border-b-2 border-(--ink) px-4 py-7 sm:px-8">
                  {block.content}
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>
      {footer && <footer className="px-4 py-5 text-center text-(--muted)">{footer}</footer>}
    </div>
  );
}
