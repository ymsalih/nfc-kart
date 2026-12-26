import Link from "next/link";
import type { ReactNode } from "react";

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold text-balance">{children}</h1>
      {action}
    </div>
  );
}

/**
 * Sayfanın yükleniyor ekranı. Başlık hemen görünür, veri gelince altı dolar.
 * Her sayfanın kendi loading.tsx dosyası olmalı: üst klasördeki, menüden geçişte yetmez.
 */
export function PageLoading({ title }: { title?: string }) {
  return (
    <>
      {title && <PageTitle>{title}</PageTitle>}
      <p role="status" className="text-muted-foreground">Yükleniyor…</p>
    </>
  );
}

export function Section({ title, id, description, children }: { title: string; id?: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export const TextLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="inline-block py-1.5 font-medium underline underline-offset-4">{children}</Link>
);
