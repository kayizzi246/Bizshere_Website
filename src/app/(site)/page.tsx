import Link from "next/link";
import { DIRECTORIES } from "@/config/directories";
import { FUNDER_CATEGORIES } from "@/lib/content-fields";
import { homeVideo } from "@/lib/youtube";
import { cachedSiteUpdates } from "@/lib/cached";
import { UpdatesMarquee } from "@/components/UpdatesMarquee";
import { Icon } from "@/components/Icon";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { HomeSearch } from "@/components/HomeSearch";
import { HomeFeatures } from "@/components/HomeFeatures";
import { HeroCollage, type CollagePhoto } from "@/components/HeroCollage";
import { HeroShowcase, type ShowcaseRow } from "@/components/HeroShowcase";
import { prisma } from "@/lib/prisma";
import { getViewer, FREE_PREVIEW } from "@/lib/access";
import { compactRange, contentTypeLabel, date, itemHref, money } from "@/lib/format";
import { HeroParticles } from "@/components/HeroParticles";

export const dynamic = "force-dynamic";

/**
 * Homepage. Every record shown comes from the database or is a true product fact.
 * No invented customer logos, testimonials or user counts.
 */


export default async function HomePage() {
  const viewer = await getViewer();
  // Nothing under the hero buttons: no counts, prices or payment talk on the homepage (client, 10 Nov 2026).
  const [updates, yt, prices, photos] = await Promise.all([cachedSiteUpdates(), homeVideo(), marketSnapshot(viewer.isMember), heroPhotos(viewer.isMember)]);
  const rows = photos.length >= 6 ? [] : await showcaseRows();

  return (
    <div className="home-wide">
      {/* ── Hero: midnight navy into royal blue (.hero-premium) with a moving network of lights (HeroParticles)
          and no entrance animations. Left:
          "B2B Information Portal", one sentence of what is here, search, every directory as a quiet link
          tile, two actions.
          Right (wide screens): today's market prices, a reason to come back daily. One column below xl:
          minmax(0,1fr) keeps long content from stretching the page past the screen on phones. ── */}
      {/* 11 Nov 2026 (client): a richer, premium colour (.hero-premium in globals.css: midnight navy into deep royal blue. The moving lights (HeroParticles) were removed on 12 Nov 2026 at the client's request; the specks stay.
          with soft blue and gold light) and a moving network of lights behind everything (HeroParticles). */}
      {/* Laptops and up (1280px+): the hero is 740px tall (26 Nov 2026, client: "increase the height"; 660 earlier that day; 780 from 25 Nov 2026; 720, 660, 720, 780, 720, 660, 600, 720, 790, 660, 740, 700 and 760 before), or
          the screen's height if that is less, with its content in the middle. Below about 700 the panel
          on the right loses its third row to the overflow-hidden on this section. */}
      <section className="hero-premium hero-home under-header-pad relative isolate overflow-hidden text-white xl:flex xl:min-h-[min(96vh,740px)] xl:flex-col">
        {/* Small drifting specks behind everything (client, 25 Nov 2026; taken off on 18 Nov, as the moving network of
            lights was before them). Specks only: no lines, no mouse effect, still for reduced motion. */}
        <HeroParticles links={false} />
        {/* Measured layout (client spec, Nov 2026): 680px text column, 96px gap, 450px card set 120px lower;
            about 64px above and 72px below (9 Nov 2026); 12–16px between the elements; 48px headline on one line (was 68px). One column below xl. */}
        {/* Hangs straight off the menu bar, no space between (client, 24 Nov 2026). Updates ribbon across the whole width (managed at /admin/updates), no label. Phones: tighter above and below. */}
        <div className="container-site relative">
          <UpdatesMarquee dark updates={updates} live={yt.video?.live ? { title: yt.video.title } : null} />
        </div>
        {/* Wider on big screens (client, 26 Nov 2026: "increase width, make it responsive on all screens"): up to 1680px like the
            navbar, 24px side margins from 1536px so it lines up with the bar (26 Nov 2026; 48px before). The right panel stays compact (340px, 380px from 1536px) and sits level with the middle of the left side. Below 1280px it stacks as before. */}
        <div className="container-site relative grid grid-cols-[minmax(0,1fr)] gap-6 pb-10 pt-8 sm:pb-10 sm:pt-10 xl:my-auto xl:py-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)] xl:items-center xl:gap-x-10 2xl:max-w-[1680px] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)] 2xl:gap-x-10 2xl:px-6">
          <div className="relative flex min-w-0 flex-col items-start">
            {/* The soft light from the section pages (client, 9 Nov 2026): blue shining down from the top onto the
                headline, faded on every side so it blends into the navy. Behind the text, never takes a click. */}
            <span aria-hidden className="pointer-events-none absolute left-1/2 top-[-130px] -z-10 h-[300px] w-[620px] max-w-[160vw] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgba(0,170,255,0.42)_0%,rgba(0,105,255,0.20)_45%,rgba(0,48,130,0.06)_75%,transparent_100%)] blur-[18px] [mask-image:linear-gradient(to_bottom,transparent_0%,#000_35%,#000_70%,transparent_100%)] sm:left-[300px] sm:top-[-140px] sm:h-[340px]" />

            {/* The client's message, word for word: "B2B Information Portal", B2B in orange */}
            {/* One line on every screen, ending in an orange full stop. Smaller again on 18 Nov 2026
                (client): about a fifth down from the 17 Nov sizes, which had gone up by a third.
                The one line is the ceiling either way — the words run about 13.5× the font size
                wide — and every size here is below it, so nothing can wrap.
                23 Nov 2026 (client): bigger again. 24 Nov 2026 (client): smaller, and Bold instead of Black; bigger
                again on phones the same day, as wide as one line allows.
                30 Nov 2026 (client): bigger on tablets and laptops, about a fifth up (30/33/37 → 36/40/44px).
                Phones unchanged, they are already as wide as one line allows. */}
            <h1 data-home="" className="text-hero hero-title mb-4 whitespace-nowrap text-[clamp(22px,7.8vw,34px)] text-white sm:text-[36px] xl:text-[40px] 2xl:text-[44px]">
              <span className="sr-only">Bizsphere-UG: </span>
              <span className="text-accent">B2B</span> Information Portal<span className="text-accent">.</span>
            </h1>

            {/* One short line instead of the nine-item list that was here (18 Nov 2026): the list
                repeated the directory tiles immediately under it, and nobody reads a label twice.
                What a visitor needs to know is what the site answers for them. */}
            <p data-size="" className="mb-4 max-w-2xl text-[12.5px] leading-[1.6] text-white/90 sm:text-[12.5px] 2xl:max-w-4xl 2xl:text-[13.5px]">
              {/* The client's words, 23 Nov 2026 */}
              Up-to-Date Market Prices, Business Ideas, Trusted Suppliers, Business Machines, Funding Sources,
              Business Experts, Business Guides, Business Tools and Business News, all in one place.{" "}
              <span className="font-semibold text-white">Start exploring now.</span>
            </p>

            <HomeSearch />

            {/* Every directory as a link tile: on phones bigger tiles, two to a row (solid hairline: no dotted borders, client 10 Nov 2026), from sm a quiet hairline tile,
                padded just enough for the twelve to sit in three rows of four on a laptop */}
            <ul aria-label="Directories" className="mt-4 grid w-full max-w-[720px] grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2 lg:max-w-[820px] lg:gap-2.5 2xl:max-w-[1200px]">
              {DIRECTORIES.map((d) => (
                <li key={d.href}>
                  {/* Answers the pointer (16 Nov 2026): the tile rises a hair, its edge takes the logo
                      orange and the icon grows a little. Movement, not shadow. Pressing it settles the
                      tile back down, so a tap is felt on a phone where there is no hover. */}
                  <Link href={d.href} className="group flex h-full min-h-[56px] w-full items-center gap-2.5 rounded-xl bg-white/[0.10] raised px-3.5 py-3 text-[13px] leading-tight text-white transition-[color,background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent hover:bg-white/10 hover:text-white active:translate-y-0 active:bg-white/[0.14] motion-reduce:hover:translate-y-0 sm:inline-flex sm:h-auto sm:w-auto sm:min-h-[44px] sm:gap-2 sm:rounded-lg sm:px-3.5 sm:py-2 sm:text-[14px] lg:min-h-[48px] lg:gap-2.5 lg:px-4 lg:py-2.5 lg:text-[14px]">
                    <Icon name={d.icon} className="h-5 w-5 shrink-0 text-accent transition-transform duration-150 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-[18px] sm:w-[18px] lg:h-5 lg:w-5" />
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Funding by who gives it (client, 26 Nov 2026): each funder category opens /funding filtered to it.
                Smaller pills than the tiles above, so they read as a second level of the same choice. */}
            <nav aria-label="Funding by funder category" className="mt-3 flex w-full max-w-[720px] items-center gap-1.5 overflow-x-auto [scrollbar-width:none] max-sm:-mr-5 max-sm:pr-5 sm:flex-wrap sm:overflow-visible lg:max-w-[820px] 2xl:max-w-[1200px] [&::-webkit-scrollbar]:hidden">
              <span className="mr-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12.5px] font-semibold text-white/75"><Icon name="funding" className="h-4 w-4 text-accent" />Funding by funder:</span>
              {FUNDER_CATEGORIES.filter((c) => c !== "Other").map((c) => (
                <Link key={c} href={`/funding?providerCategory=${encodeURIComponent(c)}`} className="inline-flex min-h-[32px] shrink-0 items-center whitespace-nowrap rounded-full bg-white/[0.08] px-3 text-[12.5px] font-medium text-white/90 transition-colors duration-150 hover:bg-accent hover:text-ink">{c}</Link>
              ))}
            </nav>

            <div className="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              {/* Words from the client, 24 Nov 2026; "Today's market prices" was taken off the same day.
                  Orange and white, as in the menu bar, instead of navy with a moving ring (client, 24 Nov 2026).
                  Bigger on phones (client, 30 Nov 2026): 56px tall, 16px text; 48px and 13px from 640px as before. */}
              <Link href="/suppliers/join" className="inline-flex h-14 items-center justify-center rounded-xl px-7 text-[16px] font-semibold sm:h-12 sm:rounded-lg sm:text-[13px] transition-[background-color,transform] duration-150 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:hover:translate-y-0 bg-accent text-ink hover:bg-[#FFA64D] hover:text-ink">Join our suppliers</Link>
              <Link href="/experts/join" className="inline-flex h-14 items-center justify-center rounded-xl px-7 text-[16px] font-semibold sm:h-12 sm:rounded-lg sm:text-[13px] transition-[background-color,transform] duration-150 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:hover:translate-y-0 bg-white text-brand-deep hover:bg-brand-tint hover:text-brand-deep">Join our experts</Link>
            </div>
          </div>

          {/* Right panel: the live stream while we're live on YouTube; otherwise two columns of real photos from the
              site drifting slowly (HeroCollage; client, 12 Nov 2026); with too few photos, market prices and
              a moving list that needs none (HeroShowcase); the latest video when there are no prices. Wide screens only (1280px+). */}
          <div id="watch" className="hidden scroll-mt-28 flex-col xl:flex">
            {!yt.video?.live && photos.length >= 6 ? (
              <HeroCollage photos={photos} prices={prices.rows} updated={prices.updated} />
            ) : !yt.video || (!yt.video.live && prices.rows.length) ? (
              <HeroShowcase prices={prices.rows} updated={prices.updated} rows={rows} />
            ) : (
            <div className="w-full rounded-2xl bg-white/[0.06] raised p-5">
              <div className="flex items-center gap-3 pb-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-ink"><Icon name="video" className="h-4 w-4" /></span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2 font-display text-[13px] leading-tight tracking-[-0.01em] text-white">
                    {yt.video?.live ? (
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#FF0033] px-2 py-0.5 text-[10px] tracking-wider text-white"><span aria-hidden className="live-dot h-1.5 w-1.5 rounded-full bg-white" />LIVE</span>
                    ) : null}
                    <span className="truncate">{yt.video?.live ? (yt.video.title ?? "We're live on YouTube") : (yt.video?.title ?? "How Bizsphere-Ug works")}</span>
                  </span>
                  <span className="text-[12px] text-white/60">From idea to action in four steps.</span>
                </span>
                {yt.channelId ? (
                  <a href={`https://www.youtube.com/channel/${yt.channelId}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 raised px-3 py-1.5 text-[12.5px] text-white hover:border-accent hover:bg-accent hover:text-ink">
                    <Icon name="video" className="h-4 w-4" />{yt.video ? "Subscribe" : "Watch on YouTube"}
                  </a>
                ) : null}
              </div>
              <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
                <YouTubePlayer id={yt.video.id} title={yt.video.title ?? "Bizsphere-Ug on YouTube"} live={yt.video.live} />
              </div>
            </div>
            )}
          </div>
        </div>

      </section>


      {/* ── What the platform offers, a different block for each part ── */}
      <HomeFeatures />


    </div>
  );
}

type Snapshot = { rows: { id: string; name: string; unit: string | null; price: string; change: number | null }[]; updated: string | null };

/**
 * The latest wholesale prices for the hero: the six most recently updated products, worked out as on
 * /prices (average of each market's latest price, change since that market's previous price, like
 * units only). Visitors see only the first FREE_PREVIEW.markets markets per product, so the panel
 * never shows a member-only price.
 */
/**
 * Photos for the hero collage: real, published pages that have a photo (business ideas, machines and suppliers'
 * products), mixed so the same kind never sits twice in a row. Names, what each is and the price (client, 26 Nov 2026: "add
 * price"): an idea's starting capital is public; machine and product prices are member detail, so visitors get
 * `locked` and the figure is never sent.
 */
async function heroPhotos(isMember: boolean): Promise<CollagePhoto[]> {
  type Money = Parameters<typeof compactRange>[0];
  // Member detail: the figure for members, only "there is a price" for everyone else
  const priced = (x: { priceMin: Money; priceMax: Money; currency: string }) => {
    const has = x.priceMin !== null || x.priceMax !== null;
    return isMember ? { price: has ? compactRange(x.priceMin, x.priceMax, x.currency) : null } : { price: null, locked: has };
  };
  const live = { publicationStatus: "PUBLISHED" } as const;
  const clean = (t: string) => t.replace(/^Sample:\s*/i, "");
  const [ideas, machines, products] = await Promise.all([
    prisma.contentItem.findMany({ where: { contentType: "BUSINESS_IDEA", ...live, businessIdea: { pictureUrl: { not: null } } }, select: { slug: true, title: true, businessIdea: { select: { pictureUrl: true, capitalMin: true, capitalMax: true, currency: true } } }, orderBy: { publishedAt: { sort: "desc", nulls: "last" } }, take: 5 }),
    prisma.contentItem.findMany({ where: { contentType: "MACHINE", ...live, machine: { pictureUrl: { not: null } } }, select: { slug: true, title: true, machine: { select: { pictureUrl: true, priceMin: true, priceMax: true, currency: true } } }, orderBy: { publishedAt: { sort: "desc", nulls: "last" } }, take: 5 }),
    prisma.supplierProductListing.findMany({ where: { status: "PUBLISHED", imageUrl: { not: null }, supplier: { contentItem: live } }, select: { id: true, productName: true, imageUrl: true, priceMin: true, priceMax: true, currency: true, supplier: { select: { contentItem: { select: { slug: true, title: true } } } } }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]).catch(() => [[], [], []] as const);
  const a: CollagePhoto[] = ideas.map((i) => ({ src: i.businessIdea!.pictureUrl!, title: clean(i.title), sub: "Business ideas", href: `/business-ideas/${i.slug}`, kind: "idea", price: compactRange(i.businessIdea!.capitalMin, i.businessIdea!.capitalMax, i.businessIdea!.currency) }));
  const b: CollagePhoto[] = machines.map((m) => ({ src: m.machine!.pictureUrl!, title: clean(m.title), sub: "Business machines", href: `/machines/${m.slug}`, kind: "machine", ...priced(m.machine!) }));
  const c: CollagePhoto[] = products.map((p) => ({ src: p.imageUrl!, title: clean(p.productName), sub: clean(p.supplier.contentItem.title), href: `/suppliers/${p.supplier.contentItem.slug}/products/${p.id}`, kind: "product", ...priced(p) }));
  const out: CollagePhoto[] = [];
  for (let i = 0; i < 5; i++) for (const list of [a, b, c]) if (list[i]) out.push(list[i]);
  return out.slice(0, 12);
}

async function marketSnapshot(isMember: boolean): Promise<Snapshot> {
  const [products, observations] = await Promise.all([
    prisma.product.findMany({ select: { id: true, name: true, grade: true, standardUnit: true } }),
    prisma.priceObservation.findMany({
      where: { priceType: "WHOLESALE", status: "PUBLISHED" },
      select: { productId: true, marketId: true, priceMin: true, priceMax: true, currency: true, quotedUnit: true, observedAt: true },
      orderBy: { observedAt: "desc" },
      take: 3000,
    }),
  ]);
  type Obs = (typeof observations)[number];
  const byProduct = new Map<string, Map<string, Obs[]>>();
  for (const o of observations) {
    const p = products.find((x) => x.id === o.productId);
    if (p?.standardUnit && o.quotedUnit !== p.standardUnit) continue;
    const markets = byProduct.get(o.productId) ?? new Map<string, Obs[]>();
    const list = markets.get(o.marketId) ?? [];
    if (list.length < 2) list.push(o);
    markets.set(o.marketId, list);
    byProduct.set(o.productId, markets);
  }
  const mid = (o: Obs) => {
    const a = Number(o.priceMin ?? o.priceMax), b = Number(o.priceMax ?? o.priceMin);
    return Number.isFinite(a) && Number.isFinite(b) ? (a + b) / 2 : null;
  };
  const board = products.flatMap((p) => {
    const markets = [...(byProduct.get(p.id)?.values() ?? [])];
    const seen = isMember ? markets : markets.slice(0, FREE_PREVIEW.markets);
    const now = seen.map((m) => mid(m[0])).filter((n): n is number => n !== null);
    if (!now.length) return [];
    const changes = seen.filter((m) => m[1]).map((m) => { const a = mid(m[1]), b = mid(m[0]); return a && b ? ((b - a) / a) * 100 : null; }).filter((n): n is number => n !== null);
    return [{
      id: p.id,
      name: `${p.name}${p.grade ? `, ${p.grade}` : ""}`,
      unit: p.standardUnit,
      price: money(Math.round(now.reduce((s, n) => s + n, 0) / now.length), seen[0][0].currency),
      change: changes.length ? changes.reduce((s, n) => s + n, 0) / changes.length : null,
      latest: seen.reduce((d, m) => (m[0].observedAt > d ? m[0].observedAt : d), seen[0][0].observedAt),
    }];
  }).sort((a, b) => b.latest.getTime() - a.latest.getTime()).slice(0, 6);
  return { rows: board.map(({ latest: _latest, ...r }) => r), updated: board[0] ? date(board[0].latest) : null };
}

/** The scrolling rows of HeroShowcase: the newest listings, at most two of a kind, then every directory. Public titles only. */
async function showcaseRows(): Promise<ShowcaseRow[]> {
  const items = await prisma.contentItem.findMany({
    // Website names can be member-only addresses.
    where: { publicationStatus: "PUBLISHED", contentType: { not: "WEBSITE" } },
    select: { title: true, slug: true, contentType: true },
    orderBy: { publishedAt: { sort: "desc", nulls: "last" } },
    take: 100,
  }).catch(() => []);
  const seen = new Map<string, number>();
  const newest = items.filter((i) => {
    const n = (seen.get(i.contentType) ?? 0) + 1;
    seen.set(i.contentType, n);
    return n <= 2;
  }).slice(0, 8).map((i) => ({
    href: itemHref(i), title: i.title.replace(/^Sample:\s*/i, ""), sub: contentTypeLabel[i.contentType],
    icon: DIRECTORIES.find((d) => d.type === i.contentType)?.icon ?? "opportunity",
  }));
  return [...newest, ...DIRECTORIES.map((d) => ({ href: d.href, icon: d.icon, title: d.title, sub: d.text }))];
}
