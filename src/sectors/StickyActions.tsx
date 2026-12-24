"use client";

import { useEffect, useRef, useState } from "react";
import { LEAD_FORM_ID } from "@/blocks/lead_form/state";
import { primaryButtonClass, secondaryButtonClass } from "@/blocks/ui";
import { ACTION_ICONS } from "./ActionLinks";
import type { ProfileAction } from "./types";

/**
 * Telefonda kart yukarıda kalınca iletişim düğmeleri ekranın altında durur: ziyaretçi aramak için başa dönmez.
 * Kartın sonuna konur. Numara formu ekrandayken gizlenir, formun düğmesini ve klavyeyi kapatmaz.
 */
export function StickyActions({ actions }: { actions: ProfileAction[] }) {
  const cardEnd = useRef<HTMLDivElement>(null);
  const [isPast, setIsPast] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  useEffect(() => {
    const form = document.getElementById(LEAD_FORM_ID);
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (target === form) setIsFormOpen(isIntersecting);
        else setIsPast(!isIntersecting && boundingClientRect.top < 0);
      }
    });
    if (cardEnd.current) observer.observe(cardEnd.current);
    if (form) observer.observe(form);
    return () => observer.disconnect();
  }, []);

  const primary = actions.find((action) => action.isPrimary);
  const second = actions.find((action) => !action.isPrimary && action.kind !== "save");
  const shown = [primary, second].filter((action) => action !== undefined);
  return (
    <>
      <div ref={cardEnd} aria-hidden="true" className="h-px" />
      {isPast && !isFormOpen && shown.length > 0 && (
        <nav
          aria-label="Hızlı iletişim"
          className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-(--line) bg-(--bg) px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] [--focus:var(--ink)] lg:hidden"
        >
          {shown.map((action) => (
            <a key={action.kind} href={action.href} className={`${action.isPrimary ? primaryButtonClass : secondaryButtonClass} flex-1`}>
              {ACTION_ICONS[action.kind]}
              {action.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
