"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";

export interface Section { id: string; label: string }

/** Kısa sayfada şerit yer kaplamaktan başka işe yaramaz. */
const MIN_SECTIONS = 4;

/**
 * Sayfada neler olduğunu gösteren şerit. Kartın altında başlar, kaydırınca ekranın üstünde kalır.
 * Baştaki baş harfler kimin sayfasında olunduğunu gösterir ve karta döndürür.
 */
export function SectionNav({ sections, fullName, initials }: { sections: Section[]; fullName: string; initials: string }) {
  const [current, setCurrent] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const key = sections.map(({ id }) => id).join();

  useEffect(() => {
    const targets = key.split(",").map((id) => document.getElementById(id)).filter((target) => target !== null);
    const update = () => {
      // Şeridin altına girmiş son bölüm okunandır. Sayfanın sonunda son bölüm.
      const isEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = targets.filter((target) => target.getBoundingClientRect().top <= 140);
      setCurrent((isEnd && window.scrollY > 0 ? targets.at(-1) : passed.at(-1))?.id ?? null);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [key]);

  useEffect(() => {
    // scrollIntoView sayfayı da oynatır, yalnızca şerit kaymalı.
    const chip = list.current?.querySelector<HTMLElement>("[aria-current]");
    list.current?.scrollTo({ left: chip ? chip.offsetLeft - 60 : 0 });
  }, [current]);

  if (sections.length < MIN_SECTIONS) return null;

  // Adrese # yazılmaz: geri tuşu bölümler arasında dolaşmak yerine sayfadan çıkar.
  const go = (event: MouseEvent, id: string | null) => {
    event.preventDefault();
    const target = id && document.getElementById(id);
    if (!target) return window.scrollTo({ top: 0 });
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  };
  return (
    <nav aria-label="Sayfadaki bölümler" className="sticky top-0 z-10 -mx-2 flex items-center gap-2 bg-(--bg) py-2 pl-2 lg:mx-0 lg:pl-0">
      <a href="#" onClick={(event) => go(event, null)} aria-label={`${fullName}, sayfanın başı`} className="grid size-11 shrink-0 place-content-center rounded-full bg-(--card) text-sm font-semibold text-(--card-name) ring-1 ring-(--card-line)">
        <span aria-hidden="true">{initials}</span>
      </a>
      <ul ref={list} className="relative flex min-w-0 flex-1 [scrollbar-width:none] gap-1.5 overflow-x-auto pr-4 [&::-webkit-scrollbar]:hidden">
        {sections.map(({ id, label }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`} onClick={(event) => go(event, id)} aria-current={current === id ? "location" : undefined}
              className="flex min-h-11 items-center rounded-full bg-(--panel) px-4 text-[0.9375rem] font-medium whitespace-nowrap text-(--ink) aria-[current]:bg-(--accent) aria-[current]:text-(--accent-ink)"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
