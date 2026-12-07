import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PanelParticles } from "./PanelParticles";

/**
 * The full-height sign-in and registration screen, for staff, suppliers and experts: the form on the
 * left, a navy brand panel on the right. data-bare hides the site's header and footer (globals.css),
 * so it stands alone with just the way back to the website. The panel shows on wide screens;
 * `panelOnPhone` keeps it, below the form, where it holds something people need, like the pricing.
 */
export function SplitShell({ heading, sub, foot, panel, panelOnPhone = false, card = false, eyebrow, children }: { heading?: string; sub?: string; foot?: React.ReactNode; panel: React.ReactNode; panelOnPhone?: boolean; /** The dashboard look (7 Dec 2026, partner join): a warm background with the form on a white card. */ card?: boolean; eyebrow?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-bare="" className={`grid min-h-[100dvh] grid-cols-[minmax(0,1fr)] lg:grid-cols-2 ${card ? "bg-canvas" : "bg-white"}`}>
      <div className={`flex flex-col gap-8 sm:p-8 ${card ? "p-3.5 pt-5" : "p-5"}`}>
        <div className="flex items-center justify-between gap-4">
          {/* 40/48px (16 Nov 2026; was 64/80, which dwarfed the sign-in heading below it). This page
              sets its own size rather than using <Logo full />, so it has to be changed here too. */}
          <Link href="/" aria-label="BizSphere-Ug home"><Image src="/brand/logo-full.png" alt="BizSphere-Ug" width={1018} height={696} data-nofit="" className="h-10 w-auto sm:h-12" priority /></Link>
          <Link href="/" className={`inline-flex items-center gap-2 text-[12.5px] font-semibold text-ink-soft hover:text-brand sm:text-[13px] ${card ? "h-10 rounded-full bg-surface px-4" : ""}`}><ArrowLeft aria-hidden className="h-4 w-4" />Back to website</Link>
        </div>

        <div className={`mx-auto flex w-full flex-1 flex-col justify-center ${card ? "max-w-[460px]" : "max-w-[400px] gap-6"}`}>
          <div className={card ? "join-card flex flex-col gap-6 rounded-[28px] bg-surface p-5 shadow-[0_24px_60px_-30px_rgba(7,26,51,0.35)] sm:p-8" : "contents"}>
          {heading ? (
            <div className="flex flex-col gap-1.5">
              {eyebrow}
              <h1 className="text-hero text-[26px] leading-[1.1] text-heading sm:text-[32px]">{heading}</h1>
              {sub ? <p className="text-[14px] text-ink-muted">{sub}</p> : null}
            </div>
          ) : null}
          {children}
          </div>
        </div>

        {foot ? <div className="text-center text-[12.5px] text-ink-muted">{foot}</div> : null}
      </div>

      <aside className={`hero-glow hero-still relative isolate m-3 flex-col justify-end overflow-hidden bg-navy ${card ? "rounded-[28px]" : "rounded-3xl"} p-6 text-white sm:p-10 lg:flex xl:p-14 ${panelOnPhone ? "flex" : "hidden"}`}>
        <PanelParticles />
        <div className="relative flex flex-col gap-5">{panel}</div>
      </aside>
    </div>
  );
}

/** The panel's usual words: a big line ending in orange, a sentence and small labels. */
export function PanelWords({ lead, accent, text, chips }: { lead: string; accent: string; text: string; chips?: string[] }) {
  return (
    <>
      <h2 className="max-w-md text-hero text-[26px] leading-[1.08] lg:text-[32px] xl:text-[39px]">{lead} <span className="text-accent">{accent}</span></h2>
      <p className="max-w-md text-[15px] leading-relaxed text-white/75">{text}</p>
      {chips ? (
        <ul className="flex max-w-md flex-wrap gap-2">
          {chips.map((c) => <li key={c} className="rounded-full bg-white/10 px-3 py-1.5 text-[12.5px] font-semibold text-white/90">{c}</li>)}
        </ul>
      ) : null}
    </>
  );
}
