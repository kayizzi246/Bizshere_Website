"use client";

import { useState } from "react";

/**
 * Underlined tabs with a count beside each name (dashboard redesign, 7 Dec 2026). The panels are
 * drawn on the server and passed in; only the one chosen is shown.
 */
export function DashTabs({ tabs }: { tabs: { key: string; label: string; count?: number; panel: React.ReactNode }[] }) {
  const [on, setOn] = useState(tabs[0]?.key);
  const active = tabs.find((t) => t.key === on) ?? tabs[0];
  if (!active) return null;
  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => {
          const sel = t.key === active.key;
          return (
            <button key={t.key} type="button" role="tab" aria-selected={sel} onClick={() => setOn(t.key)}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3.5 pb-2.5 pt-1 text-[14px] transition-colors ${sel ? "border-brand font-semibold text-heading" : "border-transparent text-ink-soft hover:text-heading"}`}>
              {t.label}
              {t.count !== undefined ? <span className="nums rounded-full bg-brand-tint px-1.5 py-px text-[11px] font-semibold text-brand-dark">{String(t.count).padStart(2, "0")}</span> : null}
            </button>
          );
        })}
      </div>
      <div role="tabpanel">{active.panel}</div>
    </div>
  );
}
