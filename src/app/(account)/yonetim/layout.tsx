import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { NavLink } from "./NavLink";

export const metadata: Metadata = { title: { default: "Yönetim", template: "%s | Yönetim" } };

export default function AdminLayout({ children }: LayoutProps<"/yonetim">) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 sm:px-6">
          <p className="font-medium sm:hidden">Yönetim</p>
          <nav aria-label="Yönetim" className="order-last -ml-2 flex w-full sm:order-none sm:w-auto">
            <NavLink href="/yonetim/kartlar">Kartlar</NavLink>
            <NavLink href="/yonetim/profiller">Profiller</NavLink>
            <NavLink href="/yonetim/organizasyonlar">Organizasyonlar</NavLink>
          </nav>
          <form action={signOut} className="-mr-3"><Button variant="ghost" size="sm">Çıkış yap</Button></form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
