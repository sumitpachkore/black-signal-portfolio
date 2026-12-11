"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ArchNode, Architecture } from "@/types";
import { techName } from "@/data/skills";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* Renders an Architecture as an SVG graph.
   Desktop: stages flow left → right. Mobile: the same grid transposed, top → bottom.
   Nodes are real buttons (keyboard + screen reader); the panel explains the selected node. */

const NW = 150, NH = 54, GX = 196, GY = 96;
const MNW = 154, MNH = 56, MGX = 170, MGY = 92;

const KIND_LABEL: Record<NonNullable<ArchNode["kind"]>, string> = {
  io: "Input / output",
  process: "Process",
  agent: "Model / agent",
  decision: "Decision",
  human: "Human in the loop",
  store: "Data store",
};

export function ArchitectureDiagram({ arch, compact = false }: { arch: Architecture; compact?: boolean }) {
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const [sel, setSel] = useState<string>(arch.nodes[0].id);
  const selected = arch.nodes.find((n) => n.id === sel) ?? arch.nodes[0];

  const geo = useMemo(() => {
    const maxCol = Math.max(...arch.nodes.map((n) => n.col));
    const maxRow = Math.max(...arch.nodes.map((n) => n.row));
    const pos: Record<string, { x: number; y: number; w: number; h: number }> = {};
    for (const n of arch.nodes) {
      pos[n.id] = desktop
        ? { x: 10 + n.col * GX, y: 10 + n.row * GY, w: NW, h: NH }
        : { x: 10 + n.row * MGX, y: 10 + n.col * MGY, w: MNW, h: MNH };
    }
    const width = desktop ? 20 + maxCol * GX + NW : 20 + maxRow * MGX + MNW;
    const height = desktop ? 20 + maxRow * GY + NH : 20 + maxCol * MGY + MNH;
    return { pos, width, height };
  }, [arch, desktop]);

  // Highlight every edge on a path through the selected node (upstream + downstream).
  const lit = useMemo(() => {
    const set = new Set<string>();
    const walk = (id: string, dir: "up" | "down", seen = new Set<string>()) => {
      if (seen.has(id)) return;
      seen.add(id);
      for (const e of arch.edges) {
        if (dir === "down" && e.from === id) { set.add(`${e.from}>${e.to}`); walk(e.to, dir, seen); }
        if (dir === "up" && e.to === id) { set.add(`${e.from}>${e.to}`); walk(e.from, dir, seen); }
      }
    };
    walk(sel, "down");
    walk(sel, "up");
    return set;
  }, [arch, sel]);
  const direct = useMemo(() => new Set(arch.edges.filter((e) => e.from === sel || e.to === sel).map((e) => `${e.from}>${e.to}`)), [arch, sel]);

  const edgePath = (from: string, to: string) => {
    const a = geo.pos[from], b = geo.pos[to];
    if (desktop) {
      if (a.x === b.x) {
        // same stage: vertical
        const x = a.x + a.w / 2;
        const [y1, y2] = a.y < b.y ? [a.y + a.h, b.y] : [a.y, b.y + b.h];
        return { d: `M ${x} ${y1} L ${x} ${y2}`, mid: { x, y: (y1 + y2) / 2 }, room: Infinity };
      }
      const x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2;
      const mx = (x1 + x2) / 2;
      return { d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`, mid: { x: mx, y: (y1 + y2) / 2 }, room: x2 - x1 };
    }
    if (a.y === b.y) {
      const y = a.y + a.h / 2;
      const [x1, x2] = a.x < b.x ? [a.x + a.w, b.x] : [a.x, b.x + b.w];
      // Short horizontal hop between neighbours: `room` is the visible gap a label must fit in.
      return { d: `M ${x1} ${y} L ${x2} ${y}`, mid: { x: (x1 + x2) / 2, y }, room: Math.abs(x2 - x1) };
    }
    const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y;
    const my = (y1 + y2) / 2;
    return { d: `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`, mid: { x: (x1 + x2) / 2, y: my }, room: Infinity };
  };

  return (
    <div className={cn("grid gap-8", compact && "gap-6")}>
      <div className="relative">
        <div className="scrollbar-none overflow-x-auto border border-line bg-coal/60 p-3 md:p-5" data-cursor="Explore">
          <svg
            viewBox={`0 0 ${geo.width} ${geo.height}`}
            className="mx-auto block h-auto"
            style={{ width: "100%", minWidth: desktop ? Math.min(geo.width, 760) : geo.width * 0.72, maxWidth: desktop ? geo.width * 1.15 : 520 }}
            role="group"
            aria-label={`${arch.title} diagram. Use the buttons to inspect each component.`}
          >
            <defs>
              <marker id={`arrow-${arch.id}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L8 4 L0 8 z" fill="var(--color-line-strong)" />
              </marker>
              <marker id={`arrow-lit-${arch.id}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L8 4 L0 8 z" fill="var(--color-signal)" />
              </marker>
            </defs>

            {arch.edges.map((e) => {
              const k = `${e.from}>${e.to}`;
              const on = lit.has(k);
              const { d, mid, room } = edgePath(e.from, e.to);
              // Only draw a label where it fits between the boxes; otherwise nodes would cover it.
              const showLabel = !!e.label && e.label.length * 6.8 + 10 <= room;
              return (
                <g key={k}>
                  <path d={d} fill="none" stroke={on ? "var(--color-signal)" : "var(--color-line-strong)"} strokeWidth={on ? 1.5 : 1} markerEnd={`url(#${on ? "arrow-lit-" : "arrow-"}${arch.id})`} style={{ transition: "stroke .35s" }} />
                  {direct.has(k) && <path d={d} fill="none" stroke="var(--color-bone)" strokeWidth={1.5} className="edge-flow" />}
                  {showLabel && e.label && (
                    <g transform={`translate(${mid.x} ${mid.y})`}>
                      <rect x={-e.label.length * 3.4 - 5} y={-8} width={e.label.length * 6.8 + 10} height={16} fill="var(--color-obsidian)" />
                      <text textAnchor="middle" dominantBaseline="central" fontSize="9.5" className="font-mono uppercase" letterSpacing="0.6" fill={on ? "var(--color-signal)" : "var(--color-concrete)"}>
                        {e.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {arch.nodes.map((n) => {
              const p = geo.pos[n.id];
              const isSel = n.id === sel;
              const onPath = [...lit].some((k) => k.split(">").includes(n.id));
              const fill = isSel ? "var(--color-signal)" : "var(--color-obsidian)";
              const text = isSel ? "#050505" : onPath ? "var(--color-bone)" : "var(--color-ash)";
              const stroke = isSel ? "var(--color-signal)" : onPath ? "var(--color-bone)" : "var(--color-line-strong)";
              return (
                <g
                  key={n.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  onClick={() => {
                    setSel(n.id);
                    blip();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSel(n.id);
                      blip();
                    }
                  }}
                  className="cursor-pointer outline-none [&:focus-visible>.focus-ring]:opacity-100"
                >
                  <rect className="focus-ring opacity-0" x={p.x - 4} y={p.y - 4} width={p.w + 8} height={p.h + 8} fill="none" stroke="var(--color-signal)" strokeDasharray="3 3" />
                  {n.kind === "decision" ? (
                    <path d={`M ${p.x + 10} ${p.y} H ${p.x + p.w - 10} L ${p.x + p.w} ${p.y + p.h / 2} L ${p.x + p.w - 10} ${p.y + p.h} H ${p.x + 10} L ${p.x} ${p.y + p.h / 2} Z`} fill={fill} stroke={stroke} style={{ transition: "fill .3s, stroke .3s" }} />
                  ) : (
                    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={n.kind === "store" ? 14 : 0} fill={fill} stroke={stroke} strokeDasharray={n.kind === "human" ? "5 3" : undefined} style={{ transition: "fill .3s, stroke .3s" }} />
                  )}
                  <text aria-hidden x={p.x + 12} y={p.y + 18} fontSize={desktop ? 8.5 : 10} className="font-mono uppercase" letterSpacing="0.8" fill={isSel ? "#050505" : "var(--color-concrete)"}>
                    {n.kind === "io" ? "i/o" : n.kind ?? "process"}
                  </text>
                  <text x={p.x + 12} y={p.y + 37} fontSize={desktop ? 13 : 15} className="font-sans" fontWeight={500} fill={text}>
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="label mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.6875rem]">
          <span>▭ process</span>
          <span>⬭ data store</span>
          <span>⬡ decision</span>
          <span>┅ human in the loop</span>
          <span className="text-signal">— active path</span>
        </div>
      </div>

      {/* Inspector */}
      <div aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-6 border-t border-signal pt-5 md:grid-cols-12"
          >
            <div className="md:col-span-5">
            <p className="label">{KIND_LABEL[selected.kind ?? "process"]}</p>
            <h4 className="mt-2 font-display text-3xl leading-none tracking-tight">{selected.label}</h4>
            <p className="mt-4 text-pretty leading-relaxed text-ash">{selected.responsibility}</p>
            </div>
            <div className="md:col-span-7">
            <dl className="grid grid-cols-2 gap-4 text-sm md:pt-1">
              <div>
                <dt className="label">Input</dt>
                <dd className="mt-1.5 text-bone">{selected.input}</dd>
              </div>
              <div>
                <dt className="label">Output</dt>
                <dd className="mt-1.5 text-bone">{selected.output}</dd>
              </div>
            </dl>
            {selected.tech.length > 0 && (
              <div className="mt-5">
                <p className="label">Technologies</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {selected.tech.map((t) => (
                    <li key={t} className="chip">
                      {techName(t)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
