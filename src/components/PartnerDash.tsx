import Link from "next/link";
import { ExternalLink, type LucideIcon } from "lucide-react";
import { DOT, type DotTone } from "./Dash";

/**
 * The parts shared by the supplier dashboard (/supplier) and the expert dashboard (/expert).
 *
 * Redesigned 7 Dec 2026 from the client's "Promage" reference, like the admin dashboard: a warm canvas,
 * a large title row with who you are and the way to your public page, an "Overview" of figure cards
 * (round coloured icon, large number), "how it works" as three numbered steps, and warm rounded cards,
 * one job per card. The brand blue stays the main colour. (Before: a dark hero, 11 Nov 2026.)
 */

/** The title row and the figures: photo, name, the link to the public page, sign out, and the numbers. */
export function DashHero({ kind, name, sub, photo, Fallback, viewHref, signOut, stats }: {
  kind: string; name: string; sub?: string | null; photo?: string | null; Fallback: LucideIcon; viewHref: string; signOut: React.ReactNode;
  stats: { label: string; value: number; Icon: LucideIcon; tone: DotTone }[];
}) {
  return (
    <header className="container-site flex flex-col gap-5 pt-6 sm:pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface sm:h-[72px] sm:w-[72px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded or entered address */}
            {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <Fallback aria-hidden className="h-7 w-7 text-brand" />}
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-[12.5px] font-medium text-ink-muted">{kind}</span>
            <h1 className="dash-title truncate font-display text-heading">{name}</h1>
            {sub ? <span className="truncate text-[13.5px] text-ink-soft">{sub}</span> : null}
          </span>
        </div>
        <span className="flex flex-wrap items-center gap-2">
          <Link href={viewHref} data-open="" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-[13.5px] font-semibold text-white hover:bg-brand-dark hover:text-white"><ExternalLink aria-hidden className="h-4 w-4" />See my page</Link>
          {signOut}
        </span>
      </div>
      <div className="flex flex-col gap-4">
        <h2 className="dash-h2-lg font-display text-heading">Overview</h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-5">
          {stats.map(({ label, value, Icon, tone }) => (
            <li key={label} className="flex items-center gap-4 rounded-[20px] bg-panel p-4 sm:flex-col sm:items-start sm:gap-5 sm:p-5">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full sm:h-14 sm:w-14 ${DOT[tone]}`}><Icon aria-hidden className="h-5 w-5 sm:h-6 sm:w-6" /></span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-[13.5px] text-ink-muted">{label}</span>
                <span className="nums font-display text-[28px] font-semibold leading-none tracking-tight text-heading sm:text-[32px]">{value}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

/** "How it works": three short steps in a row, so nobody has to guess what happens after they press a button. */
export function DashSteps({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-3 lg:gap-5">
      {steps.map(([title, text], n) => (
        <li key={title} className="flex items-start gap-3 rounded-[20px] bg-panel p-4 sm:p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-display text-[13px] font-bold text-white">{n + 1}</span>
          <span className="flex flex-col gap-0.5"><span className="font-display text-[14px] font-semibold text-heading">{title}</span><span className="text-[12.5px] leading-snug text-ink-muted">{text}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** One job per card: a warm rounded card with its round icon, a title and one line that says what it is for. */
export function DashCard({ id, Icon, title, note, strong = false, children }: { id?: string; Icon: LucideIcon; title: string; note?: string; strong?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={`flex scroll-mt-24 flex-col gap-4 rounded-[20px] bg-panel p-5 sm:p-5 ${strong ? "ring-2 ring-brand/25" : ""}`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${strong ? "bg-brand text-white" : "bg-surface text-brand"}`}><Icon aria-hidden className="h-5 w-5" /></span>
        <span className="flex min-w-0 flex-col">
          <h2 className="dash-h2 font-display text-heading">{title}</h2>
          {note ? <span className="text-[12.5px] text-ink-muted">{note}</span> : null}
        </span>
      </div>
      {children}
    </section>
  );
}

/** The saved / error message at the top, large enough not to be missed. */
export function DashNotice({ ok, bad }: { ok?: string; bad?: string }) {
  if (!ok && !bad) return null;
  return bad
    ? <p role="alert" className="rounded-[20px] bg-bad-bg px-5 py-4 text-[14px] font-semibold text-bad-fg">{bad}</p>
    : <p role="status" className="rounded-[20px] bg-[#DAFBE1] px-5 py-4 text-[14px] font-semibold text-[#1A7F37]">✓ {ok}</p>;
}
