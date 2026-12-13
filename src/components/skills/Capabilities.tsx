"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { skillCategories, techById, techs } from "@/data/skills";
import { projectsUsing, relatedTechs } from "@/data/projects";
import { timeline } from "@/data/experience";
import type { SkillCategoryId } from "@/types";
import { blip } from "@/lib/sound";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

/* Geometry for the radial "universe": every tool on one ring, grouped by category with gaps. */
const SIZE = 820;
const C = SIZE / 2;
const R = 270;
const GAP = 1.6; // empty slots between categories
/** Round geometry so server (Node) and browser trig agree exactly (avoids hydration mismatches). */
const r2 = (v: number) => Math.round(v * 100) / 100;

const layout = (() => {
  const order = skillCategories.flatMap((c) => techs.filter((t) => t.category === c.id));
  const slots = order.length + GAP * skillCategories.length;
  const step = (Math.PI * 2) / slots;
  const pos: Record<string, { x: number; y: number; a: number }> = {};
  const arcs: { id: SkillCategoryId; a0: number; a1: number; code: string }[] = [];
  let cursor = -Math.PI / 2 + step;
  for (const cat of skillCategories) {
    const items = order.filter((t) => t.category === cat.id);
    const a0 = cursor;
    for (const t of items) {
      pos[t.id] = { x: r2(C + R * Math.cos(cursor)), y: r2(C + R * Math.sin(cursor)), a: r2(cursor) };
      cursor += step;
    }
    arcs.push({ id: cat.id, a0: r2(a0 - step * 0.35), a1: r2(cursor - step * 0.65), code: cat.code });
    cursor += step * GAP;
  }
  return { pos, arcs };
})();

function arcPath(a0: number, a1: number, r: number) {
  const x0 = r2(C + r * Math.cos(a0)), y0 = r2(C + r * Math.sin(a0));
  const x1 = r2(C + r * Math.cos(a1)), y1 = r2(C + r * Math.sin(a1));
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}

function chord(a: string, b: string) {
  const p = layout.pos[a], q = layout.pos[b];
  return `M ${p.x} ${p.y} Q ${C + (p.x + q.x - 2 * C) * 0.12} ${C + (p.y + q.y - 2 * C) * 0.12} ${q.x} ${q.y}`;
}

