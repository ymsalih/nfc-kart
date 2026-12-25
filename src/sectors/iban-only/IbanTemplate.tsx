import { ProfileCard } from "../ProfileCard";
import type { TemplateProps } from "../types";

/** Tek ekranlık sayfa: çizim, ad soyad ve altında açık duran IBAN. Başka düğme ve bölüm yoktur. */
export function IbanTemplate({ profile, blocks, footer, poster, nameStyle }: TemplateProps) {
  return (
    <div className="mx-auto max-w-[27rem] p-2 text-base leading-relaxed sm:py-8">
      <main>
        <ProfileCard profile={{ ...profile, title: null, company: null }} poster={poster} nameStyle={nameStyle} className="rounded-[1.75rem]">
          {blocks[0]?.content ?? <p className="rounded-[1.25rem] bg-(--panel) p-5 text-(--ink)">IBAN henüz eklenmedi.</p>}
        </ProfileCard>
      </main>
      {footer && <footer className="px-4 py-6 text-center text-(--muted)">{footer}</footer>}
    </div>
  );
}
