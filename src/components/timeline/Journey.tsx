"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { MaskHeading } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { timeline } from "@/data/experience";
import { techName } from "@/data/skills";
import { projectBySlug } from "@/data/projects";
import { prefersReducedMotion } from "@/lib/gsap";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

const KIND: Record<string, string> = {
  education: "Education",
  experience: "Experience",
  certification: "Certification",
  project: "Project",
  achievement: "Achievement",
  learning: "Learning",
};

/* Filters group the entry kinds the way a reader asks: what did you do, what did you study, what can you prove. */
const FILTERS = [
  { id: "all", label: "All", kinds: null },
  { id: "work", label: "Work & projects", kinds: ["experience", "project", "achievement"] },
  { id: "study", label: "Study", kinds: ["education", "learning"] },
  { id: "certs", label: "Certificates", kinds: ["certification"] },
] as const;

function Detail({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="label">{title}</p>
      <ul className="mt-3 space-y-2">
        {items.map((r) => (
          <li key={r} className="flex gap-3 text-sm leading-relaxed text-ash">
            <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-signal" />
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Journey() {
  const [open, setOpen] = useState<string | null>(timeline[0].id);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const kinds = FILTERS.find((f) => f.id === filter)?.kinds as readonly string[] | null;
  const items = kinds ? timeline.filter((t) => kinds.includes(t.kind)) : timeline;
  const list = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // A progress line that follows reading position (scrubbed, never hijacks scrolling).
  useEffect(() => {
    if (!list.current || !bar.current || prefersReducedMotion()) return;
    const ol = list.current, b = bar.current;
    // Passive scroll + one rect read per frame, only while the list is near the viewport.
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = ol.getBoundingClientRect();
      const line = window.innerHeight * 0.7;
      const p = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)));
      b.style.transform = `scaleY(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    b.style.transform = "scaleY(0)";
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      } else window.removeEventListener("scroll", onScroll);
    }, { rootMargin: "50% 0px" });
    io.observe(ol);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      b.style.transform = "";
    };
  }, []);

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionLabel code="06" label="Experience" />
        <div className="mt-12 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <MaskHeading id="journey-title" lines={["EXPERIENCE", "& STUDY."]} className="text-[length:var(--text-section)]" />
              <p className="mt-6 max-w-xs text-pretty text-sm leading-relaxed text-ash">
                Internships, study and certificates, newest first. Open an entry for what I did, the tools I used and links to proof where I have
                them.
              </p>
              <div role="group" aria-label="Filter entries" className="mt-6 flex flex-wrap gap-2">
                {FILTERS.map((f) => {
                  const n = f.kinds ? timeline.filter((t) => (f.kinds as readonly string[]).includes(t.kind)).length : timeline.length;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={filter === f.id}
                      onClick={() => setFilter(f.id)}
                      className={cn("chip", filter === f.id ? "border-signal text-signal" : "hover:text-bone")}
                    >
                      {f.label} <span className="tabular-nums text-concrete">{n}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <ol ref={list} className="relative lg:col-span-8">
            <div aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-line md:left-[9.5rem]" />
            <div ref={bar} aria-hidden className="absolute bottom-0 left-0 top-0 w-px origin-top bg-signal md:left-[9.5rem]" />
            {items.map((item) => {
              const isOpen = open === item.id;
              return (
                <li key={item.id} className="relative border-b border-line pl-6 md:pl-0">
                  <span
                    aria-hidden
                    className={cn("absolute left-[-3px] top-8 h-[7px] w-[7px] transition-colors md:left-[calc(9.5rem-3px)]", isOpen ? "bg-signal" : "bg-concrete")}
                  />
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`tl-${item.id}`}
                      onClick={() => {
                        setOpen(isOpen ? null : item.id);
                        blip();
                      }}
                      className="group grid w-full gap-1 py-6 text-left md:grid-cols-[9.5rem_1fr_auto] md:gap-0"
                    >
                      <span className="label pt-1.5 tabular-nums md:pr-6">{item.period}</span>
                      <span className="md:pl-8">
                        <span className="label text-[0.6875rem]">
                          {KIND[item.kind]}
                          {item.current && <span className="ml-2 border border-signal/50 px-1.5 py-px text-signal">Current</span>}
                        </span>
                        <span className={cn("mt-1 block font-display text-[clamp(1.3rem,2.3vw,2rem)] leading-[1.05] tracking-tight transition-colors", isOpen ? "text-bone" : "text-ash group-hover:text-bone")}>
                          {item.title}
                        </span>
                        <span className="mt-1 block text-sm text-concrete">{item.org}</span>
                      </span>
                      <span aria-hidden className={cn("label hidden pt-1.5 md:block", isOpen && "text-signal")}>
                        {isOpen ? "Close —" : "Open +"}
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`tl-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-8 pb-8 md:ml-[9.5rem] md:pl-8 lg:grid-cols-2">
                          <p className="text-pretty leading-relaxed text-bone lg:col-span-2">{item.summary}</p>
                          <Detail title={item.kind === "certification" ? "Covers" : "Responsibilities"} items={item.responsibilities} />
                          <Detail title="Contributions" items={item.contributions} />
                          <Detail title="What I took from it" items={item.lessons} />
                                          {!!item.links?.length && (
                            <div className="lg:col-span-2">
                              <p className="label">Proof</p>
                              <ul className="mt-3 flex flex-wrap gap-2">
                                {item.links.map((l) => (
                                  <li key={l.href}>
                                    <a href={l.href} target="_blank" rel="noopener" className="chip hover:border-signal hover:text-signal">
                                      {l.label} <ArrowUpRight size={12} aria-hidden />
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
          {!!(item.tech?.length || item.projects?.length) && (
                            <div className="space-y-6">
                              {item.tech?.length ? (
                                <div>
                                  <p className="label">Technologies</p>
                                  <ul className="mt-3 flex flex-wrap gap-1.5">
                                    {item.tech.map((t) => (
                                      <li key={t} className="chip">
                                        {techName(t)}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : null}
                              {item.projects?.length ? (
                                <div>
                                  <p className="label">Related work</p>
                                  <ul className="mt-3 space-y-1.5">
                                    {item.projects.map((s) => (
                                      <li key={s}>
                                        <Link href={`/work/${s}`} className="group inline-flex items-center gap-1.5 text-bone hover:text-signal" data-cursor="View">
                                          {projectBySlug[s]?.title}
                                          <ArrowUpRight size={13} aria-hidden className="text-concrete group-hover:text-signal" />
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
