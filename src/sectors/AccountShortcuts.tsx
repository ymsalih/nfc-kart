import { type Account, AccountBadge } from "@/blocks/social/accounts";
import { externalLinkProps } from "@/blocks/ui";

/** Karttaki düğmelerin altında hesapların simgeleri: ziyaretçi sayfayı kaydırmadan hepsini görür. */
export function AccountShortcuts({ accounts }: { accounts: Account[] }) {
  if (accounts.length === 0) return null;
  return (
    <ul aria-label="Hesaplar" className="mt-4 flex flex-wrap justify-center gap-2.5">
      {accounts.map(({ platform, label, handle, url }) => (
        <li key={platform}>
          <a href={url} {...externalLinkProps} aria-label={[label, handle].filter(Boolean).join(": ")} className="block rounded-xl ring-1 ring-(--card-line)">
            <AccountBadge platform={platform} />
          </a>
        </li>
      ))}
    </ul>
  );
}
