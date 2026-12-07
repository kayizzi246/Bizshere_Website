"use client";

import Link from "next/link";
import { ArrowUpDown, ChevronLeft, ChevronRight, LayoutGrid, Search, X } from "lucide-react";
import { GlassSelect } from "./GlassSelect";

/**
 * Shared pieces of the in-page directory browsers (IdeaBrowser, ListingBrowser): the compact
 * SaaS-style hero with its inline search bar (words, category, sort), category chips, sort menu and page numbers.
 */

export function BrowseHero<T extends string>({ title, intro, tabs, active, q, onSearch, onSubmit, hint, label, popular, cats, category, onCategory, sort, sorts, onSort, compact = false, filter, warm = false, trust = [] }: {
  /** The warm look (funding, 7 Dec 2026): a peach-to-orange glow with dark type, a big headline, pill search and the funders below. */
  warm?: boolean;
  /** Names shown under a warm hero ("Funds from"). */
  trust?: string[];
  /** A shorter band: less padding, no category or sort in the search bar and no "Popular" row (the list below has its own filter bar). */
  compact?: boolean;
  title: React.ReactNode;
  intro: string;
  /** Section tabs (e.g. Business machines | Suppliers), as [href, label] */
  tabs?: [string, string][];
  active?: string;
  q: string;
  onSearch: (v: string) => void;
  /** Enter, the Search button or a "Popular" pick: scroll to the results */
  onSubmit: () => void;
  hint: string;
  label: string;
  popular: string[];
  /** Category drop-down in the search bar (from countCategories); "" is All */
  cats: [string, { name: string; n: number }][];
  category: string;
  onCategory: (id: string) => void;
  /** Sort drop-down in the search bar */
  sort: T;
  sorts: readonly { value: T; label: string }[];
  onSort: (v: T) => void;
  /** One more drop-down in the search bar, on compact heroes too (funding: the fund type). "" is any. */
  filter?: { label: string; any: string; value: string; options: string[]; onChange: (v: string) => void };
}) {
  const select = "h-11 rounded-full px-4 text-[13px] font-semibold text-heading";
  if (warm) return <WarmHero {...{ title, intro, tabs, active, q, onSearch, onSubmit, hint, label, filter, trust }} />;
  return (
    // overflow-x-clip (not overflow-hidden) and z-40: the search bar's dropdowns open below the band, over the cards
    // and the pinned filter bar (z-30), but under the site header (z-45).
    <header className="under-header hero-glow relative isolate z-40 overflow-x-clip bg-navy text-white">
      <div className={"hero-rise container-site pad-hero flex flex-col items-center gap-3 text-center"}>
        {tabs ? (
          <nav aria-label="Sections" className="max-w-full overflow-x-auto [scrollbar-width:none]">
            <div className="inline-flex gap-0.5 rounded-full bg-white/[0.06] raised p-1">
              {tabs.map(([href, text]) => (
                <Link key={href} href={href} aria-current={href === active ? "page" : undefined} className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] ${href === active ? "bg-white font-semibold text-ink hover:text-ink" : "font-medium text-white/75 hover:bg-white/10 hover:text-white"}`}>{text}</Link>
              ))}
            </div>
          </nav>
        ) : null}
        <h1 className={`text-hero max-w-4xl ${compact ? "text-[21px] sm:text-[25px] xl:text-[28px]" : "text-[25px] sm:text-[32px] xl:text-[37px]"}`}>{title}</h1>
        <p data-size={compact ? "" : undefined} className={`max-w-xl leading-relaxed text-white/70 ${compact ? "text-[12.5px] sm:text-[13px]" : "text-[14px] sm:text-[16px]"}`}>{intro}</p>
        {/* One inline search bar: words, category, sort and the button. Wraps to two rows on phones. */}
        <form role="search" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
          className={`mt-1 grid w-full grid-cols-2 gap-1 rounded-[26px] bg-white p-1.5 text-left text-ink shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)] sm:flex sm:items-center sm:gap-0 sm:rounded-full ${compact ? "max-w-2xl" : "max-w-3xl"}`}>
          <div className="relative col-span-2 min-w-0 sm:flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={hint}
              aria-label={label}
              className="h-11 w-full rounded-full bg-transparent pl-11 pr-10 text-[14px] text-heading outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
            />
            {q ? (
              <button type="button" onClick={() => onSearch("")} aria-label="Clear the search" className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-page hover:text-heading">
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          {filter ? (
            <div className="relative col-span-2 rounded-full bg-page sm:w-48 sm:rounded-none sm:border-l sm:border-line sm:bg-transparent">
              <GlassSelect label={filter.label} value={filter.value} onChange={filter.onChange} className={select} icon={<LayoutGrid className="h-4 w-4 text-brand" />}
                options={[{ value: "", label: filter.any }, ...filter.options.map((o) => ({ value: o, label: o }))]} />
            </div>
          ) : null}
          {compact ? null : <>
          {cats.length ? (
            <div className="relative rounded-full bg-page sm:w-44 sm:rounded-none sm:border-l sm:border-line sm:bg-transparent">
              <GlassSelect label="Category" value={category} onChange={onCategory} className={select} icon={<LayoutGrid className="h-4 w-4 text-brand" />}
                options={[{ value: "", label: "All categories" }, ...cats.map(([id, c]) => ({ value: id, label: `${c.name} (${c.n})` }))]} />
            </div>
          ) : null}
          <div className={`relative rounded-full bg-page sm:w-44 sm:rounded-none sm:border-l sm:border-line sm:bg-transparent ${cats.length ? "" : "col-span-2"}`}>
            <GlassSelect label="Sort by" value={sort} onChange={(v) => onSort(v as T)} className={select} icon={<ArrowUpDown className="h-4 w-4 text-brand" />} options={[...sorts]} />
          </div>
          </>}
          <button className="btn-primary col-span-2 h-11 shrink-0 gap-2 rounded-full px-6 text-[14px] font-semibold sm:ml-1"><Search aria-hidden className="h-4 w-4" />Search</button>
        </form>
        {popular.length && !compact ? (
          // Phones: one row to swipe sideways (long names stacked one per line and pushed the results down,
          // client, 9 Nov 2026); from sm: centred and wrapping as before.
          <div className="flex w-full max-w-3xl items-center gap-2 text-[12.5px] text-white/60 sm:w-auto sm:justify-center">
            <span className="shrink-0">Popular:</span>
            <div className="-mr-4 flex min-w-0 gap-1.5 overflow-x-auto pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mr-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pr-0">
              {popular.map((e) => (
                <button key={e} type="button" onClick={() => { onSearch(e); onSubmit(); }}
                  className="max-w-[11rem] shrink-0 truncate whitespace-nowrap rounded-full bg-white/[0.08] raised px-2.5 py-1 text-[12px] text-white/80 transition hover:-translate-y-0.5 hover:border-accent hover:text-white sm:max-w-[14rem] sm:py-0.5 sm:text-[12.5px]">{e}</button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

/** "Browse by category" with every category and its count; `chosen` "" is All. */
export function CategoryChips({ cats, total, chosen, onChoose }: { cats: [string, { name: string; n: number }][]; total: number; chosen: string; onChoose: (id: string) => void }) {
  if (!cats.length) return null;
  return (
    <nav aria-label="Categories" className="flex flex-col">

      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none] sm:flex-wrap">
        <li className="shrink-0"><Chip on={!chosen} label="All" n={total} onClick={() => onChoose("")} /></li>
        {cats.map(([id, c]) => <li key={id} className="shrink-0"><Chip on={chosen === id} label={c.name} n={c.n} onClick={() => onChoose(id)} /></li>)}
      </ul>
    </nav>
  );
}

function Chip({ on, label, n, onClick }: { on: boolean; label: string; n: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${on ? "border-brand bg-brand text-white" : "border-dotted border-line-strong bg-white text-ink-soft hover:border-brand hover:text-brand"}`}>
      {label}<span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/20" : "bg-page"}`}>{n}</span>
    </button>
  );
}

/** Categories present in the items, with their counts, most first. */
export function countCategories(items: { primaryCategory: { id: string; name: string } | null }[]) {
  const m = new Map<string, { name: string; n: number }>();
  for (const i of items) if (i.primaryCategory) m.set(i.primaryCategory.id, { name: i.primaryCategory.name, n: (m.get(i.primaryCategory.id)?.n ?? 0) + 1 });
  return [...m].sort((a, b) => b[1].n - a[1].n || a[1].name.localeCompare(b[1].name));
}

export function SortSelect<T extends string>({ value, options, onChange }: { value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex items-center gap-2 text-sm text-ink-muted">
      <span aria-hidden className="hidden sm:inline">Sort by</span>
      <GlassSelect label="Sort by" value={value} onChange={(v) => onChange(v as T)} options={[...options]} panelClassName="right-0 left-auto"
        className="h-11 min-w-[11rem] rounded-lg border border-line bg-white px-3 text-sm font-semibold text-heading hover:border-brand" />
    </div>
  );
}

export function Pager({ current, pages, goTo }: { current: number; pages: number; goTo: (n: number) => void }) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-1.5 pt-2">
      <PageButton disabled={current === 1} onClick={() => goTo(current - 1)} label="Previous page"><ChevronLeft className="h-4 w-4" /></PageButton>
      {Array.from({ length: pages }, (_, n) => n + 1).map((n) => (
        <button key={n} type="button" onClick={() => goTo(n)} aria-current={n === current ? "page" : undefined}
          className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-semibold ${n === current ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-soft hover:border-brand hover:text-brand"}`}>{n}</button>
      ))}
      <PageButton disabled={current === pages} onClick={() => goTo(current + 1)} label="Next page"><ChevronRight className="h-4 w-4" /></PageButton>
    </nav>
  );
}

