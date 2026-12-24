"use client";

import { ChartNoAxesColumn, FileText, Landmark, LayoutList, Palette, PhoneIncoming, UserRound } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

/** block: bölüm yalnızca sektör bu bloğa izin veriyorsa görünür. */
const ITEMS = [
  { href: "/panel", label: "Özet", icon: ChartNoAxesColumn, block: null },
  { href: "/panel/bilgilerim", label: "Bilgilerim", icon: UserRound, block: null },
  { href: "/panel/sayfam", label: "Sayfam", icon: LayoutList, block: null },
  { href: "/panel/gorunum", label: "Görünüm", icon: Palette, block: null },
  { href: "/panel/numaralar", label: "Numaralar", icon: PhoneIncoming, block: "lead_form" },
  { href: "/panel/cv", label: "CV", icon: FileText, block: "cv" },
  { href: "/panel/iban", label: "IBAN", icon: Landmark, block: "iban" },
] as const;

/** Telefonda başparmağın altında, geniş ekranda başlıkta. */
export function PanelNav({ allowedBlocks }: { allowedBlocks: readonly string[] }) {
  const segment = useSelectedLayoutSegment();
  return (
    <nav aria-label="Panel" className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-background sm:static sm:-ml-3 sm:border-0">
      {ITEMS.filter((item) => !item.block || allowedBlocks.includes(item.block)).map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={(segment ? `/panel/${segment}` : "/panel") === href ? "page" : undefined}
          className="-mt-px flex min-w-0 flex-1 flex-col items-center gap-1 border-t-2 border-transparent py-2 text-xs text-muted-foreground hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:font-medium aria-[current=page]:text-foreground sm:mt-0 sm:flex-none sm:border-t-0 sm:border-b-2 sm:px-3 sm:py-3.5 sm:text-base"
        >
          <Icon aria-hidden className="size-5 sm:hidden" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
