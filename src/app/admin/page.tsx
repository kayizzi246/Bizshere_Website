import Link from "next/link";
import type { ContentType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { staffAccess } from "@/lib/access";
import { areaLabel, contentArea } from "@/lib/admin-areas";
import { date, money } from "@/lib/format";
import { ADMIN_DIRECTORIES } from "@/lib/content-fields";
import { DIRECTORIES as SITE_DIRECTORIES } from "@/config/directories";
import { customerOf, listPayments, METHOD_LABEL, STATUS_LABEL } from "@/lib/admin-payments";
import { Icon } from "@/components/Icon";
import { waitingPartners } from "@/lib/partners";
import type { Point } from "@/components/AreaChart";
import { MoneyChart } from "@/components/MoneyChart";
import { DashPanel, DotColumns, Gauge, Pill, ProgressRing, StatCard, StatusPill, type PillTone } from "@/components/Dash";
import { DashTabs } from "@/components/DashTabs";
import { BarChart3, Inbox, RefreshCw, Users } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin dashboard" };

// "How do I…?": the common jobs as short numbered directions, each with one button that starts it,
// and the area each needs. Written for someone doing it for the first time.
const GUIDES: { title: string; steps: string[]; href: string; start: string; area: string }[] = [
  { title: "Add a supplier and their products", area: contentArea("SUPPLIER"), href: "/admin/content/new?type=SUPPLIER", start: "Add a supplier",
    steps: ["Type the business name and what they sell.", "Add their phone and a photo.", "List their products under \"Products they sell\".", "Press Save. They are live on the website straight away."] },
  { title: "Let a supplier manage their own page", area: "suppliers", href: "/admin/supplier-logins", start: "Open supplier logins",
    steps: ["Choose the supplier and type their phone number.", "We text them a PIN.", "They sign in and add their own products.", "You approve each product under Supplier products."] },
  { title: "Approve what suppliers and experts send", area: "suppliers", href: "/admin/seller-products", start: "Open supplier products",
    steps: ["Open Supplier products.", "Look at the name, photo and price.", "Press Approve to show it, or Hide if it is wrong."] },
  { title: "Add a business idea", area: contentArea("BUSINESS_IDEA"), href: "/admin/content/new?type=BUSINESS_IDEA", start: "Add a business idea",
    steps: ["Type the name, a short brief and choose a category.", "Fill in the main details: capital, requirements, location.", "Add a picture.", "Press Save, then add the start-up budget on its page."] },
  { title: "Add many at once from a spreadsheet", area: contentArea("BUSINESS_IDEA"), href: "/admin/import", start: "Open the importer",
    steps: ["Choose what you are importing, then download the template.", "Fill a row for each one and save the sheet.", "Choose the file and check what was read.", "Press Save. They arrive as drafts, ready to publish."] },
  { title: "Add a funding source", area: contentArea("FUNDING_PROGRAMME"), href: "/admin/content/new?type=FUNDING_PROGRAMME", start: "Add a funding source",
    steps: ["Type the fund name and choose the fund type (loan, grant…).", "Type the amounts as plain numbers; the currency can be UGX or USD.", "Add the funder's phone and website.", "Press Save."] },
  { title: "Update today's market prices", area: "prices", href: "/admin/prices", start: "Open market prices",
    steps: ["Choose the product and the market.", "Type the price and the unit.", "Press Add. It shows on the website at once."] },
  { title: "Check a payment or a member", area: "payments", href: "/admin/payments", start: "Open payments",
    steps: ["Open Payments.", "Search by name or phone.", "Green means paid; orange means still waiting."] },
  { title: "Add someone to the admin team", area: "__super", href: "/admin/team", start: "Open the admin team",
    steps: ["Type their name and phone number.", "Choose Everything, or tap what they may manage.", "Press Add to the team. They get a text to sign in."] },
  { title: "Change the WhatsApp number and contact details", area: "homepage", href: "/admin/settings", start: "Open contact details",
    steps: ["Open Contact details.", "Type the new number, email or address.", "Press Save. The website updates at once."] },
];


/**
 * Dashboard. Redesigned 7 Dec 2026 from the client's "Promage" reference (earlier versions 11, 17 and
 * 18 Nov 2026), keeping the brand blue as the main colour:
 *
 * 1. "Overview": the four figures as cards with a round coloured icon and the change on last month.
 * 2. "Your website": every directory as a table row (published, drafts, a status pill, a progress
 *    ring for the share that is live, and Add / Manage / View), beside "Overall progress", a gauge of
 *    how much of the content is live.
 * 3. "Today": tabs for what is waiting, the latest payments and the "How do I…?" directions, beside
 *    "New this week", a column of circles per day for the content added.
 * 4. "Money received": the last 30 days, day by day.
 *
 * Only theme colours are used, so it reads the same in light and dark mode. Sub-admins see only their
 * own areas.
 */
export default async function AdminDashboard({ searchParams }: { searchParams: { denied?: string } }) {
  const user = await staffAccess();
  const can = user.can;
  const myTypes = ADMIN_DIRECTORIES.filter((d) => can(contentArea(d.type)));
  const canContent = myTypes.length > 0;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const threeDaysAgo = new Date(now.getTime() - 3 * 86_400_000);
  const thirtyDaysAgo = new Date(now.getTime() - 29 * 86_400_000);
  thirtyDaysAgo.setHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date(now.getTime() - 6 * 86_400_000);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [pending, oldPending, overdue, members, revenue, payments, closedOpenRounds, stalePrices, expiringQuotes, failedPayments, pendingPayments, corrections, byType, newPartners, waitingProducts, newLeads, lastMonthRevenue, newMembers, lastMonthMembers, paidDays, addedThisWeek] = await Promise.all([
    prisma.submission.count({ where: { status: "PENDING" } }),
    prisma.submission.count({ where: { status: "PENDING", createdAt: { lt: threeDaysAgo } } }),
    prisma.contentItem.count({ where: { publicationStatus: "PUBLISHED", nextReviewDueAt: { lt: now } } }),
    prisma.subscription.count({ where: { status: "ACTIVE", userId: { not: null }, plan: { audience: "MEMBER", code: { not: "free" } } } }),
    prisma.payment.aggregate({ _sum: { amount: true }, _count: true, where: { status: "SUCCEEDED", paidAt: { gte: monthStart } } }),
    listPayments({}, 6),
    prisma.applicationRound.count({ where: { status: "OPEN", closesAt: { lt: now }, isRolling: false } }),
    prisma.priceObservation.count({ where: { status: "PUBLISHED", observedAt: { lt: new Date(now.getTime() - 30 * 86_400_000) } } }),
    prisma.supplierOffer.count({ where: { status: "PUBLISHED", validUntil: { gte: now, lt: new Date(now.getTime() + 7 * 86_400_000) } } }),
    prisma.payment.count({ where: { status: "FAILED", createdAt: { gte: monthStart } } }),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.correctionReport.count({ where: { status: "PENDING" } }),
    prisma.contentItem.groupBy({ by: ["contentType", "publicationStatus"], _count: { _all: true } }),
    waitingPartners(),
    prisma.supplierProductListing.count({ where: { status: "IN_REVIEW" } }),
    prisma.lead.count({ where: { status: "NEW" } }).catch(() => 0),
    // The same days last month, up to today's date, so "up or down" compares like with like
    // rather than a full month against a few days of this one.
    prisma.payment.aggregate({ _sum: { amount: true }, _count: true, where: { status: "SUCCEEDED", paidAt: { gte: lastMonthStart, lt: new Date(lastMonthStart.getFullYear(), lastMonthStart.getMonth(), now.getDate()) } } }),
    prisma.subscription.count({ where: { startedAt: { gte: monthStart }, userId: { not: null }, plan: { audience: "MEMBER", code: { not: "free" } } } }),
    prisma.subscription.count({ where: { startedAt: { gte: lastMonthStart, lt: monthStart }, userId: { not: null }, plan: { audience: "MEMBER", code: { not: "free" } } } }),
    // Every payment taken in the last 30 days, for the chart. Only the amount and the day are read.
    prisma.payment.findMany({ where: { status: "SUCCEEDED", paidAt: { gte: thirtyDaysAgo } }, select: { amount: true, paidAt: true } }),
    // Content added in the last 7 days, in the directories this person manages, for "New this week".
    canContent ? prisma.contentItem.findMany({ where: { createdAt: { gte: sevenDaysAgo }, contentType: { in: myTypes.map((d) => d.type as ContentType) } }, select: { createdAt: true } }) : Promise.resolve([] as { createdAt: Date }[]),
  ]);
  const countOf = (type: string, status?: string) => byType.filter((r) => r.contentType === type && (!status || r.publicationStatus === status)).reduce((n, r) => n + r._count._all, 0);
  const iconOf = (type: string) => SITE_DIRECTORIES.find((d) => d.type === type)?.icon ?? (type === "INVESTMENT_OPPORTUNITY" ? "opportunity" : "link");
  const hour = Number(now.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Kampala" }));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const attention = ([
    newLeads && can("leads") ? { href: "/admin/leads", text: `${newLeads} lead${newLeads === 1 ? "" : "s"} waiting for a call back`, tone: "warn" } : null,
    newPartners && can("suppliers") ? { href: "/admin/partners", text: `${newPartners} new supplier${newPartners === 1 ? "" : "s"} or expert${newPartners === 1 ? "" : "s"} paid and waiting for approval`, tone: "warn" } : null,
    waitingProducts && can("suppliers") ? { href: "/admin/seller-products", text: `${waitingProducts} supplier product${waitingProducts === 1 ? "" : "s"} waiting for approval`, tone: "info" } : null,
    pending && can("review") ? { href: "/admin/review", text: `${pending} item${pending === 1 ? "" : "s"} waiting for review${oldPending ? ` (${oldPending} older than 3 days)` : ""}`, tone: oldPending ? "warn" : "info" } : null,
    corrections && can("corrections") ? { href: "/admin/corrections", text: `${corrections} reported mistake${corrections === 1 ? "" : "s"} to check`, tone: "info" } : null,
    pendingPayments && can("payments") ? { href: "/admin/payments?status=PENDING", text: `${pendingPayments} payment${pendingPayments === 1 ? "" : "s"} waiting to confirm`, tone: "warn" } : null,
    failedPayments && can("payments") ? { href: "/admin/payments/checks", text: `${failedPayments} failed payment${failedPayments === 1 ? "" : "s"} this month — see why`, tone: "bad" } : null,
    overdue && canContent ? { href: "/admin/content?fresh=over", text: `${overdue} page${overdue === 1 ? "" : "s"} overdue for re-review`, tone: "warn" } : null,
    closedOpenRounds && can(contentArea("FUNDING_PROGRAMME")) ? { href: "/admin/content?type=FUNDING_PROGRAMME", text: `${closedOpenRounds} funding round${closedOpenRounds === 1 ? "" : "s"} past closing but still open`, tone: "bad" } : null,
    stalePrices && can("prices") ? { href: "/admin/prices", text: `${stalePrices} market price${stalePrices === 1 ? "" : "s"} older than 30 days`, tone: "warn" } : null,
    expiringQuotes && can(contentArea("MACHINE")) ? { href: "/admin/content?type=MACHINE", text: `${expiringQuotes} supplier quote${expiringQuotes === 1 ? "" : "s"} expire this week`, tone: "warn" } : null,
  ] as ({ href: string; text: string; tone: string } | null | 0)[]).filter((x): x is { href: string; text: string; tone: string } => Boolean(x));
  const guides = GUIDES.filter((g) => (g.area === "__super" ? user.superAdmin : can(g.area)));
  // Where each directory is on the public website
  const siteHref = (type: string) => SITE_DIRECTORIES.find((d) => d.type === type)?.href ?? (type === "INVESTMENT_OPPORTUNITY" ? "/opportunities" : "/");
  /** Up or down against the same days last month, as a whole percentage. Null when there is nothing to compare with. */
  const trendOf = (nowValue: number, before: number) => (before > 0 ? Math.round(((nowValue - before) / before) * 100) : null);
  const revenueTrend = trendOf(Number(revenue._sum.amount ?? 0), Number(lastMonthRevenue._sum.amount ?? 0));
  const membersTrend = trendOf(newMembers, lastMonthMembers);

  // One point per day for the last 30 days, including the days nothing came in: a gap in the line
  // would read as "we did not look", not as "nobody paid".
  const dayKey = (d: Date) => d.toISOString().slice(0, 10);
  const takings = new Map<string, number>();
  for (const p of paidDays) if (p.paidAt) takings.set(dayKey(p.paidAt), (takings.get(dayKey(p.paidAt)) ?? 0) + Number(p.amount));
  const chart: Point[] = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(thirtyDaysAgo.getTime() + i * 86_400_000);
    return { label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), value: takings.get(dayKey(d)) ?? 0 };
  });
  const chartTotal = chart.reduce((n, p) => n + p.value, 0);

  // "New this week": content added each of the last 7 days.
  const added = new Map<string, number>();
  for (const c of addedThisWeek) added.set(dayKey(c.createdAt), (added.get(dayKey(c.createdAt)) ?? 0) + 1);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sevenDaysAgo.getTime() + i * 86_400_000);
    return { label: d.toLocaleDateString("en-GB", { weekday: "short" }), value: added.get(dayKey(d)) ?? 0 };
  });
  const weekTotal = week.reduce((n, d) => n + d.value, 0);

  // Each directory's numbers, for the table and the gauge. Archived items are left out of both.
  const rows = myTypes.map((d) => {
    const live = countOf(d.type, "PUBLISHED");
    const drafts = countOf(d.type, "DRAFT") + countOf(d.type, "IN_REVIEW");
    return { type: d.type, title: SITE_DIRECTORIES.find((x) => x.type === d.type)?.title ?? d.label, live, drafts, pct: live + drafts ? (live / (live + drafts)) * 100 : 0 };
  });
  const allLive = rows.reduce((n, r) => n + r.live, 0);
  const allDrafts = rows.reduce((n, r) => n + r.drafts, 0);
  const allItems = allLive + allDrafts;

  const kpis = [
    can("payments") ? <StatCard key="revenue" href="/admin/payments" Icon={BarChart3} tone="violet" label="Revenue this month" value={money(revenue._sum.amount ?? 0)} trend={revenueTrend}
      foot={`${revenue._count} payment${revenue._count === 1 ? "" : "s"} so far`} /> : null,
    can("users") ? <StatCard key="members" href="/admin/users?tab=member" Icon={Users} tone="orange" label="Paying members" value={members} trend={membersTrend}
      foot={`${newMembers} joined this month`} /> : null,
    can("review") ? <StatCard key="review" href="/admin/review" Icon={Inbox} tone="blue" label="Waiting for review" value={pending}
      foot={oldPending ? `${oldPending} older than 3 days` : pending ? "All seen in the last 3 days" : "Nothing waiting"} warn={oldPending > 0} /> : null,
    canContent ? <StatCard key="due" href="/admin/content?fresh=over" Icon={RefreshCw} tone="amber" label="Need re-review" value={overdue} of={allLive}
      foot={overdue ? "Past their review date" : "Every page is in date"} warn={overdue > 0} /> : null,
  ].filter(Boolean);

  const TONE: Record<string, { pill: PillTone; word: string; ring: string }> = {
    info: { pill: "blue", word: "To check", ring: "border-brand" },
    warn: { pill: "amber", word: "Waiting", ring: "border-[#D4A72C]" },
    bad: { pill: "red", word: "Urgent", ring: "border-bad-fg" },
  };

  const todo = attention.length === 0 ? (
    <p className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-[13px] text-ink">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Icon name="check" className="h-4 w-4" /></span>
      All clear. Nothing is waiting for you.
    </p>
  ) : (
    <ul className="flex flex-col">
      {attention.map((a) => (
        <li key={a.href + a.text}>
          <Link href={a.href} className="group flex items-center gap-3 rounded-xl px-1 py-2.5 text-ink hover:bg-surface/70 hover:text-ink">
            <span className={`h-[22px] w-[22px] shrink-0 rounded-full border-2 bg-surface ${TONE[a.tone].ring}`} />
            <span className="min-w-0 flex-1 text-[14px]">{a.text}</span>
            <StatusPill tone={TONE[a.tone].pill}>{TONE[a.tone].word}</StatusPill>
            <span className="hidden w-14 shrink-0 text-right text-[13px] font-semibold text-brand group-hover:text-brand-dark sm:inline">Open →</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  const latest = payments.length === 0 ? (
    <p className="rounded-2xl bg-surface p-5 text-center text-[13px] text-ink-muted">No payments yet. They appear here as soon as members pay on the site.</p>
  ) : (
    <div className="flex flex-col gap-1">
      <ul className="flex flex-col">
        {payments.map((p) => {
          const c = customerOf(p);
          return (
            <li key={p.id} className="flex items-center gap-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-[11.5px] font-bold text-heading">{c.name.slice(0, 2).toUpperCase()}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14px] text-ink">{c.name}</span>
                <span className="truncate text-[12px] text-ink-muted">{p.subscription.plan.name} · {METHOD_LABEL[p.method]} · {date(p.paidAt ?? p.createdAt)}</span>
              </span>
              <span className="nums shrink-0 text-[13.5px] font-semibold text-heading">{money(p.amount, p.currency)}</span>
              <StatusPill tone={PAY_TONE[p.status] ?? "grey"}>{STATUS_LABEL[p.status]}</StatusPill>
            </li>
          );
        })}
      </ul>
      <Link href="/admin/payments" className="w-fit text-[13px] font-semibold">View all payments →</Link>
    </div>
  );

  const help = (
    <div className="grid gap-2 lg:grid-cols-2">
      {guides.map((g) => (
        <details key={g.title} className="group/guide rounded-2xl bg-surface [&>summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2.5 p-3 text-[13.5px] font-medium text-ink hover:text-brand">{g.title}<span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-panel text-ink-muted transition-transform group-open/guide:rotate-45">+</span></summary>
          <div className="flex flex-col gap-3 px-3 pb-3">
            <ol className="flex flex-col gap-1.5">
              {g.steps.map((t, n) => (
                <li key={t} className="flex items-start gap-2 text-[12.5px] text-ink-soft"><span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[10.5px] font-bold text-brand-dark">{n + 1}</span>{t}</li>
              ))}
            </ol>
            <Link href={g.href} className="inline-flex h-9 w-fit items-center rounded-full bg-brand px-4 text-[12.5px] font-semibold text-white hover:bg-brand-dark hover:text-white">{g.start} →</Link>
          </div>
        </details>
      ))}
    </div>
  );

  const tabs = [
    { key: "todo", label: "To do", count: attention.length, panel: todo },
    ...(can("payments") ? [{ key: "payments", label: "Payments", count: payments.length, panel: latest }] : []),
    ...(guides.length ? [{ key: "help", label: "How do I…?", count: guides.length, panel: help }] : []),
  ];

  return (
    <>
      {/* Title, greeting and the way to the website */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="dash-title font-display text-heading">Dashboard</h1>
          <p className="text-[13px] text-ink-muted">{greeting}, {user.name?.split(" ")[0] ?? "there"}. {date(now)}.</p>
        </div>
        <Pill href="/" external><Icon name="external" className="h-4 w-4" />Open the website</Pill>
      </div>
      {searchParams.denied ? <p role="alert" className="rounded-2xl bg-warn-bg px-4 py-3 text-[13px] font-semibold text-warn-fg">You don&apos;t have access to {searchParams.denied.startsWith("content") ? "that directory" : areaLabel(searchParams.denied)}. Ask the super admin to add it to your areas.</p> : null}
      {!user.superAdmin ? <p className="-mt-2 text-[12.5px] text-ink-muted">Your areas: {[...user.areas].map(areaLabel).join(", ") || "none yet. Ask the super admin to give you some."}</p> : null}

      {/* Phones only: the top bar's search is hidden at this width */}
      {canContent ? <form action="/admin/content" role="search" className="-mt-1 flex h-11 w-full items-center gap-2.5 rounded-full bg-surface px-4 sm:hidden">
        <Icon name="search" className="h-4 w-4 shrink-0 text-ink-muted" />
        <input name="q" type="search" placeholder="Search for anything…" aria-label="Search content" className="w-full bg-transparent text-ink outline-none" />
      </form> : null}

      {/* ── 1. Overview ── */}
      {kpis.length ? (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="dash-h2-lg font-display text-heading">Overview</h2>
            <Pill><Icon name="calendar" className="h-4 w-4 text-ink-muted" />This month</Pill>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">{kpis}</div>
        </section>
      ) : null}

      {/* ── 2. Every part of the website, and how much of it is live ── */}
      {canContent || can("prices") ? (
        <div className={`grid grid-cols-1 gap-4 lg:gap-6 ${canContent ? "xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]" : ""}`}>
          <DashPanel title="Your website" note="Each row is one part of the website: add to it, manage it, or see it as visitors do."
            action={canContent ? <Pill href="/admin/content">All content <span aria-hidden>→</span></Pill> : undefined}>
            {/* Phones: one card per part of the website, with everything the table row has */}
            <ul className="flex flex-col gap-2 sm:hidden">
              {rows.map((r) => (
                <li key={r.type} className="flex flex-col gap-3 rounded-2xl bg-surface p-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel text-brand"><Icon name={iconOf(r.type)} className="h-4 w-4" /></span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[14px] font-medium text-heading">{r.title}</span>
                      <span className="nums text-[12px] text-ink-muted">{r.live} on the website{r.drafts ? ` · ${r.drafts} draft${r.drafts === 1 ? "" : "s"}` : ""}</span>
                    </span>
                    <ProgressRing value={r.pct} size={40} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {r.live + r.drafts === 0 ? <StatusPill tone="grey">Empty</StatusPill> : r.drafts ? <StatusPill tone="amber">Has drafts</StatusPill> : <StatusPill tone="green">Up to date</StatusPill>}
                    <Link href={`/admin/content/new?type=${r.type}`} aria-label={`Add to ${r.title}`} className="ml-auto inline-flex h-9 items-center gap-1 rounded-full bg-brand px-3.5 text-[12.5px] font-semibold text-white hover:text-white"><Icon name="plus" className="h-3.5 w-3.5" />Add</Link>
                    <Link href={`/admin/content?type=${r.type}`} className="inline-flex h-9 items-center rounded-full bg-panel px-3.5 text-[12.5px] font-semibold text-ink">Manage</Link>
                  </div>
                </li>
              ))}
              {can("prices") ? (
                <li className="flex items-center gap-3 rounded-2xl bg-surface p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel text-brand"><Icon name="prices" className="h-4 w-4" /></span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1"><span className="text-[14px] font-medium text-heading">Market prices</span>{stalePrices ? <StatusPill tone="red">{stalePrices} out of date</StatusPill> : <StatusPill tone="green">Up to date</StatusPill>}</span>
                  <Link href="/admin/prices" className="inline-flex h-9 items-center rounded-full bg-brand px-3.5 text-[12.5px] font-semibold text-white hover:text-white">Update</Link>
                </li>
              ) : null}
            </ul>
            <div className="-mx-1 hidden overflow-x-auto px-1 sm:block">
              <table className="w-full min-w-[640px] text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-heading/10 text-[13.5px] text-heading">
                    <th className="pb-3 pr-3 font-semibold">Name</th>
                    <th className="pb-3 pr-3 font-semibold">On website</th>
                    <th className="pb-3 pr-3 font-semibold">Status</th>
                    <th className="pb-3 pr-3 text-center font-semibold">Live</th>
                    <th className="pb-3 text-right font-semibold"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.type} className="align-middle">
                      <td className="py-2.5 pr-3">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand"><Icon name={iconOf(r.type)} className="h-4 w-4" /></span>
                          <span className="truncate text-ink">{r.title}</span>
                        </span>
                      </td>
                      <td className="nums py-2.5 pr-3 text-ink">{r.live}{r.drafts ? <span className="text-ink-muted"> · {r.drafts} draft{r.drafts === 1 ? "" : "s"}</span> : null}</td>
                      <td className="py-2.5 pr-3">{r.live + r.drafts === 0 ? <StatusPill tone="grey">Empty</StatusPill> : r.drafts ? <StatusPill tone="amber">Has drafts</StatusPill> : <StatusPill tone="green">Up to date</StatusPill>}</td>
                      <td className="py-2.5 pr-3 text-center"><ProgressRing value={r.pct} /></td>
                      <td className="py-2.5">
                        <span className="flex items-center justify-end gap-1.5">
                          <Link href={`/admin/content/new?type=${r.type}`} aria-label={`Add to ${r.title}`} className="inline-flex h-8 items-center gap-1 rounded-full bg-brand px-3 text-[12.5px] font-semibold text-white hover:bg-brand-dark hover:text-white"><Icon name="plus" className="h-3.5 w-3.5" />Add</Link>
                          <Link href={`/admin/content?type=${r.type}`} className="inline-flex h-8 items-center rounded-full bg-surface px-3 text-[12.5px] font-semibold text-ink hover:text-brand">Manage</Link>
                          <Link href={siteHref(r.type)} target="_blank" className="inline-flex h-8 items-center px-1.5 text-[12.5px] font-semibold text-brand hover:text-brand-dark">View ↗</Link>
                        </span>
                      </td>
                    </tr>
                  ))}
                  {can("prices") ? (
                    <tr className="align-middle">
                      <td className="py-2.5 pr-3">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand"><Icon name="prices" className="h-4 w-4" /></span>
                          <span className="truncate text-ink">Market prices</span>
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-ink-muted">Updated daily</td>
                      <td className="py-2.5 pr-3">{stalePrices ? <StatusPill tone="red">{stalePrices} out of date</StatusPill> : <StatusPill tone="green">Up to date</StatusPill>}</td>
                      <td className="py-2.5 pr-3 text-center"><span className="text-ink-muted">—</span></td>
                      <td className="py-2.5">
                        <span className="flex items-center justify-end gap-1.5">
                          <Link href="/admin/prices" className="inline-flex h-8 items-center gap-1 rounded-full bg-brand px-3 text-[12.5px] font-semibold text-white hover:bg-brand-dark hover:text-white"><Icon name="plus" className="h-3.5 w-3.5" />Update</Link>
                          <Link href="/prices" target="_blank" className="inline-flex h-8 items-center px-1.5 text-[12.5px] font-semibold text-brand hover:text-brand-dark">View ↗</Link>
                        </span>
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </DashPanel>

          {canContent ? (
            <DashPanel title="Overall progress" action={<Pill href="/admin/content">All <span aria-hidden>→</span></Pill>}>
              <Gauge value={allItems ? (allLive / allItems) * 100 : 0} label="On the website" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {([
                  ["Total", allItems, "text-heading"],
                  ["Live", allLive, "text-[#1A7F37] [.theme-dark_&]:text-[#6FDD8B]"],
                  ["Drafts", allDrafts, "text-[#9A6700] [.theme-dark_&]:text-[#F2CC60]"],
                  ["Re-review", overdue, "text-accent-dark"],
                ] as const).map(([label, n, color]) => (
                  <span key={label} className="flex flex-col gap-0.5">
                    <span className={`nums font-display text-[26px] font-semibold leading-none tracking-tight ${color}`}>{n}</span>
                    <span className="text-[12.5px] text-ink-muted">{label}</span>
                  </span>
                ))}
              </div>
            </DashPanel>
          ) : null}
        </div>
      ) : null}

      {/* ── 3. Today: what is waiting, the latest payments and the directions; and the week's new content ── */}
      <div className={`grid grid-cols-1 gap-4 lg:gap-6 ${canContent ? "xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]" : ""}`}>
        <DashPanel title="Today" note={attention.length ? "These are waiting for you. Work from the top." : undefined}>
          <DashTabs tabs={tabs} />
        </DashPanel>
        {canContent ? (
          <DashPanel title="New this week" note={`${weekTotal} item${weekTotal === 1 ? "" : "s"} added in the last 7 days`}>
            <DotColumns data={week} />
          </DashPanel>
        ) : null}
      </div>

      {/* ── 4. The money coming in ── */}
      {can("payments") ? (
        <DashPanel title="Money received" note="The last 30 days, day by day. Only payments that went through."
          action={<span className="nums font-display text-[20px] font-semibold tracking-tight text-heading">{money(chartTotal)}</span>}>
          {chartTotal > 0 ? (
            <div className="rounded-2xl bg-surface p-3 pt-4"><MoneyChart points={chart} /></div>
          ) : (
            <p className="rounded-2xl bg-surface p-6 text-center text-[13px] text-ink-muted">No payments in the last 30 days yet. The chart fills in as members pay.</p>
          )}
        </DashPanel>
      ) : null}
    </>
  );
}

const PAY_TONE: Record<string, PillTone> = { SUCCEEDED: "green", PENDING: "amber", FAILED: "red", REFUNDED: "blue" };
