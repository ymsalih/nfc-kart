import type { Metadata } from "next";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { loadOwn } from "@/features/profiles/edit";
import { PanelNav } from "./PanelNav";

export const metadata: Metadata = { title: { default: "Panelim", template: "%s | Panelim" } };

async function OwnNav() {
  const profile = await loadOwn();
  return profile && !profile.sector.onlyIban && <PanelNav allowedBlocks={profile.sector.allowedBlocks} />;
}

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6">
          <p className="font-medium sm:hidden">Panelim</p>
          <Suspense><OwnNav /></Suspense>
          <form action={signOut} className="-mr-3 sm:ml-auto"><Button variant="ghost" size="sm">Çıkış yap</Button></form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-8 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-12">{children}</main>
    </>
  );
}
