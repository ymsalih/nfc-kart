import Link from "next/link";
import { brand } from "@/config/brand";

/** Kartın temassız okunduğunu gösteren dalga. */
export function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M7 9.2a5.2 5.2 0 0 1 0 5.6M11 6.6a10 10 0 0 1 0 10.8M15 4a15 15 0 0 1 0 16" />
    </svg>
  );
}

export const BrandLink = () => (
  <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold"><Waves className="size-6" />{brand.name}</Link>
);
