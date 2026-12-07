import Link from "next/link";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PARTNER_PERIODS, PERIOD_INFO, PRICE_FIELD } from "@/lib/billing";
import { money } from "@/lib/format";
import { PARTNER_INFO, partnerAccess, partnerOf, partnerPlan, type PartnerKind } from "@/lib/partners";
import { registerPartner } from "@/app/actions/partners";
import { JoinField, JoinPin, JoinTags } from "./JoinFields";
import { PartnerPay } from "./PartnerPay";
import { PhoneAuthCard } from "./PhoneAuthCard";
import { SplitShell } from "./SplitShell";

const WORDS: Record<PartnerKind, { title: string; panel: [string, string]; intro: string; gets: string[]; name: string; what: string; whatHint: string; suggest: string[] }> = {
  supplier: {
    title: "Become a Supplier", panel: ["Get your business in front of", "buyers"], intro: "Get your business in front of buyers across Uganda.",
    gets: ["Your own page with your photo", "Add your products and prices", "Your own dashboard to keep it up to date"],
    name: "Business name", what: "What do you sell?", whatHint: "Press Enter or type a comma after each item.", suggest: ["Flour", "Ovens", "Packaging", "Farm inputs", "Spare parts"],
  },
  expert: {
    title: "Become an Expert", panel: ["Get found by the businesses that", "need you"], intro: "Get found by businesses that need your help.",
    gets: ["Your own profile page", "List your services and prices", "Show the jobs you've done"],
    name: "Your full name", what: "What do you help with?", whatHint: "Press Enter or type a comma after each area.", suggest: ["Tax", "Accounting", "Export", "Farming", "Business plans"],
  },
};

const ERRORS: Record<string, string> = {
  details: "Please check your details and fill in every box.",
  pin: "Enter the same 4-digit PIN twice.",
  phone: "This account has no phone number. Sign out and continue with your phone.",
  staff: "Staff accounts can't register here. Use your business's own phone.",
  busy: "Too many tries. Please wait a few minutes and try again.",
};

/** The prices the team has set, in order. A price of 0 or none can't be paid for, so it isn't offered. */
function planOptions(plan: Awaited<ReturnType<typeof partnerPlan>>) {
  return PARTNER_PERIODS.flatMap((p) => {
    const v = plan[PRICE_FIELD[p]];
    return v !== null && Number(v) > 0 ? [{ period: p, label: PERIOD_INFO[p].length, price: money(v, plan.currency) }] : [];
  });
}

/**
 * /suppliers/join and /experts/join, on the split screen: the steps and form on the left, what you get
 * and the pricing on the navy panel. Confirm your phone, enter your details, and the payment pop-up
 * opens by itself (PartnerPay). The step comes from the server, so a person who leaves and comes back
 * carries on where they stopped. Once paid it goes on to their dashboard.
 */
