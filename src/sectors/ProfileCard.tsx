import type { CSSProperties, ReactNode } from "react";
import { preload } from "react-dom";
import { nameFont, nameFontFile } from "./nameFont";
import type { NameStyle, PosterLayers, ProfileContent } from "./types";

/** Sayfanın üstündeki kart: basılı kartın çizimi, adı ve renkleriyle. `media`: çizimin simgesi yerine geçen fotoğraf ya da baş harfler. */
export function ProfileCard({ profile, poster, nameStyle, media, as: Name = "h1", className = "", children }: {
  profile: Pick<ProfileContent, "fullName" | "title" | "company">;
  poster: PosterLayers;
  nameStyle: NameStyle;
  media?: ReactNode;
  as?: "h1" | "p";
  className?: string;
  children?: ReactNode;
}) {
  // Ad ilk çizimde doğru yazı tipiyle gelsin diye dosyası önceden istenir.
  const fontFile = nameFontFile(nameStyle);
  if (fontFile) preload(fontFile, { as: "font", type: "font/woff2", crossOrigin: "" });
  // Uzun soyadı satıra sığsın diye yazı boyutu en uzun kelimeye göre küçülür. Büyük harf daha geniştir.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));
  return (
    <div style={{ background: poster.background }} className={`@container relative flex flex-col overflow-hidden text-(--card-ink) ${className}`}>
      {poster.frame && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden"><svg viewBox="0 0 400 300" className="w-full overflow-visible">{poster.frame.top}</svg></div>
          <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden"><svg viewBox="0 0 400 200" className="absolute bottom-0 w-full overflow-visible">{poster.frame.bottom}</svg></div>
        </div>
      )}
      <svg viewBox="0 0 400 300" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 w-full overflow-visible">{poster.top}</svg>
      <svg viewBox="0 0 400 200" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-visible">{poster.bottom}</svg>
      {/* Simgenin yeri: çizimdeki 236 birim. */}
      <div className="relative grid h-[59cqw] shrink-0 place-items-center pt-[8cqw]">{media}</div>
      <div className="relative flex flex-1 flex-col px-[8cqw] pb-[7.5cqw] text-center">
        <div className="flex flex-1 flex-col justify-center py-3">
          <Name
            style={{
              "--longest-word": longestWord, "--glyph": nameStyle.glyph * 1.16,
              ...nameFont(nameStyle), letterSpacing: nameStyle.tracking,
            } as CSSProperties}
            className="text-[clamp(1.25rem,min(10.6cqw,84cqw/var(--longest-word)/var(--glyph)),3rem)] leading-[1.08] text-balance text-(--card-name) uppercase"
          >
            {profile.fullName}
          </Name>
          {profile.title && <p className="mt-2 text-lg leading-snug text-balance text-(--card-muted)">{profile.title}</p>}
          {profile.company && <p className="mt-0.5 leading-snug font-medium text-balance">{profile.company}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
