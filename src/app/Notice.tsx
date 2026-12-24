import type { ReactNode } from "react";
import { BrandLink } from "./BrandLink";

export const noticeButtonClass =
  "mt-5 inline-flex min-h-13 items-center justify-center justify-self-start rounded-[14px] bg-[#16181c] px-6 font-semibold text-white";

/** Gösterecek sayfa olmayınca: ne olduğu, ne yapılacağı ve bir çıkış yolu. */
export function Notice({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#eff0f2] px-6 pt-4 pb-24 text-[#16181c]">
      <header className="mx-auto w-full max-w-md"><BrandLink /></header>
      <main className="mx-auto my-auto grid w-full max-w-md gap-3">
        <h1 className="text-3xl leading-tight font-semibold tracking-[-0.025em] text-balance">{title}</h1>
        <p className="text-lg leading-relaxed text-pretty text-[#4c5158]">{text}</p>
        {children}
      </main>
    </div>
  );
}