export async function PartnerJoin({ kind, error }: { kind: PartnerKind; error?: string }) {
  const w = WORDS[kind];
  const info = PARTNER_INFO[kind];
  const session = await getSession();
  const userId = session?.user?.id ?? null;
  const [plan, partner, access, user] = await Promise.all([
    partnerPlan(kind),
    userId ? partnerOf(userId, kind) : null,
    userId ? partnerAccess(userId, kind) : null,
    userId ? prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } }) : null,
  ]);
  if (partner && access && !access.mustPay) redirect(info.portal);
  const options = planOptions(plan);
  const step = !userId ? 1 : !partner ? 2 : 3;

  const panel = (
    <>
      <h2 className="max-w-md text-hero text-[26px] leading-[1.08] lg:text-[32px] xl:text-[39px]">{w.panel[0]} <span className="text-accent">{w.panel[1]}</span></h2>
      <ul className="flex flex-col gap-2">
        {w.gets.map((t) => (
          <li key={t} className="flex items-center gap-3 rounded-full bg-white/[0.07] py-1.5 pl-1.5 pr-4 text-[14px] font-medium text-white/90">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-ink"><Check aria-hidden className="h-4 w-4" strokeWidth={3} /></span>{t}
          </li>
        ))}
      </ul>
      <section aria-label="Pricing" className="flex flex-col gap-3 rounded-[22px] bg-white/[0.06] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-[15px] font-extrabold">Simple pricing</h3>
          <span className="rounded-full bg-accent/20 px-2.5 py-0.5 text-[11px] font-bold text-accent">No hidden fees</span>
        </div>
        {options.length ? (
          <ul className="grid grid-cols-2 gap-2">
            {options.map((o, n) => (
              <li key={o.period} className={`flex flex-col gap-0.5 rounded-[18px] p-3.5 ${n === options.length - 1 && options.length > 1 ? "bg-white text-ink" : "bg-white/10"}`}>
                <span className={`text-[12px] font-semibold ${n === options.length - 1 && options.length > 1 ? "text-ink-muted" : "text-white/70"}`}>{o.label}</span>
                <span className="font-display text-[17px] font-extrabold tabular-nums">{o.price}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-[14px] font-semibold text-white/80">Prices are coming soon.</p>}
        <p className="text-[12.5px] text-white/60">Your page goes live once you&apos;ve paid and our team has checked your details.</p>
      </section>
    </>
  );
  const group = "flex items-center gap-2.5 font-display text-[14px] font-bold text-heading";
  const dot = "flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11.5px] font-bold text-white";
  const name = partner?.item.title.replace(/^Sample:\s*/i, "");
  const payTitle = `${access?.everPaid ? "Renew" : "Pay for"} ${name}`;

  return (
    <SplitShell card panelOnPhone panel={panel} heading={step === 3 ? payTitle : w.title} sub={step === 3 ? "One last step: your page goes live after payment and a quick check." : w.intro}
      eyebrow={<span className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-[11.5px] font-bold text-brand-dark">Step {step} of 3</span>}
      foot={<span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-4 py-2">Already registered? <Link href={info.login} className="font-bold">Sign in</Link></span>}>
      <div className="flex flex-col gap-3">
        {/* How far along: a bar, then the three steps */}
        <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-page">
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${((step - 1) / 2) * 100}%` }} />
        </div>
        <ol aria-label="Steps" className="grid grid-cols-3 gap-2">
          {["Your phone", "Your details", "Pay"].map((t, i) => {
            const n = i + 1;
            return (
              <li key={t} aria-current={step === n ? "step" : undefined} className={`flex min-w-0 items-center gap-2 ${n === 2 ? "justify-center" : n === 3 ? "justify-end" : ""}`}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${step === n ? "bg-brand text-white ring-4 ring-brand/15" : step > n ? "bg-[#12805C] text-white" : "bg-page text-ink-muted"}`}>{step > n ? <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} /> : n}</span>
                <span className={`truncate text-[12.5px] font-semibold ${step === n ? "text-heading" : "text-ink-muted"}`}>{t}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {step === 1 ? <PhoneAuthCard plain title="Confirm your phone" googleEnabled={false} redirectTo={info.join} /> : null}

      {step === 2 ? (
        <form action={registerPartner} className="flex flex-col gap-4">
          <input type="hidden" name="kind" value={kind} />
          {error ? <p role="alert" className="rounded-2xl bg-bad-bg px-4 py-2 text-[13px] font-semibold text-bad-fg">{ERRORS[error] ?? ERRORS.details}</p> : null}
          <p className={group}><span className={dot}>1</span>{kind === "expert" ? "About you" : "Your business"}</p>
          <JoinField name="name" label={w.name} icon={kind === "expert" ? "expert" : "store"} required minLength={2} maxLength={120} autoComplete={kind === "expert" ? "name" : "organization"} />
          {kind === "expert" ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
              <JoinField name="business" label="Business name" icon="store" maxLength={160} autoComplete="organization" />
              <JoinField name="title" label="Your title" icon="tip" maxLength={120} placeholder="e.g. Accountant" autoComplete="organization-title" />
            </div>
          ) : null}
          <p className={`${group} mt-1 border-t border-line pt-5`}><span className={dot}>2</span>Where you work</p>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
            <JoinField name="country" label="Country" icon="flag" required minLength={2} maxLength={60} defaultValue="Uganda" autoComplete="country-name" />
            <JoinField name="place" label="Town or district" icon="pin" maxLength={80} placeholder="e.g. Kampala" autoComplete="address-level2" />
          </div>
          <p className={`${group} mt-1 border-t border-line pt-5`}><span className={dot}>3</span>What you do</p>
          <JoinTags name="what" label={w.what} hint={w.whatHint} suggestions={w.suggest} />
          {!user?.passwordHash ? <><p className={`${group} mt-1 border-t border-line pt-5`}><span className={dot}>4</span>Your sign-in PIN</p><JoinPin /></> : null}
          <button className="btn-primary min-h-[48px] w-full rounded-full text-[14px] font-bold">Continue to payment</button>
          <p className="text-center text-xs text-ink-muted">By continuing you agree to our <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
        </form>
      ) : null}

      {step === 3 ? <PartnerPay kind={kind} options={options} done={`${info.portal}?saved=paid`} title={payTitle} /> : null}
    </SplitShell>
  );
}
