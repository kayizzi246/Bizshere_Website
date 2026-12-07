"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money } from "@/lib/format";

/**
 * "Money received" on the admin dashboard, drawn with Recharts (client, 7 Dec 2026: "add recharts"):
 * a soft blue area under the day-by-day takings, with a tooltip that gives each day's exact amount on
 * hover or tap. Only the admin dashboard loads it, so the public site carries none of its weight.
 */
export function MoneyChart({ points }: { points: { label: string; value: number }[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="money-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0969da" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#0969da" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="rgb(var(--heading) / 0.08)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={28} tick={{ fill: "rgb(var(--ink-muted))", fontSize: 11.5 }} />
          <YAxis width={70} tickLine={false} axisLine={false} tickCount={4} tick={{ fill: "rgb(var(--ink-muted))", fontSize: 11.5 }}
            tickFormatter={(n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${Math.round(n / 1_000)}K` : String(n))} />
          <Tooltip cursor={{ stroke: "#0969da", strokeOpacity: 0.3 }}
            formatter={(v) => [money(Math.round(Number(v))), "Received"]}
            contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--line))", borderRadius: 14, fontSize: 12.5, color: "rgb(var(--ink))" }}
            labelStyle={{ color: "rgb(var(--heading))", fontWeight: 600 }} />
          <Area type="monotone" dataKey="value" stroke="#0969da" strokeWidth={2.25} fill="url(#money-fill)" activeDot={{ r: 4.5, strokeWidth: 0, fill: "#0969da" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
