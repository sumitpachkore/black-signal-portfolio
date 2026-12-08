"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/* Single-series bar chart.
   One hue; the leading bar carries the only direct label (selective labelling);
   per-bar hover/focus tooltip; 4px rounded data-ends anchored to the baseline; 2px gaps; table view. */

export function BarChart({ rows, unit, title, format }: { rows: { label: string; value: number }[]; unit: string; title: string; format: (v: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const W = 640, H = 260, PAD_L = 64, PAD_B = 26, PAD_T = 28;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const lead = rows.reduce((a, r, i) => (r.value > rows[a].value ? i : a), 0);
  const slot = (W - PAD_L) / rows.length;
  const bw = Math.max(4, slot - 2);
  const y = (v: number) => H - PAD_B - (v / max) * (H - PAD_B - PAD_T);
  const ticks = [0.5, 1].map((t) => t * max);

  const bar = (x: number, top: number, w: number) => {
    const base = H - PAD_B;
    const r = Math.min(4, w / 2, base - top);
    return `M ${x} ${base} V ${top + r} Q ${x} ${top} ${x + r} ${top} H ${x + w - r} Q ${x + w} ${top} ${x + w} ${top + r} V ${base} Z`;
  };

  return (
    <figure>
      <figcaption className="flex items-center justify-between gap-3">
        <span className="text-sm text-bone">
          {title} <span className="text-concrete">({unit})</span>
        </span>
        <button type="button" className="label hover:text-bone" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? "Chart view" : "Table view"}
        </button>
      </figcaption>

      {table ? (
        <table className="mt-3 w-full text-left text-sm">
          <thead>
            <tr className="label border-b border-line">
              <th className="py-2 font-normal">Group</th>
              <th className="py-2 text-right font-normal">Value</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-line">
                <td className="py-1.5 text-ash">{r.label}</td>
                <td className="py-1.5 text-right tabular-nums text-bone">{format(r.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative mt-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${title}. Highest: ${rows[lead]?.label} at ${format(rows[lead]?.value ?? 0)}.`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD_L} x2={W} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
                <text x={PAD_L - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="10" className="font-mono" fill="var(--color-concrete)">
                  {format(t < 100 ? Math.round(t * 10) / 10 : Math.round(t))}
                </text>
              </g>
            ))}
            {rows.map((r, i) => {
              const x = PAD_L + i * slot + 1;
              const active = hover === i;
              return (
                <g key={r.label}>
                  <path d={bar(x, y(r.value), bw)} fill={i === lead || active ? "var(--color-signal)" : "rgb(245 245 240 / .38)"} style={{ transition: "fill .2s" }} />
                  <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize={rows.length > 6 ? 10 : 11} className="font-mono uppercase" fill={active ? "var(--color-bone)" : "var(--color-concrete)"}>
                    {r.label}
                  </text>
                  {i === lead && !active && (
                    <text x={x + bw / 2} y={y(r.value) - 7} textAnchor="middle" fontSize="11" className="font-mono" fill="var(--color-bone)">
                      {format(r.value)}
                    </text>
                  )}
                  {/* Hit target: the whole column, larger than the mark */}
                  <rect
                    x={PAD_L + i * slot}
                    y={0}
                    width={slot}
                    height={H}
                    fill="transparent"
                    tabIndex={0}
                    role="img"
                    aria-label={`${r.label}: ${format(r.value)}`}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    className="outline-none"
                  />
                </g>
              );
            })}
            <line x1={PAD_L} x2={W} y1={H - PAD_B} y2={H - PAD_B} stroke="var(--color-line-strong)" />
          </svg>
          {hover !== null && (
            <div
              className={cn("pointer-events-none absolute top-0 z-10 -translate-x-1/2 border border-line-strong bg-obsidian px-2.5 py-1.5 font-mono text-[0.6875rem] text-bone")}
              style={{ left: `${((PAD_L + hover * slot + slot / 2) / W) * 100}%` }}
            >
              <span className="text-concrete">{rows[hover].label}</span> {format(rows[hover].value)}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