function PageButton({ disabled, onClick, label, children }: { disabled: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink-soft hover:border-brand hover:text-brand disabled:pointer-events-none disabled:text-line-strong">
      {children}
    </button>
  );
}

/** Keeps the address bar in step with the search (no reload, no new history entries). */
export function syncAddress(path: string, state: { q: string; category: string; sort: string; defaultSort: string; page: number; type?: string }) {
  const p = new URLSearchParams();
  if (state.q.trim()) p.set("q", state.q.trim());
  if (state.category) p.set("category", state.category);
  if (state.type) p.set("type", state.type);
  if (state.sort !== state.defaultSort) p.set("sort", state.sort);
  if (state.page > 1) p.set("page", String(state.page));
  const s = p.toString();
  window.history.replaceState(null, "", `${path}${s ? `?${s}` : ""}`);
}

/**
 * The funding page's hero (client, 7 Dec 2026, from a SaaS education page they liked): a soft peach
 * glow that warms to the brand orange, a large centred headline in dark type, glassy pill tabs, one
 * pill search bar with the fund type, and the funders' names underneath like a row of partner logos.
 * The colours are the site's own: the accent orange, cream and the navy for the button.
 */
function WarmHero({ title, intro, tabs, active, q, onSearch, onSubmit, hint, label, filter, trust }: {
  title: React.ReactNode; intro: string; tabs?: [string, string][]; active?: string; q: string;
  onSearch: (v: string) => void; onSubmit: () => void; hint: string; label: string;
  filter?: { label: string; any: string; value: string; options: string[]; onChange: (v: string) => void };
  trust: string[];
}) {
  return (
    <header className="under-header warm-hero relative isolate z-40 overflow-x-clip text-heading">
      <div className="hero-rise container-site flex flex-col items-center gap-4 pb-10 pt-8 text-center sm:gap-5 sm:pb-14 sm:pt-12 lg:pb-16 lg:pt-14">
        {tabs ? (
          <nav aria-label="Sections" className="max-w-full overflow-x-auto [scrollbar-width:none]">
            <div className="inline-flex gap-0.5 rounded-full bg-white/55 p-1 ring-1 ring-white/70 backdrop-blur">
              {tabs.map(([href, text]) => (
                <Link key={href} href={href} aria-current={href === active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] ${href === active ? "bg-white font-semibold text-heading shadow-sm hover:text-heading" : "font-medium text-heading/70 hover:bg-white/60 hover:text-heading"}`}>{text}</Link>
              ))}
            </div>
          </nav>
        ) : null}
        <h1 className="warm-title max-w-4xl font-display text-heading">{title}</h1>
        <p className="max-w-xl text-[14px] leading-relaxed text-heading/75 sm:text-[16px]">{intro}</p>
        <form role="search" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
          className="mt-2 grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] gap-1 rounded-[26px] bg-white/90 p-1.5 text-left shadow-[0_24px_60px_-24px_rgba(150,60,0,0.55)] ring-1 ring-white backdrop-blur sm:flex sm:items-center sm:gap-0 sm:rounded-full">
          <div className="relative min-w-0 sm:flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
            <input type="search" value={q} onChange={(e) => onSearch(e.target.value)} placeholder={hint} aria-label={label}
              className="h-11 w-full rounded-full bg-transparent pl-12 pr-10 text-[14px] text-heading outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden" />
            {q ? (
              <button type="button" onClick={() => onSearch("")} aria-label="Clear the search" className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-page hover:text-heading">
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          {filter ? (
            <div className="relative rounded-full bg-page sm:w-48 sm:border-l sm:border-line sm:bg-transparent">
              <GlassSelect label={filter.label} value={filter.value} onChange={filter.onChange} className="h-11 rounded-full px-4 text-[13px] font-semibold text-heading" icon={<LayoutGrid className="h-4 w-4 text-accent-dark" />}
                options={[{ value: "", label: filter.any }, ...filter.options.map((o) => ({ value: o, label: o }))]} />
            </div>
          ) : null}
          <button className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-6 text-[14px] font-semibold text-white transition-colors hover:bg-brand sm:ml-1">
            <Search aria-hidden className="h-4 w-4" />Search
          </button>
        </form>
      </div>
      {trust.length ? (
        <div className="container-site flex flex-col items-center gap-3 pb-7 sm:pb-9">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-heading/50">Funds from</p>
          <ul className="flex max-w-4xl flex-wrap items-center justify-center gap-x-7 gap-y-2.5 sm:gap-x-10">
            {trust.map((t) => <li key={t} className="max-w-[19rem] truncate font-display text-[15px] font-extrabold tracking-tight text-heading/55 sm:text-[17px]">{t}</li>)}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
