"use client";

import { useState } from "react";
import { type Day, DAY_LABELS, DAYS, istanbulNow, SHORT_DAY_LABELS } from "@/lib/week";
import { useNow } from "../use-now";
import type { Lesson } from "./by-day";

/** Gün gün gösterilir, bugün açık gelir. */
export function WeekBoard({ week }: { week: Record<Day, Lesson[]> }) {
  const now = useNow();
  const [picked, setPicked] = useState<Day | null>(null);
  const today = now && DAYS[istanbulNow(now).day];
  const selected = picked ?? today;

  return (
    <>
      <div role="group" aria-label="Gün seç" className="grid grid-cols-7 gap-1 rounded-(--radius) bg-(--surface) p-1">
        {DAYS.map((day) => (
          <button
            key={day} type="button" aria-label={DAY_LABELS[day]} aria-pressed={day === selected} onClick={() => setPicked(day)}
            className="min-h-11 rounded-[0.65rem] text-[0.9375rem] font-medium text-(--ink) aria-pressed:bg-(--accent) aria-pressed:text-(--accent-ink)"
          >
            {SHORT_DAY_LABELS[day]}
          </button>
        ))}
      </div>
      {/* Günler üst üste durur: yer en dolu güne göre ayrılır, gün değişince sayfa kaymaz. */}
      <div className="grid">
        {DAYS.map((day) => (
          <section key={day} aria-label={DAY_LABELS[day]} className={`[grid-area:1/1] pt-5 text-(--ink) ${day === selected ? "" : "invisible"}`}>
            <h3 className="text-sm text-(--muted)">{day === today && "Bugün, "}{DAY_LABELS[day]}</h3>
            {week[day].length === 0 && <p className="mt-3">Ders yok</p>}
            <ul className="mt-1 divide-y divide-(--line)">
              {week[day].map((lesson, index) => (
                <li key={index} className="flex items-baseline gap-4 py-3">
                  <p className="w-28 shrink-0">{lesson.time}</p>
                  <p className="min-w-0 wrap-break-word">
                    <span className="font-semibold">{lesson.name}</span>
                    {lesson.trainer && <span className="block text-sm text-(--muted)">{lesson.trainer}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
