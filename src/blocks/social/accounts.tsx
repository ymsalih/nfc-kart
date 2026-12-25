import { ArrowUpRight, Globe, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { accountHandle, type LinkPlatform, socialLabel } from "@/lib/social";
import { displayHost } from "@/lib/url";
import { externalLinkProps } from "../ui";
import { SocialIcon } from "./icons";

/** Ziyaretçinin tanıyacağı bir hesap: hangi site ve kimin hesabı. */
export interface Account {
  platform: LinkPlatform | "website";
  label: string;
  /** "@ahmet" ya da "ornek.com". Linkten çıkarılamıyorsa null. */
  handle: string | null;
  url: string;
}

export function toAccounts(accounts: { platform: LinkPlatform; url: string }[], website: string | null): Account[] {
  return [
    ...accounts.map(({ platform, url }) => ({ platform, url, label: socialLabel(platform), handle: accountHandle(platform, url) })),
    ...(website ? [{ platform: "website" as const, url: website, label: "Web sitesi", handle: displayHost(website) }] : []),
  ];
}

/** Sitelerin kendi renkleri. Herkes hesabı renginden tanıdığı için palete uymazlar. */
const BRAND: Record<LinkPlatform, string> = {
  instagram: "radial-gradient(circle at 28% 108%, #fdd36a 8%, #f7553c 42%, #d32a80 62%, #6a45c9 96%)",
  tiktok: "#000000", facebook: "#1877f2", youtube: "#e60000", x: "#000000", linkedin: "#0a66c2", github: "#1f2328", telegram: "#1c8cc4",
};

/** Uygulama simgesi gibi: sitenin renginde kare, içinde beyaz simge. */
export function AccountBadge({ platform }: Pick<Account, "platform">) {
  const isWebsite = platform === "website";
  return (
    <span
      aria-hidden="true" style={isWebsite ? undefined : { background: BRAND[platform] }}
      className={`grid size-11 shrink-0 place-content-center rounded-xl ${isWebsite ? "bg-(--accent) text-(--accent-ink)" : "text-white"}`}
    >
      {isWebsite ? <Globe className="size-5.5" /> : <SocialIcon platform={platform} />}
    </span>
  );
}

function Row({ href, badge, label, detail }: { href: string; badge: ReactNode; label: string; detail: string | null }) {
  return (
    <li className="last:*:pb-0">
      <a href={href} {...externalLinkProps} className="flex items-center gap-4 py-3 text-(--ink)">
        {badge}
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-semibold wrap-break-word">{label}</span>
          {detail && <span className="block leading-snug wrap-anywhere text-(--muted)">{detail}</span>}
        </span>
        <ArrowUpRight aria-hidden className="size-5 shrink-0 text-(--muted)" />
      </a>
    </li>
  );
}

/** Bütün sektörlerde aynı liste: simge, sitenin adı, kullanıcı adı. */
export function AccountList({ accounts, links }: { accounts: Account[]; links: { label: string; url: string }[] }) {
  return (
    <ul className="divide-y divide-(--line) border-t border-(--line)">
      {accounts.map(({ platform, label, handle, url }) => <Row key={platform} href={url} badge={<AccountBadge platform={platform} />} label={label} detail={handle} />)}
      {links.map(({ label, url }, index) => (
        <Row
          key={index} href={url} label={label} detail={displayHost(url)}
          badge={<span aria-hidden="true" className="grid size-11 shrink-0 place-content-center rounded-xl bg-(--tone)/10 text-(--tone)"><Link2 className="size-5.5" /></span>}
        />
      ))}
    </ul>
  );
}
