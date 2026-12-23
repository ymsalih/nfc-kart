import type { CSSProperties, ReactNode } from "react";
import type { ColorOf, MotifDrawing, NameStyle, ProfileContent } from "./types";

const cssColor: ColorOf = (variable) => `var(--${variable})`;

/** Sayfanın üstündeki kart: basılı kartla aynı renk, desen ve yazı. */
export function ProfileCard({ profile, Motif, nameStyle, as: Name = "h1", className = "", children }: {
  profile: Pick<ProfileContent, "fullName" | "title" | "company">;
  Motif: MotifDrawing;
  nameStyle: NameStyle;
  as?: "h1" | "p";
  className?: string;
  children?: ReactNode;
}) {
  // Uzun soyadı satıra sığsın diye yazı boyutu en uzun kelimeye göre küçülür.
  const longestWord = Math.max(...profile.fullName.split(/\s+/).map((word) => word.length));
  return (
    <div className={`@container relative flex flex-col overflow-hidden bg-(--card) text-(--card-ink) ${className}`}>
      {/* Aşağı doğru silinir: adın ve düğmelerin arkası sakin kalır. */}
      <svg
        viewBox="0 0 400 480" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(#000_35%,transparent_68%)]"
      >
        <Motif color={cssColor} />
      </svg>
      {profile.company && <p className="relative font-medium text-pretty">{profile.company}</p>}
      <div className="relative mt-auto">
        <Name
          style={{
            "--longest-word": longestWord, "--glyph": nameStyle.glyph,
            fontStretch: nameStyle.stretch, fontWeight: nameStyle.weight, letterSpacing: nameStyle.tracking,
          } as CSSProperties}
          className="text-[clamp(1.25rem,min(14.5cqw,100cqw/var(--longest-word)/var(--glyph)),4rem)] leading-[1.02] text-balance"
        >
          {profile.fullName}
        </Name>
        {profile.title && <p className="mt-2.5 text-lg leading-snug text-(--card-muted)">{profile.title}</p>}
        {children}
      </div>
    </div>
  );
}
