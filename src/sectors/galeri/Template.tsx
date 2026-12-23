import type { CSSProperties } from "react";
import { ActionLinks } from "../ActionLinks";
import type { TemplateProps } from "../types";
import { Background } from "./Background";
import { fontClass, fontVariables } from "./fonts";

const button = "flex min-h-13 items-center justify-center gap-2.5 rounded-(--radius) px-3 py-3 font-semibold whitespace-nowrap";

/** Rapor düzeni: üstte araç, altında başlığı solda içeriği sağda duran hizalı satırlar. */
export function Template({ profile, actions, blocks, footer }: TemplateProps) {
  // Uzun soyadı satıra sığsın diye yazı boyutu kutunun genişliğine (cqw) ve en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));
  const facts = [["Görev", profile.title], ["İşletme", profile.company]].filter(([, value]) => value);

  return (
    <div style={{ ...fontVariables, "--focus": "var(--accent)" } as CSSProperties} className={`${fontClass} font-body`}>
      <header>
        <div className="mx-auto max-w-6xl px-5 pt-6 pb-5 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-14 lg:pt-14 lg:pb-9">
          <div className="@container">
            <h1
              style={{ "--longest-word": longestWord } as CSSProperties}
              className="font-display text-[clamp(1.375rem,min(12vw,100cqw/var(--longest-word)/0.68),5rem)] leading-[0.98] tracking-[-0.02em] text-balance wrap-break-word"
            >
              {profile.fullName}
            </h1>
          </div>
          {facts.length > 0 && (
            <dl className="mt-4 border-b border-(--ink) lg:mt-0">
              {facts.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[5.5rem_1fr] border-t border-(--ink) py-2 leading-snug">
                  <dt className="text-(--muted)">{label}</dt>
                  <dd className="font-semibold wrap-break-word">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="h-[max(168px,25vw)] max-h-88"><Background part="scene" /></div>
        {/* Bir piksel yukarı: asfaltla düğmelerin arasında çizgi kalmasın. */}
        <div className="-mt-px bg-(--road) [--focus:var(--lane)]">
          <ActionLinks
            actions={actions}
            className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-5 pt-2 pb-6 sm:grid-cols-3 sm:px-8 [&>li:last-child:nth-child(odd)]:col-span-2 sm:[&>li:last-child:nth-child(odd)]:col-span-1"
            primaryClass={`${button} bg-(--lane) text-(--ink)`}
            secondaryClass={`${button} border border-(--lane) text-(--lane)`}
          />
        </div>
      </header>

      <main className="relative">
        <Background part="texture" />
        <div className="relative mx-auto max-w-6xl px-5 pt-10 pb-4 sm:px-8 lg:pt-14 [&_section>h2]:text-[1.375rem] lg:[&_section]:grid lg:[&_section]:grid-cols-[17rem_minmax(0,1fr)] lg:[&_section]:gap-x-12 lg:[&_section>*]:mt-0 [&_ul_.font-display]:text-xl">
          {blocks.map((block) => (
            <div key={block.type} className="border-t-4 border-(--ink) pt-4 pb-11">{block.content}</div>
          ))}
        </div>
      </main>
      {footer && <footer className="bg-(--road) px-5 py-6 text-center text-(--lane)">{footer}</footer>}
    </div>
  );
}
