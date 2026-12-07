import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { MobileNav, SideNav, type NavItem } from "@/components/SideNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NavProgress } from "@/components/NavProgress";
import { AdminToaster } from "@/components/FlashToast";
import { SignOutButton } from "@/components/SignOutButton";
import { staffAccess } from "@/lib/access";
import { contentArea } from "@/lib/admin-areas";
import { ADMIN_DIRECTORIES } from "@/lib/content-fields";
import { DIRECTORIES as SITE_DIRECTORIES } from "@/config/directories";
import { prisma } from "@/lib/prisma";
import { waitingPartners } from "@/lib/partners";

const iconOf = (type: string) => SITE_DIRECTORIES.find((d) => d.type === type)?.icon ?? (type === "INVESTMENT_OPPORTUNITY" ? "opportunity" : "link");

/**
 * Admin shell. Desktop: a blue sidebar (directories folded into one group) and a top bar with
 * search and the light/dark switch. Phones and tablets: the sidebar becomes a menu button.
 * The theme is remembered in the `admin-theme` cookie.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await staffAccess();
  const [pending, corrections, pendingPayments, sellerProducts, pendingReviews, expertWork, newPartners, newLeads] = await Promise.all([
    prisma.submission.count({ where: { status: "PENDING" } }),
    prisma.correctionReport.count({ where: { status: "PENDING" } }),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.supplierProductListing.count({ where: { status: "IN_REVIEW" } }),
    prisma.consultantReview.count({ where: { moderation: "PENDING" } }),
    prisma.consultantProject.count({ where: { status: "IN_REVIEW" } }),
    waitingPartners(),
    prisma.lead.count({ where: { status: "NEW" } }).catch(() => 0),
  ]);
  const theme = cookies().get("admin-theme")?.value === "dark" ? "dark" : "light";
  // Each link with the area it needs (src/lib/admin-areas.ts); a sub-admin sees only their areas.
  type Gated = NavItem & { area?: string };
  const all: Gated[] = [
    { href: "/admin", label: "Dashboard", icon: "dashboard" },
    { section: "To check" },
    { href: "/admin/leads", label: "Leads to call back", badge: newLeads, icon: "phone", area: "leads" },
    { href: "/admin/partners", label: "New suppliers and experts", badge: newPartners, icon: "supplier", area: "suppliers" },
    { href: "/admin/seller-products", label: "Supplier products", badge: sellerProducts, icon: "supplier", area: "suppliers" },
    { href: "/admin/review", label: "Review queue", badge: pending, icon: "inbox", area: "review" },
    { href: "/admin/corrections", label: "Reported mistakes", badge: corrections, icon: "flag", area: "corrections" },
    { href: "/admin/expert-work", label: "Expert work", badge: expertWork, icon: "expert", area: "experts" },
    { href: "/admin/expert-reviews", label: "Expert reviews", badge: pendingReviews, icon: "expert", area: "experts" },
    { section: "Money" },
    { href: "/admin/payments", label: "Payments", badge: pendingPayments, icon: "wallet", area: "payments" },
    { href: "/admin/plans", label: "Subscription prices", icon: "prices", area: "plans" },
    { href: "/admin/promos", label: "Offers and codes", icon: "megaphone", area: "promos" },
    { section: "Website content" },
    { href: "/admin/content", label: "All content", icon: "files" },
    { group: "Directories", icon: "idea", items: ADMIN_DIRECTORIES.filter((d) => user.can(contentArea(d.type))).map((d) => ({ href: `/admin/content?type=${d.type}`, label: d.label, icon: iconOf(d.type) })) },
    { href: "/admin/categories", label: "Categories", icon: "files", area: "categories" },
    { href: "/admin/prices", label: "Market prices", icon: "prices", area: "prices" },
    { href: "/admin/updates", label: "Homepage updates", icon: "megaphone", area: "homepage" },
    { href: "/admin/video", label: "Homepage video", icon: "video", area: "homepage" },
    { href: "/admin/settings", label: "Contact details and WhatsApp", icon: "phone", area: "homepage" },
    { href: "/admin/forum", label: "Forum and remarks", icon: "forum", area: "community" },
    { section: "People" },
    { href: "/admin/users", label: "Users and businesses", icon: "users", area: "users" },
    { href: "/admin/supplier-logins", label: "Supplier logins", icon: "supplier", area: "suppliers" },
    { href: "/admin/expert-logins", label: "Expert logins", icon: "expert", area: "experts" },
    ...(user.superAdmin ? [{ href: "/admin/team", label: "Admin team", icon: "users" }] : []),
    { href: "/admin/account", label: "My account", icon: "users" },
  ];
  const canContent = ADMIN_DIRECTORIES.some((d) => user.can(contentArea(d.type)));
  const visible = all.filter((it) => {
    if ("area" in it && it.area) return user.can(it.area);
    if ("group" in it) return it.items.length > 0;
    if ("href" in it && it.href === "/admin/content") return canContent;
    return true;
  });
  // Drop section titles left with nothing under them.
  const items: NavItem[] = visible.filter((it, n) => !("section" in it) || (visible[n + 1] && !("section" in visible[n + 1]))).map(({ area: _area, ...it }: Gated) => it as NavItem);
  const initials = (user.name ?? "A").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const role = user.superAdmin ? "Super admin" : "Sub-admin";
  const userCard = (
    <div className="flex items-center gap-3 px-1">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white">{initials}</span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-[13px] font-semibold text-white">{user.name}</span>
        <span className="text-[11.5px] text-white/55">{role}</span>
      </span>
    </div>
  );

  // Redesigned 7 Dec 2026 from the client's "Promage" reference: a near-black sidebar with the page you
  // are on as a white pill, a white "Add content" pill, and round search, theme and profile pills on a
  // warm canvas. The brand blue stays the main colour.
  return (
    <div id="admin-shell" className={`min-h-screen bg-canvas text-ink lg:flex ${theme === "dark" ? "theme-dark" : ""}`}>
      <Suspense fallback={null}><NavProgress /></Suspense>
      <AdminToaster />
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[264px] lg:shrink-0 lg:flex-col lg:bg-navy">
        <div className="flex h-[76px] items-center gap-2 px-6">
          <Logo href="/admin" light sub="Admin" />
        </div>
        {canContent ? (
          <div className="mx-4 mb-3 mt-2 flex flex-col gap-2">
            <Link href="/admin/content/new" className="inline-flex h-[52px] items-center gap-3 rounded-full bg-white pl-1.5 pr-5 text-[14px] font-medium text-[#1F2328] hover:bg-white/90 hover:text-[#1F2328]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white"><Icon name="plus" className="h-5 w-5" /></span>Add content
            </Link>
            {/* Many at once, from a spreadsheet (17 Nov 2026). Quiet beside Add content: it is the
                second thing you reach for, not the first. */}
            <Link href="/admin/import" className="inline-flex h-9 items-center justify-center gap-2 rounded-full text-[12.5px] font-medium text-white/70 ring-1 ring-white/20 hover:bg-white/10 hover:text-white">
              <Icon name="files" className="h-4 w-4" />Import a spreadsheet
            </Link>
          </div>
        ) : <span className="mb-2" />}
        <div className="nav-scroll flex-1 overflow-y-auto px-4 pb-4 pt-1">
          <Suspense fallback={null}><SideNav items={items} dark /></Suspense>
        </div>
        <div className="flex flex-col gap-1 border-t border-white/10 p-4">
          <Link href="/" target="_blank" className="flex h-10 items-center gap-3 rounded-full px-3.5 text-[13px] font-medium text-white/75 hover:bg-white/[0.07] hover:text-white">
            <Icon name="external" className="h-4 w-4" />View website
          </Link>
          <SignOutButton className="rounded-full text-white/75 hover:bg-white/[0.07] hover:text-white" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Solid, not frosted: a backdrop filter would trap the phone menu panel inside this bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2.5 border-b border-heading/10 bg-canvas px-4 sm:px-6 lg:h-[76px] lg:gap-3 lg:px-8">
          <Suspense fallback={null}><MobileNav items={items} footer={<>{userCard}<SignOutButton className="mt-3 rounded-full text-white/70 hover:bg-white/[0.07] hover:text-white" /></>} /></Suspense>
          <span className="lg:hidden"><Logo full href="/admin" /></span>
          <form action="/admin/content" role="search" className={`ml-auto hidden h-11 w-full max-w-md items-center gap-2.5 rounded-full bg-surface px-5 ring-brand focus-within:ring-2 ${canContent ? "sm:flex" : ""}`}>
            <Icon name="search" className="h-4 w-4 shrink-0 text-ink-muted" />
            <input name="q" type="search" placeholder="Search for anything…" aria-label="Search content" className="w-full bg-transparent text-ink outline-none placeholder:text-ink-muted" />
          </form>
          <div className={`flex items-center gap-2 lg:gap-3 ${canContent ? "ml-auto sm:ml-0" : "ml-auto"}`}>
            <ThemeToggle initial={theme} />
            {canContent ? <Link href="/admin/content/new" aria-label="Add content" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-deep hover:text-white lg:hidden">
              <Icon name="plus" className="h-4 w-4" />
            </Link> : null}
            <Link href="/admin/account" className="hidden h-11 items-center gap-3 rounded-full bg-surface py-1 pl-1 pr-5 text-ink hover:text-ink hover:ring-2 hover:ring-brand/30 md:flex">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white">{initials}</span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="max-w-[140px] truncate text-[13px] font-semibold text-heading">{user.name}</span>
                <span className="text-[11.5px] text-ink-muted">{role}</span>
              </span>
            </Link>
          </div>
        </header>
        {/* Left-aligned to the sidebar (no centring), so wide screens don't open a gap beside it */}
        <main className="flex w-full min-w-0 max-w-[1600px] flex-col gap-4 px-3.5 pb-12 pt-5 sm:px-6 lg:gap-6 lg:px-8 lg:pt-7">{children}</main>
      </div>
    </div>
  );
}
