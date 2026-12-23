"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

export function NavLink({ href, children }: { href: "/yonetim/kartlar" | "/yonetim/profiller" | "/yonetim/organizasyonlar"; children: string }) {
  const isCurrent = useSelectedLayoutSegment() === href.split("/").at(-1);
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className="border-b-2 border-transparent px-2 py-3.5 text-muted-foreground hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:font-medium aria-[current=page]:text-foreground sm:px-3"
    >
      {children}
    </Link>
  );
}
