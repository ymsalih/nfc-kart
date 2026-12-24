import type { ReactNode } from "react";
import { BrandLink } from "../BrandLink";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-muted px-4 pt-4 pb-10 sm:pt-16">
      <div className="mx-auto max-w-md space-y-4">
        <header className="px-1"><BrandLink /></header>
        <main className="space-y-6 rounded-2xl border bg-background p-6 sm:p-8">
          <h1 className="text-3xl leading-tight font-semibold tracking-[-0.025em] text-balance">{title}</h1>
          {children}
        </main>
      </div>
    </div>
  );
}
