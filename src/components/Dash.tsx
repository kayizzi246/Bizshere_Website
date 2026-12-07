import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";

/**
 * Dashboard parts (redesign, 7 Dec 2026, from the client's "Promage" reference): warm rounded cards
 * on a warm canvas, round coloured icons on the figures, pill-shaped statuses, progress rings and a
 * half-circle gauge. Used by the admin dashboard, the supplier and expert dashboards and My account.
 * The brand blue stays the main colour (client: "maintain the current primary color").
 *
 * Everything is drawn on the server with plain SVG and theme colours, so it reads the same in the
 * admin's light and dark modes.
 */

/** Round icon colours for figures, in the order the reference uses them. */
export const DOT = {
  violet: "bg-[#B98AE0] text-white",
  orange: "bg-accent text-white",
  blue: "bg-brand text-white",
  amber: "bg-[#E9B949] text-white",
  green: "bg-[#2DA44E] text-white",
} as const;
export type DotTone = keyof typeof DOT;

/** A warm rounded card. `title` and `action` make its header row. */
export function DashPanel({ title, note, action, className = "", children, id }: {
  title?: React.ReactNode; note?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode; id?: string;
}) {
  return (
    <section id={id} className={`flex min-w-0 scroll-mt-24 flex-col gap-4 rounded-[20px] bg-panel p-4 sm:p-5 lg:p-5 ${className}`}>
      {title || action ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            {title ? <h2 className="dash-h2 font-display text-heading">{title}</h2> : null}
            {note ? <p className="text-[12.5px] text-ink-muted">{note}</p> : null}
          </div>
          {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** A white rounded pill, for "This month"-style labels and small actions in a card header. */
export function Pill({ href, children, external = false }: { href?: string; children: React.ReactNode; external?: boolean }) {
  const cls = "inline-flex h-10 items-center gap-1.5 rounded-full bg-surface px-4 text-[13px] font-medium text-heading";
  return href
    ? <Link href={href} target={external ? "_blank" : undefined} className={`${cls} hover:text-brand`}>{children}</Link>
    : <span className={cls}>{children}</span>;
}

/**
 * One figure: a round coloured icon, its name, the figure large, an optional "/ out of", and one
 * line underneath: a trend arrow with the change, or a plain note.
 */
export function StatCard({ href, Icon, tone, label, value, of, trend = null, foot, warn = false }: {
  href?: string; Icon: LucideIcon; tone: DotTone; label: string; value: React.ReactNode; of?: React.ReactNode;
  trend?: number | null; foot?: string; warn?: boolean;
}) {
  const up = (trend ?? 0) >= 0;
  const body = (
    <>
      <span className={`flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14 ${DOT[tone]}`}><Icon aria-hidden className="h-5 w-5 sm:h-6 sm:w-6" /></span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-[13.5px] text-ink-muted">{label}</span>
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="nums truncate font-display text-[26px] font-semibold leading-none tracking-tight text-heading sm:text-[30px]">{value}</span>
          {of !== undefined ? <span className="nums shrink-0 text-[15px] font-medium text-heading/80">/{of}</span> : null}
        </span>
      </span>
      {trend !== null ? (
        <span className="flex items-center gap-1.5 text-[12px] text-ink">
          {up ? <ArrowUpRight aria-hidden className="h-4 w-4 text-[#1A7F37]" /> : <ArrowDownRight aria-hidden className="h-4 w-4 text-bad-fg" />}
          {Math.abs(trend)}% {up ? "increase" : "decrease"} from last month
        </span>
      ) : foot ? (
        <span className={`truncate text-[12px] ${warn ? "font-semibold text-warn-fg" : "text-ink-soft"}`}>{foot}</span>
      ) : null}
    </>
  );
  const cls = "flex min-w-0 flex-col gap-4 rounded-[20px] bg-panel p-4 text-ink sm:gap-5 sm:p-5";
  return href ? <Link href={href} className={`${cls} transition hover:-translate-y-0.5 hover:text-ink hover:ring-2 hover:ring-brand/30`}>{body}</Link> : <div className={cls}>{body}</div>;
}

const PILL = {
  green: "bg-[#DAFBE1] text-[#1A7F37] [.theme-dark_&]:bg-[#12361F] [.theme-dark_&]:text-[#6FDD8B]",
  amber: "bg-[#FFF1C2] text-[#9A6700] [.theme-dark_&]:bg-[#3B2E0A] [.theme-dark_&]:text-[#F2CC60]",
  red: "bg-[#FFE2E0] text-[#CF222E] [.theme-dark_&]:bg-[#4A1C18] [.theme-dark_&]:text-[#FFA198]",
  orange: "bg-accent-tint text-accent-dark",
  blue: "bg-brand-tint text-brand-dark",
  grey: "bg-page text-ink-soft",
} as const;
export type PillTone = keyof typeof PILL;

/** A soft status pill (Completed, Delayed, At risk…). */
export function StatusPill({ tone, children }: { tone: PillTone; children: React.ReactNode }) {
  return <span className={`inline-flex h-7 w-fit shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[12.5px] font-medium ${PILL[tone]}`}>{children}</span>;
}

/** A small ring with the percentage inside. Green at 100%, blue from half, orange below, red under a quarter. */
export function ProgressRing({ value, size = 44 }: { value: number; size?: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const r = size / 2 - 3.5;
  const c = 2 * Math.PI * r;
  const color = pct >= 100 ? "#2DA44E" : pct >= 50 ? "#0969da" : pct >= 25 ? "#F28C28" : "#CF222E";
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${pct}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3.5} className="stroke-line" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3.5} stroke={color} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <span className="nums absolute text-[10px] font-semibold text-heading">{pct}%</span>
    </span>
  );
}

/**
 * The half-circle gauge: tick marks round the outside, a grey track, and the share done drawn in
 * blue from the left, with the percentage and a word in the middle.
 */
export function Gauge({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const W = 300, cx = 150, cy = 150, r = 112;
  // An arc from the left end of the half circle, `p` (0–1) of the way round.
  const at = (p: number, rad: number) => {
    const a = Math.PI * (1 - p);
    return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)] as const;
  };
  const arc = (p: number) => {
    const [x0, y0] = at(0, r);
    const [x1, y1] = at(Math.max(p, 0.0001), r);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const ticks = Array.from({ length: 51 }, (_, i) => i / 50);
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <svg viewBox={`0 0 ${W} 170`} className="w-full" role="img" aria-label={`${pct}% ${label}`}>
        <defs>
          <linearGradient id="gauge-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#54aeff" />
            <stop offset="100%" stopColor="#0969da" />
          </linearGradient>
        </defs>
        {ticks.map((p) => {
          const [x0, y0] = at(p, 128);
          const [x1, y1] = at(p, p * 100 % 25 === 0 ? 140 : 136);
          return <line key={p} x1={x0} y1={y0} x2={x1} y2={y1} strokeWidth={1.2} className="stroke-ink-muted/50" />;
        })}
        {[0, 25, 50, 75, 100].map((n) => {
          const [x, y] = at(n / 100, 148);
          return <text key={n} x={x} y={y + 4} textAnchor={n === 0 ? "end" : n === 100 ? "start" : "middle"} className="fill-ink-muted text-[10px]">{n}</text>;
        })}
        <path d={arc(1)} fill="none" strokeWidth={16} strokeLinecap="round" className="stroke-line" />
        {pct > 0 ? <path d={arc(pct / 100)} fill="none" stroke="url(#gauge-fill)" strokeWidth={16} strokeLinecap="round" /> : null}
      </svg>
      <div className="absolute inset-x-0 bottom-3 flex flex-col items-center">
        <span className="nums font-display text-[34px] font-semibold leading-none tracking-tight text-heading">{pct}%</span>
        <span className="mt-1 text-[13px] text-ink-muted">{label}</span>
      </div>
    </div>
  );
}

/**
 * Columns of circles, one column per day (or person): as many outlined circles as the value, scaled
 * to fit, topped by a filled circle with the number. The busiest column is filled in the brand blue.
 */
export function DotColumns({ data, max = 7 }: { data: { label: string; value: number }[]; max?: number }) {
  const peak = Math.max(1, ...data.map((d) => d.value));
  const scale = peak > max ? max / peak : 1;
  return (
    <div className="flex items-end justify-between gap-1 pt-2" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
      {data.map((d) => {
        const rings = d.value ? Math.max(0, Math.round(d.value * scale) - 1) : 0;
        const top = d.value === peak && d.value > 0 ? "bg-brand text-white" : "bg-heading text-surface";
        return (
          <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span className={`nums flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-semibold sm:h-10 sm:w-10 ${top}`}>{String(d.value).padStart(2, "0")}</span>
            {Array.from({ length: rings }, (_, i) => <span key={i} className="h-9 w-9 rounded-full border-[1.5px] border-heading/70 sm:h-10 sm:w-10" />)}
            <span className="mt-1 truncate text-[12px] text-ink-muted">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
