"use client";

import { useState } from "react";
import { type Day, DAY_LABELS, DAYS, istanbulNow, SHORT_DAY_LABELS } from "@/lib/week";
import { useNow } from "../use-now";
import type { Lesson } from "./by-day";

/** Telefonda gün gün, bugün açık gelir. Geniş ekranda bütün hafta yan yana, bugün vurgulu. */
export function WeekBoard({ week }: { week: Record<Day, Lesson[]> }) {
  const now = useNow();
  const [picked, setPicked] = useState<Day | null>(null);
  const today = now && DAYS[istanbulNow(now).day];
  const selected = picked ?? today;

  return (
    <>
      <div role="group" aria-label="Gün seç" className="grid grid-cols-7 border-b border-(--line) lg:hidden">
        {DAYS.map((day) => (
          <button
            key={day} type="button" aria-label={DAY_LABELS[day]} aria-pressed={day === selected} onClick={() => setPicked(day)}
            className="min-h-12 font-semibold text-(--ink) aria-pressed:bg-(--accent) aria-pressed:text-(--accent-ink)"
          >
            {SHORT_DAY_LABELS[day]}
          </button>
        ))}
      </div>
      {/* Günler telefonda üst üste durur: yer en dolu güne göre ayrılır, gün değişince sayfa kaymaz. */}
      <div className="grid lg:grid-cols-7">
        {DAYS.map((day) => (
          <section
            key={day}
            aria-label={DAY_LABELS[day]}
            className={`[grid-area:1/1] pt-5 text-(--ink) lg:visible lg:border-l lg:border-(--line) lg:p-4 lg:[grid-area:auto] ${day === selected ? "" : "invisible"} ${day === today ? "lg:bg-(--accent) lg:text-(--accent-ink) lg:[--line:color-mix(in_srgb,var(--accent-ink)_45%,transparent)]" : ""}`}
          >
            <h3 className="font-display text-2xl leading-none lg:min-h-12">
              {DAY_LABELS[day]}{" "}
              {day === today && <span className="lg:block lg:text-base lg:leading-normal">bugün</span>}
            </h3>
            {week[day].length === 0 && <p className="mt-4">Ders yok</p>}
            <ul className="mt-2">
              {week[day].map((lesson, index) => (
                <li key={index} className="flex gap-4 border-t border-(--line) py-3 first:border-t-0 lg:block">
                  <p className="w-28 shrink-0 tabular-nums lg:w-auto">{lesson.time}</p>
                  <div className="min-w-0">
                    <p className="leading-snug font-semibold wrap-break-word">{lesson.name}</p>
                    {lesson.trainer && <p className="text-sm">{lesson.trainer}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
