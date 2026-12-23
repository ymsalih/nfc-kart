import Link from "next/link";
import { brand } from "@/config/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#16130a]/15">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-5 py-6 sm:px-8">
        <p className="mr-auto py-2 font-bold">{brand.name}</p>
        {[["/gizlilik", "Gizlilik"], ["/kvkk", "KVKK aydınlatma metni"], ["/giris", "Kart sahibi girişi"]].map(([href, label]) => (
          <Link key={href} href={href!} className="flex min-h-11 items-center underline underline-offset-4">{label}</Link>
        ))}
      </div>
    </footer>
  );
}
