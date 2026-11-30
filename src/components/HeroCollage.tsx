import Link from "next/link";
import { ChevronRight, LockKeyhole, TrendingDown, TrendingUp } from "lucide-react";
import { BorderSnake } from "./BorderSnake";
import type { ShowcasePrice } from "./HeroShowcase";

export type CollagePhoto = {
  src: string; title: string; sub: string; href: string; kind: "idea" | "machine" | "product";
  /** Short price ("UGX 3.5M–4.6M"): an idea's starting capital, or for members a machine's or product's price */
  price?: string | null;
  /** There is a price, but it is member detail (never sent to visitors) */
  locked?: boolean;
};

// What each one is, as a small coloured label (text only; client, 25 Nov 2026)
const KIND: Record<CollagePhoto["kind"], { label: string; tone: string; dot: string }> = {
  idea: { label: "Business idea", tone: "text-[#9DBBFF]", dot: "bg-[#9DBBFF]" },
  machine: { label: "Machine", tone: "text-accent", dot: "bg-accent" },
  product: { label: "Supplier", tone: "text-[#5BE3A1]", dot: "bg-[#5BE3A1]" },
};

/**
 * The right side of the homepage hero. One moving part only (client, 30 Nov 2026: "this area has a lot of carousels,
 * reduce them, perfect the design and fix the padding"): the scrolling price strip and the scrolling thumbnail strip
 * are now still. On top the three latest wholesale prices as a short list; in the middle the four newest listings
 * take turns as the featured photo (.feature-slide in globals.css; still for reduced motion); under it the next three
 * as a row of small pictures. One padding (16px) and one gap (12px) all through.
 * No fill of its own (client, 30 Nov 2026: "make it bigger, make the background blend in"): the hero blue shows
 * through; wider too, 400px from 1280px and 460px from 1536px (was 340 / 380px).
 */
export function HeroCollage({ photos, prices = [], updated = null }: { photos: CollagePhoto[]; /** Latest wholesale prices (what this viewer may see) */ prices?: ShowcasePrice[]; updated?: string | null }) {
  const top = prices.slice(0, 3);
  const slides = photos.slice(0, 4);
  const more = (photos.length >= 7 ? photos.slice(4, 7) : photos.slice(1, 4));
  return (
    <div aria-label="Latest on BizSphere-Ug" className="collage relative flex w-full flex-col gap-3 rounded-2xl p-4 text-white">
      <BorderSnake />
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[13px] font-semibold text-white">
          <span aria-hidden className="relative flex h-2 w-2 shrink-0"><span className="absolute inset-0 rounded-full bg-accent opacity-60 motion-safe:animate-ping" /><span className="relative h-2 w-2 rounded-full bg-accent" /></span>
          Latest on BizSphere-Ug
        </span>
        <span className="text-[11px] text-white/50">Ideas · Machines · Suppliers</span>
      </div>

      {/* Market prices: three rows, still */}
      {top.length ? (
        <div className="rounded-xl border border-white/15 px-4 py-3">
          <div className="flex items-center justify-between gap-2 pb-1.5">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent/20 text-accent"><TrendingUp className="h-4 w-4" /></span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="text-[13px] font-bold text-white">Market prices</span>
                <span className="truncate text-[11px] text-white/55">Wholesale{updated ? ` · updated ${updated}` : ""}</span>
              </span>
            </span>
            <Link href="/prices" className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-accent hover:text-white">See all<ChevronRight aria-hidden className="h-3.5 w-3.5" /></Link>
          </div>
          <ul className="divide-y divide-white/10">
            {top.map((p) => {
              const up = (p.change ?? 0) >= 0.05, down = (p.change ?? 0) <= -0.05;
              return (
                <li key={p.id} className="flex items-center gap-3 py-1.5 text-[12.5px] last:pb-0">
                  <span className="min-w-0 flex-1 truncate text-white/85">{p.name}</span>
                  {up || down ? (
                    <span className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold tabular-nums ${up ? "text-[#3DD68C]" : "text-[#FF8A8A]"}`}>
                      {up ? <TrendingUp aria-hidden className="h-3 w-3" /> : <TrendingDown aria-hidden className="h-3 w-3" />}{up ? "+" : ""}{p.change!.toFixed(1)}%
                    </span>
                  ) : null}
                  <span className="shrink-0 font-bold tabular-nums">{p.price}{p.unit ? <span className="font-normal text-white/50">/{p.unit}</span> : null}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* The featured listings, taking turns: the one moving part */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl">
        {slides.map((p, i) => {
          const k = KIND[p.kind];
          return (
            <figure key={p.href} aria-hidden={i > 0 || undefined} className="feature-slide absolute inset-0" style={{ animationDelay: `${i * 5}s` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- uploaded or editor-entered address */}
              <img src={p.src} alt="" loading={i ? "lazy" : undefined} className="feature-zoom absolute inset-0 h-full w-full bg-white object-cover" style={{ animationDelay: `${i * 5}s` }} />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#04112A] via-[#04112A]/70 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pb-3">
                <span className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${k.tone}`}>{k.label}</span>
                <span className="truncate text-[13.5px] font-semibold leading-snug text-white">{p.title}</span>
                {p.price || p.locked ? (
                  <span className="w-fit">{p.price ? (
                    <span className="inline-flex items-center rounded-md bg-accent px-2 py-0.5 text-[12px] font-bold text-ink">{p.kind === "idea" ? `Start with ${p.price}` : p.price}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11.5px] font-semibold text-white"><LockKeyhole aria-hidden className="h-3 w-3 text-accent" />Price for members</span>
                  )}</span>
                ) : null}
              </figcaption>
            </figure>
          );
        })}
        {/* Which one is showing: four short bars that fill in turn */}
        <span aria-hidden className="absolute right-3 top-3 flex gap-1">
          {slides.map((p, i) => <span key={p.href} className="relative h-[3px] w-4 overflow-hidden rounded-full bg-white/30"><span className="feature-tick absolute inset-0 origin-left rounded-full bg-white" style={{ animationDelay: `${i * 5}s` }} /></span>)}
        </span>
      </div>

      {/* Three more, still, inside the panel's padding */}
      {more.length ? (
        <ul className="grid grid-cols-3 gap-3">
          {more.map((p) => {
            const k = KIND[p.kind];
            return (
              <li key={p.href} className="flex min-w-0 flex-col gap-1.5">
                <span className="collage-thumb relative block aspect-[4/3] overflow-hidden rounded-lg bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- uploaded or editor-entered address */}
                  <img src={p.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                </span>
                <span className="flex min-w-0 items-center gap-1.5">
                  <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${k.dot}`} />
                  <span className="truncate text-[11px] leading-tight text-white/80">{p.title}</span>
                </span>
                {p.price ? (
                  <span className="truncate text-[11px] font-bold leading-tight text-accent">{p.price}</span>
                ) : p.locked ? (
                  <span className="flex items-center gap-1 text-[10.5px] font-semibold leading-tight text-white/60"><LockKeyhole aria-hidden className="h-2.5 w-2.5 shrink-0 text-accent" />Members</span>
                ) : null}
                <span className="sr-only">{k.label}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