export function Capabilities() {
  const [category, setCategory] = useState<SkillCategoryId | null>("generative");
  const [selected, setSelected] = useState<string | null>("structured-outputs");
  const [hover, setHover] = useState<string | null>(null);
  const large = useMediaQuery("(min-width: 1024px)");

  const focus = hover ?? selected;
  const focusTech = focus ? techById[focus] : null;
  const related = useMemo(() => (selected ? relatedTechs(selected) : []), [selected]);
  const usedAll = useMemo(() => (selected ? projectsUsing(selected) : []), [selected]);
  const used = usedAll.filter((u) => u.status !== "concept");
  const planned = usedAll.filter((u) => u.status === "concept");
  // Internships, courses and study where the tool appears, so tools from work outside the project list still show where they came from.
  const usedAt = selected ? timeline.filter((t) => t.tech?.includes(selected) && t.kind !== "project") : [];

  const pick = (id: string) => {
    setSelected((s) => (s === id ? null : id));
    setCategory(techById[id].category);
    blip();
  };

  return (
    <section id="capabilities" aria-labelledby="cap-title" className="relative py-16 md:py-20">
      <div className="shell">
        <SectionLabel code="03" label="Skills" />
        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-6">
          {/* Category explorer: the accessible, keyboard-first control for the whole section */}
          <div className="lg:col-span-4">
            {/* Split layout: the title lives beside the map rather than above it. */}
            <MaskHeading id="cap-title" lines={["SKILLS &", "TOOLS."]} className="text-[clamp(2.5rem,4.4vw,4.75rem)] leading-[0.9]" />
            <Reveal>
              <p data-reveal className="mt-5 text-pretty leading-relaxed text-ash">
                Grouped by area. Pick a tool to see what I used it for and which project it was in. I&apos;ve left out anything I
                haven&apos;t actually used.
              </p>
              <p data-reveal className="label mt-4">
                {techs.length} tools · {skillCategories.length} areas · lines join tools used in the same project
              </p>
            </Reveal>
            <ul className="mt-10 border-t border-line">
              {skillCategories.map((cat) => {
                const open = category === cat.id;
                const items = techs.filter((t) => t.category === cat.id);
                return (
                  <li key={cat.id} className="border-b border-line">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`cat-${cat.id}`}
                        onClick={() => {
                          setCategory(open ? null : cat.id);
                          blip();
                        }}
                        className="group flex w-full items-center gap-4 py-4 text-left"
                      >
                        <span className={cn("label w-6", open && "text-signal")}>{cat.code}</span>
                        <span className={cn("flex-1 font-display text-xl tracking-tight transition-colors md:text-2xl", open ? "text-bone" : "text-ash group-hover:text-bone")}>
                          {cat.label}
                        </span>
                        <span className="label tabular-nums">{String(items.length).padStart(2, "0")}</span>
                        {open ? <Minus size={14} className="text-signal" aria-hidden /> : <Plus size={14} className="text-concrete" aria-hidden />}
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={`cat-${cat.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-3 pl-10 text-sm text-concrete">{cat.blurb}</p>
                          <ul className="flex flex-wrap gap-2 pb-5 pl-10" aria-label={`${cat.label} tools`}>
                            {items.map((t) => (
                              <li key={t.id}>
                                <button
                                  type="button"
                                  className="chip hover:border-line-strong hover:text-bone"
                                  aria-pressed={selected === t.id}
                                  onClick={() => pick(t.id)}
                                  onMouseEnter={() => setHover(t.id)}
                                  onMouseLeave={() => setHover(null)}
                                  onFocus={() => setHover(t.id)}
                                  onBlur={() => setHover(null)}
                                  aria-describedby="tech-readout"
                                >
                                  {t.name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Radial universe (pointer enhancement; the list on the left is the accessible control) */}
          {large && (
          <div className="relative hidden lg:col-span-8 lg:block">
            <svg viewBox={`-80 -80 ${SIZE + 160} ${SIZE + 160}`} className="mx-auto w-full max-w-[52rem]" aria-hidden>
              <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-line)" />
              <circle cx={C} cy={C} r={R * 0.42} fill="none" stroke="var(--color-line)" strokeDasharray="2 6" />
              {layout.arcs.map((a) => (
                <g key={a.id}>
                  <path d={arcPath(a.a0, a.a1, R - 18)} fill="none" stroke={category === a.id ? "var(--color-signal)" : "var(--color-line-strong)"} strokeWidth={category === a.id ? 2 : 1} style={{ transition: "stroke .4s" }} />
                  <text
                    x={r2(C + (R - 40) * Math.cos((a.a0 + a.a1) / 2))}
                    y={r2(C + (R - 40) * Math.sin((a.a0 + a.a1) / 2))}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-mono"
                    fontSize="11"
                    letterSpacing="1.5"
                    fill={category === a.id ? "var(--color-signal)" : "var(--color-concrete)"}
                  >
                    {a.code}
                  </text>
                </g>
              ))}

              {/* Connections: tools used together in real (non-concept) projects */}
              <AnimatePresence>
                {selected &&
                  related.map((r, i) => (
                    <motion.path
                      key={`${selected}-${r}`}
                      d={chord(selected, r)}
                      fill="none"
                      stroke="var(--color-signal)"
                      strokeWidth={1}
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.75 }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.9, delay: i * 0.025, ease: [0.16, 1, 0.3, 1] }}
                    />
                  ))}
              </AnimatePresence>

              {techs.map((t) => {
                const p = layout.pos[t.id];
                const deg = r2((p.a * 180) / Math.PI);
                const flip = deg > 90 && deg < 270;
                const isSel = selected === t.id;
                const isRel = related.includes(t.id);
                const inCat = category === t.category;
                const dim = selected ? !isSel && !isRel : category ? !inCat : false;
                return (
                  <g
                    key={t.id}
                    onClick={() => pick(t.id)}
                    onMouseEnter={() => setHover(t.id)}
                    onMouseLeave={() => setHover(null)}
                    className="cursor-pointer"
                    style={{ opacity: dim ? 0.28 : 1, transition: "opacity .4s" }}
                  >
                    <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
                    <circle cx={p.x} cy={p.y} r={isSel ? 6 : 3.5} fill={isSel || isRel ? "var(--color-signal)" : "var(--color-bone)"} style={{ transition: "r .3s" }} />
                    <text
                      transform={`translate(${p.x} ${p.y}) rotate(${flip ? deg + 180 : deg}) translate(${flip ? -14 : 14} 0)`}
                      textAnchor={flip ? "end" : "start"}
                      dominantBaseline="middle"
                      fontSize="12.5"
                      className="font-mono uppercase"
                      letterSpacing="0.6"
                      fill={isSel ? "var(--color-signal)" : hover === t.id ? "var(--color-bone)" : "var(--color-ash)"}
                    >
                      {t.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Centre readout */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-[34%] text-center">
                {focusTech ? (
                  <>
                    <p className="label text-signal">{skillCategories.find((c) => c.id === focusTech.category)?.label}</p>
                    <p className="mt-2 font-display text-[clamp(1.4rem,2.2vw,2.2rem)] leading-none tracking-tight">{focusTech.name}</p>
                    <p className="mt-3 text-[0.8125rem] leading-snug text-ash">{focusTech.description}</p>
                  </>
                ) : (
                  <p className="label">Hover or select a tool</p>
                )}
              </div>
            </div>
          </div>
          )}
        </div>

        {/* Inspector: description + projects + related tools for the selected tool */}
        <div id="tech-readout" className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-12 md:gap-6" aria-live="polite">
          {selected ? (
            <>
              <div className="md:col-span-4">
                <p className="label">Selected</p>
                <p className="mt-2 font-display text-3xl tracking-tight text-signal">{techById[selected].name}</p>
                <p className="mt-3 text-sm leading-relaxed text-ash lg:hidden">{techById[selected].description}</p>
              </div>
              <div className="md:col-span-4">
                <p className="label">Used in</p>
                {used.length ? (
                  <ul className="mt-3 space-y-2">
                    {used.map((u) => (
                      <li key={u.title} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {u.slug ? (
                          <Link href={`/work/${u.slug}`} className="group inline-flex items-center gap-1.5 text-bone hover:text-signal" data-cursor="View">
                            {u.title}
                            <ArrowUpRight size={13} aria-hidden className="text-concrete group-hover:text-signal" />
                          </Link>
                        ) : (
                          <span className="text-bone">{u.title} <span className="label">· academic</span></span>
                        )}
                        <StatusBadge status={u.status} className="text-[0.6875rem]" />
                      </li>
                    ))}
                  </ul>
                ) : (
                  !usedAt.length && <p className="mt-3 text-sm text-ash">Coursework and tooling. Not tied to a built project yet.</p>
                )}
                {usedAt.length > 0 && (
                  <p className="mt-4 text-sm leading-relaxed text-ash">
                    Also at:{" "}
                    {usedAt.map((t, i) => (
                      <span key={t.id}>
                        {i > 0 && ", "}
                        <a href="#journey" className="text-bone underline decoration-line-strong underline-offset-4 hover:text-signal">
                          {t.org.split(",")[0]}
                        </a>
                      </span>
                    ))}
                  </p>
                )}
                {planned.length > 0 && (
                  <p className="mt-4 text-sm leading-relaxed text-concrete">
                    Planned for: {planned.map((u) => u.title).join(", ")} <span className="label">(concepts)</span>
                  </p>
                )}
              </div>
              <div className="md:col-span-4">
                <p className="label">Shipped alongside</p>
                {related.length ? (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {related.map((r) => (
                      <li key={r}>
                        <button type="button" className="chip hover:border-signal hover:text-signal" onClick={() => pick(r)}>
                          {techById[r]?.name ?? r}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-ash">No completed or in-build project pairs it with other tools yet.</p>
                )}
              </div>
            </>
          ) : (
            <p className="label md:col-span-12">Select a tool to see the projects that used it.</p>
          )}
        </div>
      </div>
    </section>
  );
}
