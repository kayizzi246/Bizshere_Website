"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** True when the current page is `href` or a page under it ("/" only on the homepage). */
function useActive(hrefs: readonly string[]) {
  const path = usePathname() ?? "/";
  return hrefs.some((h) => (h === "/" ? path === "/" : path === h || path.startsWith(`${h}/`)));
}

/**
 * A menu-bar link that shows which page you are on (client, 30 Nov 2026: "when I select on the nav bar I want
 * to know where I have selected"): blue text on a light blue tint, with a short orange bar under it.
 */
export function NavLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const active = useActive([href]);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} data-active={active || undefined} className={className}>
      {children}
    </Link>
  );
}

/** The More menu's summary: marked the same way while you are on any page it lists. */
export function MoreSummary({ hrefs, className, children }: { hrefs: readonly string[]; className: string; children: React.ReactNode }) {
  const active = useActive(hrefs);
  return <summary data-active={active || undefined} className={className}>{children}</summary>;
}
