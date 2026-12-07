"use client";

import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ProductPhotos } from "@/components/ProductPhotos";

export type ServiceRow = { id: string; name: string; description: string; duration: string; price: string; imageUrl: string };
export type JobRow = { id: string; title: string; client: string; show: boolean };
export type ExpertRowsValue = { services: ServiceRow[]; jobs: JobRow[] };

const box = "input min-h-[44px] w-full min-w-0";
const label = "flex min-w-0 flex-col gap-1.5 text-[12.5px] font-semibold text-heading";
const remove = "mt-5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-bad-bg hover:text-bad-fg";

/**
 * The Services and Jobs done tables on the expert form (client's template, 24 Nov 2026), typed and saved with the page.
 * Each row has a key (ex_service, ex_job) and its boxes carry that key in their name, so the server can pair them up
 * (saveExpertRows in actions.ts). `ex_loaded` lists the rows that were here when the form opened: of those, only the
 * ones taken off are deleted, so a service the expert adds meanwhile is never lost. Rows without a name are skipped.
 */
export function ExpertRows({ initial, numbers = [0, 0] }: { initial: ExpertRowsValue; /** Their places in "On this form" (ContentForm) */ numbers?: [number, number] }) {
  const next = useRef(1000);
  const key = () => `n${next.current++}`;
  const [services, setServices] = useState(() => [...initial.services.map((s, n) => ({ key: `s${n}`, row: s })), ...(initial.services.length ? [] : [0, 1].map((n) => ({ key: `s${n}`, row: null as ServiceRow | null })))]);
  const [jobs, setJobs] = useState(() => [...initial.jobs.map((j, n) => ({ key: `j${n}`, row: j })), ...(initial.jobs.length ? [] : [0, 1].map((n) => ({ key: `j${n}`, row: null as JobRow | null })))]);
  const [photos, setPhotos] = useState<Record<string, string>>(() => Object.fromEntries(services.map((s) => [s.key, s.row?.imageUrl ?? ""])));

  return (
    <>
      <input type="hidden" name="ex_rows" value="1" />
      {initial.services.map((s) => <input key={s.id} type="hidden" name="ex_loaded_service" value={s.id} />)}
      {initial.jobs.map((j) => <input key={j.id} type="hidden" name="ex_loaded_job" value={j.id} />)}

      <section id="s-services" className="flex scroll-mt-[150px] flex-col gap-5 rounded-[20px] bg-panel p-4 sm:p-5 lg:scroll-mt-[100px]">
        <Head n={numbers[0]} title="Services" note="Only the name is needed. Prices are shown to members only. Leave a row empty to skip it." />
        <ol className="flex flex-col gap-3">
          {services.map(({ key: k, row }, n) => (
            <li key={k} className="flex items-start gap-3 rounded-2xl bg-surface p-3 sm:p-4">
              <span className="mt-6 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-panel text-[12px] font-semibold text-ink-soft">{n + 1}</span>
              <div className="grid min-w-0 flex-1 gap-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <input type="hidden" name="ex_service" value={k} />
                <input type="hidden" name={`${k}_id`} value={row?.id ?? ""} />
                <input type="hidden" name={`${k}_image`} value={photos[k] ?? ""} />
                <label className={label}>Service name<input name={`${k}_name`} defaultValue={row?.name} maxLength={160} placeholder="e.g. Bee keeping training" className={box} /></label>
                <label className={label}>Duration<input name={`${k}_duration`} defaultValue={row?.duration} maxLength={80} placeholder="e.g. 3 days" className={box} /></label>
                <label className={label}>Price<input name={`${k}_price`} defaultValue={row?.price} maxLength={80} placeholder="e.g. UGX 200,000" className={box} /></label>
                <label className={`${label} sm:col-span-3`}>Description<textarea name={`${k}_description`} defaultValue={row?.description} maxLength={1000} rows={2} className={`${box} py-2`} /></label>
                <div className={`${label} sm:col-span-3`}>Picture
                  {/* One picture a service */}
                  <ProductPhotos max={1} initial={photos[k] ? [photos[k]] : []} onChange={(p) => setPhotos((all) => ({ ...all, [k]: p[p.length - 1] ?? "" }))} />
                </div>
              </div>
              <button type="button" onClick={() => setServices((all) => all.filter((x) => x.key !== k))} aria-label={`Remove service ${n + 1}`} className={remove}><Trash2 aria-hidden className="h-4 w-4" /></button>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => setServices((all) => [...all, { key: key(), row: null }])} className="btn-outline w-fit gap-1.5 text-sm"><Plus aria-hidden className="h-4 w-4" />Add another service</button>
      </section>

      <section id="s-jobs" className="flex scroll-mt-[150px] flex-col gap-5 rounded-[20px] bg-panel p-4 sm:p-5 lg:scroll-mt-[100px]">
        <Head n={numbers[1]} title="Jobs done" note="The job and the client it was done for. Choose No to keep one off the page. Jobs the expert sends in are approved in Expert work." />
        <ol className="flex flex-col gap-3">
          {jobs.map(({ key: k, row }, n) => (
            <li key={k} className="flex items-start gap-3 rounded-2xl bg-surface p-3 sm:p-4">
              <span className="mt-6 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-panel text-[12px] font-semibold text-ink-soft">{n + 1}</span>
              <div className="grid min-w-0 flex-1 gap-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)]">
                <input type="hidden" name="ex_job" value={k} />
                <input type="hidden" name={`${k}_id`} value={row?.id ?? ""} />
                <label className={label}>Job<input name={`${k}_name`} defaultValue={row?.title} maxLength={160} placeholder="e.g. Trained 40 bee keepers" className={box} /></label>
                <label className={label}>Client<input name={`${k}_client`} defaultValue={row?.client} maxLength={160} className={box} /></label>
                <label className={label}>Show on the page<select name={`${k}_show`} defaultValue={row && !row.show ? "no" : "yes"} className={box}><option value="yes">Yes</option><option value="no">No</option></select></label>
              </div>
              <button type="button" onClick={() => setJobs((all) => all.filter((x) => x.key !== k))} aria-label={`Remove job ${n + 1}`} className={remove}><Trash2 aria-hidden className="h-4 w-4" /></button>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => setJobs((all) => [...all, { key: key(), row: null }])} className="btn-outline w-fit gap-1.5 text-sm"><Plus aria-hidden className="h-4 w-4" />Add another job</button>
      </section>
    </>
  );
}

/** A section's numbered circle and title, the same as the other sections of the content form. */
function Head({ n, title, note }: { n: number; title: string; note: string }) {
  return (
    <span className="flex items-start gap-3">
      {n ? <span className="mt-px flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-display text-[13px] font-semibold text-white">{n}</span> : null}
      <span className="flex min-w-0 flex-col gap-0.5 pt-1">
        <h2 className="dash-h2 font-display text-heading">{title}</h2>
        <span className="text-[12.5px] text-ink-muted">{note}</span>
      </span>
    </span>
  );
}
