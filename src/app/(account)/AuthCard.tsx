import type { ReactNode } from "react";
import { brand } from "@/config/brand";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-sm space-y-6 px-5 pt-16 pb-10">
      <p className="font-medium text-muted-foreground">{brand.name}</p>
      <h1 className="text-3xl leading-tight font-semibold text-balance">{title}</h1>
      {children}
    </main>
  );
}
