import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/access";
import { contentTypeLabel, date, itemHref, money } from "@/lib/format";
import { MembershipPanel } from "@/components/MembershipPanel";
import { GlassSelect } from "@/components/GlassSelect";
import { CopyLink } from "@/components/CopyLink";
import { inviteSummary } from "@/lib/referrals";
import { StatCard } from "@/components/Dash";
import { Bell, Heart, Search, TrendingUp } from "lucide-react";
import { watchList } from "@/lib/watches";
import { addToCollection, createCollection, deleteCollection, deleteSavedSearch, markAlertsRead, removeFromCollection, setDigest, setSearchAlert, stopWatchingProduct, toggleSave } from "@/app/actions/member";

export const dynamic = "force-dynamic";
export const metadata = { title: "My account" };

export default async function AccountPage() {
  const viewer = await getViewer();
  if (!viewer.userId) redirect("/login?callbackUrl=/account");
  const userId = viewer.userId;

  const [user, saved, collections, searches, alerts, calculations, supplierOf, payments, invite, watches] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { subscriptions: { where: { plan: { code: "member" } }, orderBy: { startedAt: "desc" }, take: 1 } } }),
    prisma.savedItem.findMany({ where: { userId }, include: { contentItem: true }, orderBy: { createdAt: "desc" } }),
    prisma.collection.findMany({ where: { userId }, include: { items: { include: { contentItem: true } } }, orderBy: { createdAt: "asc" } }),
    prisma.savedSearch.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.alert.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.toolCalculation.findMany({ where: { userId }, include: { toolVersion: { include: { tool: { include: { contentItem: true } } } } }, orderBy: { createdAt: "desc" }, take: 10 }),
    // Linked to a supplier by the team: show the way into the supplier portal.
    prisma.supplier.findFirst({ where: { organization: { members: { some: { userId } } } }, select: { contentItem: { select: { title: true } } } }),
    prisma.payment.findMany({ where: { subscription: { userId } }, orderBy: { createdAt: "desc" }, take: 10 }),
    // Their invite link and how it is doing (src/lib/referrals.ts), and the prices they watch.
    inviteSummary(userId),
    viewer.isMember ? watchList(userId) : [],
  ]);
  const sub = user.subscriptions[0] ?? null;
  const unread = alerts.filter((a) => !a.readAt).length;

  // Redesigned 7 Dec 2026 like the other dashboards (client reference "Promage"): a warm canvas, a large
  // title, an "Overview" of figure cards with round coloured icons, and warm rounded cards below.
  const initials = (user.name ?? "M").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="bg-canvas">
    <div className="container-site pad-body flex flex-col gap-5 lg:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand font-display text-[20px] font-semibold text-white">{initials}</span>
          <span className="flex min-w-0 flex-col gap-1">
            <h1 className="dash-title font-display text-heading">My account</h1>
            <span className="truncate text-[13.5px] text-ink-muted">{user.name} · {user.email ?? user.phone}</span>
          </span>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="dash-h2-lg font-display text-heading">Overview</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          <StatCard href="#alerts" Icon={Bell} tone="violet" label="Alerts" value={alerts.length} foot={unread ? `${unread} new` : "All read"} warn={unread > 0} />
          <StatCard href="#wishlist" Icon={Heart} tone="orange" label="Wishlist" value={saved.length} foot={`${collections.length} collection${collections.length === 1 ? "" : "s"}`} />
          <StatCard href="#searches" Icon={Search} tone="blue" label="Saved searches" value={searches.length} foot={`${searches.filter((s) => s.alert).length} with alerts on`} />
          <StatCard href={viewer.isMember ? "#watching" : "/membership"} Icon={TrendingUp} tone="amber" label="Prices you watch" value={watches.length} foot={viewer.isMember ? "Texts when they move" : "For members"} />
        </div>
      </section>

      <MembershipPanel isMember={viewer.isMember} isStaff={viewer.isStaff} sub={sub} payments={payments} />

      {supplierOf ? (
        <Link href="/supplier" className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-panel px-5 py-4 ring-2 ring-brand/25 hover:ring-brand text-ink hover:border-brand hover:text-ink">
          <span className="flex flex-col"><span className="font-bold">Supplier portal</span><span className="text-sm text-ink-muted">Add products and a photo to {supplierOf.contentItem.title}</span></span>
          <span className="font-semibold text-brand">Open →</span>
        </Link>
      ) : null}

      <section id="alerts" className="flex scroll-mt-28 flex-col gap-3 rounded-[20px] bg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="dash-h2 font-display text-heading">Alerts {unread ? <span className="badge-warn ml-1">{unread} new</span> : null}</h2>
          {unread ? <form action={markAlertsRead}><button className="btn-outline min-h-[44px] px-3">Mark all read</button></form> : null}
        </div>
        {alerts.length === 0 ? <p className="text-sm text-ink-muted">No alerts yet. Save a search, or a funding programme to your wishlist, and we&apos;ll tell you what&apos;s new.</p> : alerts.map((a) => (
          <div key={a.id} className={`flex flex-wrap justify-between gap-2 border-t border-line pt-3 ${a.readAt ? "text-ink-muted" : ""}`}>
            <span className="flex flex-col"><span className="font-bold">{a.link ? <Link href={a.link}>{a.title}</Link> : a.title}</span>{a.body ? <span className="text-sm">{a.body}</span> : null}</span>
            <span className="text-xs text-ink-muted">{date(a.createdAt)}</span>
          </div>
        ))}
      </section>

      {/* Invites (src/lib/referrals.ts): the free days land only after the invited person pays, so
          this is the one place on the site that may promise them. */}
      {invite.code && invite.days ? (
        <section id="invite" className="rounded-[20px] bg-panel flex scroll-mt-28 flex-col gap-3 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="dash-h2 font-display text-heading">Invite a friend, both get {invite.days} free days</h2>
              <p className="text-sm text-ink-muted">
                Send your link. When someone who joins through it pays for their first membership, {invite.days} days are added to your membership and {invite.days} to theirs. There is no limit.
              </p>
            </div>
            <span className="flex gap-4 text-center">
              <span className="flex flex-col"><strong className="text-xl font-extrabold">{invite.joined}</strong><span className="text-xs text-ink-muted">joined</span></span>
              <span className="flex flex-col"><strong className="text-xl font-extrabold">{invite.paid}</strong><span className="text-xs text-ink-muted">paid</span></span>
              <span className="flex flex-col"><strong className="text-xl font-extrabold">{invite.daysEarned}</strong><span className="text-xs text-ink-muted">days earned</span></span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyLink url={invite.link!} />
            <a href={`https://wa.me/?text=${encodeURIComponent(`I use BizSphere-Ug for business prices, suppliers and funding in Uganda. Join through my link and we both get ${invite.days} free days: ${invite.link}`)}`}
              target="_blank" rel="noopener noreferrer" className="btn-primary min-h-[44px] px-4">Share on WhatsApp</a>
          </div>
          {invite.people.length ? (
            <ul className="flex flex-col gap-1 border-t border-line pt-3 text-sm">
              {invite.people.map((p, i) => (
                <li key={`${p.name}-${i}`} className="flex justify-between gap-3">
                  <span className="truncate">{p.name}</span>
                  <span className={p.paid ? "font-semibold text-brand" : "text-ink-muted"}>{p.paid ? `paid · +${invite.days} days` : "joined, not paid yet"}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {/* Prices this member watches (src/lib/watches.ts): the bell on /prices */}
      {viewer.isMember ? (
        <section id="watching" className="rounded-[20px] bg-panel flex scroll-mt-28 flex-col gap-3 p-5">
          <h2 className="dash-h2 font-display text-heading">Prices you watch ({watches.length})</h2>
          {watches.length === 0 ? (
            <p className="text-sm text-ink-muted">Tap the bell beside any product on <Link href="/prices" className="font-bold">Markets and Prices</Link> and we text you when its price moves or a new supplier starts selling it.</p>
          ) : (
            <>
              {watches.map((w) => (
                <div key={w.productId} className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <span className="flex flex-col">
                    <Link href={`/prices?q=${encodeURIComponent(w.name.split(",")[0])}`} className="font-bold">{w.name}</Link>
                    <span className="text-xs text-ink-muted">
                      {w.price === null ? "No price yet" : `${money(w.price, w.currency)}${w.unit ? ` per ${w.unit}` : ""}`}
                      {w.change !== null && Math.abs(w.change) >= 0.1 ? ` · ${w.change > 0 ? "up" : "down"} ${Math.abs(w.change).toFixed(1)}% since we last looked` : ""}
                      {w.suppliers ? ` · ${w.suppliers} ${w.suppliers === 1 ? "supplier" : "suppliers"}` : ""}
                    </span>
                  </span>
                  <form action={stopWatchingProduct}>
                    <input type="hidden" name="productId" value={w.productId} />
                    <button className="btn-outline min-h-[44px] px-3">Stop alerts</button>
                  </form>
                </div>
              ))}
              <p className="text-xs text-ink-muted">A price must move at least a few per cent before we text, and never more than one text a day per product.</p>
            </>
          )}
        </section>
      ) : null}

      {/* The weekly "what's new" text (src/lib/jobs.ts weeklyDigest): only for those who turn it on */}
      <section id="weekly" className="rounded-[20px] bg-panel flex scroll-mt-28 flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
          <h2 className="dash-h2 font-display text-heading">Weekly SMS: what&apos;s new</h2>
          <p className="text-sm text-ink-muted">
            {user.phone
              ? user.digestSms ? `On. Every Monday we text ${user.phone} what was added that week: new funding, suppliers, business ideas and tips. Nothing is sent in a week with nothing new.` : "One short text a week, on Monday: new funding, suppliers, business ideas and tips. Free, and you can turn it off any time."
              : "Sign in with your phone number to get a short text every Monday with what's new."}
          </p>
        </div>
        {user.phone ? (
          <form action={setDigest}>
            <input type="hidden" name="on" value={user.digestSms ? "0" : "1"} />
            <button className={user.digestSms ? "btn-outline min-h-[44px] px-4" : "btn-primary min-h-[44px] px-5"}>{user.digestSms ? "Turn off" : "Text me each week"}</button>
          </form>
        ) : null}
      </section>

      <div className="flex flex-wrap items-start gap-5">
        <section className="rounded-[20px] bg-panel flex min-w-0 flex-[2_1_520px] flex-col gap-3 p-5">
          <h2 id="wishlist" className="dash-h2 scroll-mt-28 font-display text-heading">Wishlist ({saved.length})</h2>
          {saved.length === 0 ? <p className="text-sm text-ink-muted">Tap the ♡ on any business, machine, supplier or other listing to keep it here.</p> : saved.map((s) => (
            <div key={s.contentItemId} className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <span className="flex flex-col">
                <Link href={itemHref(s.contentItem)} className="font-bold">{s.contentItem.title}</Link>
                <span className="text-xs text-ink-muted">{contentTypeLabel[s.contentItem.contentType]} · saved {date(s.createdAt)}{s.contentItem.updatedAt > s.createdAt ? " · updated since you saved it" : ""}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                {collections.length ? (
                  <form action={addToCollection} className="flex gap-1.5">
                    <input type="hidden" name="contentItemId" value={s.contentItemId} />
                    <GlassSelect name="collectionId" label="Collection" defaultValue={collections[0].id} className="h-11 min-w-[9rem] rounded-xl border border-line bg-white px-3 text-sm font-medium text-heading hover:border-brand" options={collections.map((c) => ({ value: c.id, label: c.name }))} />
                    <button className="btn-outline min-h-[44px] px-3">Add</button>
                  </form>
                ) : null}
                <form action={toggleSave}><input type="hidden" name="contentItemId" value={s.contentItemId} /><input type="hidden" name="back" value="/account" /><button className="btn-outline min-h-[44px] px-3">Remove</button></form>
              </span>
            </div>
          ))}
        </section>

        <section className="rounded-[20px] bg-panel flex min-w-0 flex-[1_1_340px] flex-col gap-3 p-5">
          <h2 className="dash-h2 font-display text-heading">Collections</h2>
          <p className="text-sm text-ink-muted">Group what you need for one plan, e.g. &ldquo;Bakery in Mukono&rdquo;.</p>
          <form action={createCollection} className="flex gap-2">
            <input name="name" required maxLength={80} placeholder="New collection name" aria-label="New collection name" className="input min-h-[44px] flex-1" />
            <button className="btn-primary min-h-[44px]">Create</button>
          </form>
          {collections.map((c) => (
            <details key={c.id} className="rounded-2xl bg-surface/80 p-3">
              <summary className="cursor-pointer font-bold">{c.name} <span className="font-normal text-ink-muted">({c.items.length})</span></summary>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {c.items.map((i) => (
                  <li key={i.contentItemId} className="flex justify-between gap-2">
                    <Link href={itemHref(i.contentItem)}>{i.contentItem.title}</Link>
                    <form action={removeFromCollection}><input type="hidden" name="collectionId" value={c.id} /><input type="hidden" name="contentItemId" value={i.contentItemId} /><button aria-label={`Remove ${i.contentItem.title}`} className="text-ink-muted">×</button></form>
                  </li>
                ))}
              </ul>
              <form action={deleteCollection} className="mt-2"><input type="hidden" name="id" value={c.id} /><button className="text-xs font-bold text-bad-fg">Delete collection</button></form>
            </details>
          ))}
        </section>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <section className="rounded-[20px] bg-panel flex min-w-0 flex-[1_1_420px] flex-col gap-3 p-5">
          <h2 id="searches" className="dash-h2 scroll-mt-28 font-display text-heading">Saved searches</h2>
          <p className="text-sm text-ink-muted">With alerts on, we tell you here{user.phone ? ", and by SMS," : ""} when something new matches (at most one text a day).</p>
          {searches.length === 0 ? <p className="text-sm text-ink-muted">Run a search and choose &ldquo;Save this search&rdquo;.</p> : searches.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <Link href={savedSearchHref(s.query, s.filters)} className="font-bold">{s.query || "All content"}</Link>
              <span className="flex items-center gap-3 text-xs text-ink-muted">
                <form action={setSearchAlert}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="on" value={s.alert ? "0" : "1"} />
                  <button aria-label={s.alert ? `Turn alerts off for ${s.query || "this search"}` : `Turn alerts on for ${s.query || "this search"}`} className={s.alert ? "badge-info" : "rounded-full border border-line px-2 py-0.5 font-semibold text-ink-soft hover:border-brand hover:text-brand"}>{s.alert ? "Alerts on ✓" : "Alerts off"}</button>
                </form>
                <form action={deleteSavedSearch}><input type="hidden" name="id" value={s.id} /><button className="font-bold text-bad-fg">Delete</button></form></span>
            </div>
          ))}
        </section>
        <section className="rounded-[20px] bg-panel flex min-w-0 flex-[1_1_420px] flex-col gap-3 p-5">
          <h2 className="dash-h2 font-display text-heading">Saved calculations</h2>
          {calculations.length === 0 ? <p className="text-sm text-ink-muted">Results you save from calculators appear here, tied to the rule version used.</p> : calculations.map((c) => (
            <div key={c.id} className="flex justify-between gap-3 border-t border-line pt-3 text-sm">
              <Link href={itemHref(c.toolVersion.tool.contentItem)} className="font-bold">{c.label ?? c.toolVersion.tool.contentItem.title}</Link>
              <span className="text-ink-muted">rules v{c.toolVersion.versionNumber} · {date(c.createdAt)}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
    </div>
  );
}

/** Saved searches keep the whole query string (filters.params); older ones only the words. */
function savedSearchHref(query: string, filters: unknown) {
  const params = filters && typeof filters === "object" && "params" in filters ? String((filters as { params: unknown }).params ?? "") : "";
  return params ? `/search?${params}` : `/search?q=${encodeURIComponent(query)}`;
}
