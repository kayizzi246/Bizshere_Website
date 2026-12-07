"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A row of tabs or chips wider than the screen, made easy to move along (client, 7 Dec 2026: "there
 * can't scroll"): the mouse wheel scrolls it sideways, round arrow buttons appear at whichever end has
 * more, the edges fade out to show that there is more, and the selected tab is brought into view on
 * load. Touch and trackpads swipe it as before. The bar itself stays hidden.
 */
export function ScrollStrip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEnds({ left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The selected tab into view, without moving the page up or down
    const on = el.querySelector<HTMLElement>('[aria-selected="true"], [aria-current="page"], [data-on]');
    if (on) {
      const a = on.getBoundingClientRect(), b = el.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) el.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
    }
    measure();
    // A plain mouse wheel only scrolls up and down: turn it sideways here, while there is room to go.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && e.deltaY > 0;
      if (atStart || atEnd) return; // let the page scroll on
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { el.removeEventListener("wheel", wheel); el.removeEventListener("scroll", measure); ro.disconnect(); };
  }, [measure]);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: reduce ? "auto" : "smooth" });
  };

  const fade = `linear-gradient(to right, ${ends.left ? "transparent, #000 48px" : "#000, #000"}, ${ends.right ? "#000 calc(100% - 48px), transparent" : "#000, #000"})`;
  const arrow = "absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-heading shadow-[0_4px_14px_rgb(0_0_0/0.14)] ring-1 ring-line transition hover:text-brand";

  return (
    <div className={`relative ${className}`}>
      <div ref={ref} className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ maskImage: fade, WebkitMaskImage: fade }}>
        {children}
      </div>
      {ends.left ? <button type="button" onClick={() => go(-1)} aria-label="Scroll left" className={`${arrow} left-0`}><ChevronLeft aria-hidden className="h-4 w-4" /></button> : null}
      {ends.right ? <button type="button" onClick={() => go(1)} aria-label="Scroll right" className={`${arrow} right-0`}><ChevronRight aria-hidden className="h-4 w-4" /></button> : null}
    </div>
  );
}
