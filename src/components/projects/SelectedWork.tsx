"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProjectVisual } from "@/components/projects/ProjectVisual";
import { academicProjects, categoryMeta, projects, statusMeta } from "@/data/projects";
import { techName } from "@/data/skills";
import type { ProjectCategory, ProjectStatus } from "@/types";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

type CatFilter = "all" | ProjectCategory;

export function SelectedWork() {
  const [cat, setCat] = useState<CatFilter>("all");
  const track = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  /* Built work (completed + in development) leads; concepts are listed separately below, never mixed in. */
  const inCat = useMemo(() => projects.filter((p) => cat === "all" || p.categories.includes(cat)), [cat]);
  const list = useMemo(() => inCat.filter((p) => p.status !== "concept"), [inCat]);
  const concepts = useMemo(() => inCat.filter((p) => p.status === "concept"), [inCat]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { completed: 0, "in-development": 0, concept: 0 };
    projects.forEach((p) => c[p.status]++);
    return c;
  }, []);

  /* Track state (progress + arrows) */
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      setCanPrev(el.scrollLeft > 4);
      setCanNext(el.scrollLeft < max - 4);
    };
    update();
    const settle = window.setTimeout(update, 700); // after filter exit animations finish
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      clearTimeout(settle);
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [list]);

  /* Mouse drag-to-scroll (desktop). Touch and trackpads use native scrolling. */
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let startX = 0, startLeft = 0, dragging = false, moved = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5 && !moved) {
        moved = true;
        el.style.scrollSnapType = "none";
        el.setPointerCapture(e.pointerId);
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      el.style.scrollSnapType = "";
    };
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, []);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    blip();
  };

  return (
    <section id="work" aria-labelledby="work-title" className="relative py-16 md:py-20">
      <div className="shell">
        <SectionLabel code="01" label="Projects" />
        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12">
          <MaskHeading id="work-title" lines={["PROJECTS."]} className="text-[length:var(--text-section)] md:col-span-7" />
          <Reveal className="self-end md:col-span-5">
            <p data-reveal className="text-pretty leading-relaxed text-ash">
              Finished work first, then the one I&apos;m still building. Each opens a case study with what I built, how
              it works, what I measured and what I&apos;d change.
            </p>
            <ul data-reveal className="mt-5 flex flex-wrap gap-x-6 gap-y-2" aria-label="Project status counts">
              {(Object.keys(statusMeta) as ProjectStatus[]).map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <StatusBadge status={s} />
                  <span className="label tabular-nums">{String(counts[s]).padStart(2, "0")}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Filters */}
        <div className="mt-12 flex flex-col gap-4 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by category" className="scrollbar-none -mx-[clamp(1.125rem,3.4vw,3rem)] flex gap-1.5 overflow-x-auto px-[clamp(1.125rem,3.4vw,3rem)] md:mx-0 md:flex-wrap md:px-0 [&>button]:shrink-0">
            {(["all", ...Object.keys(categoryMeta)] as CatFilter[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => {
                  setCat(c);
                  blip();
                  track.current?.scrollTo({ left: 0 });
                }}
                className="chip hover:text-bone"
              >
                {c === "all" ? "All work" : categoryMeta[c]}
              </button>
            ))}
          </div>
        </div>
        <p className="label mt-4" aria-live="polite">
          {String(list.filter((p) => p.status === "completed").length).padStart(2, "0")} completed · {String(list.filter((p) => p.status !== "completed").length).padStart(2, "0")} in development · {String(concepts.length).padStart(2, "0")} concepts
        </p>
      </div>

      {/* Track: vertical on mobile, horizontal (native scroll, snap, drag, keys) from md */}
      <div className="relative mt-8">
        <ul
          ref={track}
          aria-label="Projects"
          data-cursor="drag"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); page(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); page(-1); }
          }}
          className="shell scrollbar-none flex flex-col gap-16 md:snap-x md:snap-mandatory md:flex-row md:gap-6 md:overflow-x-auto md:pb-4 md:[scroll-padding-inline:clamp(1.125rem,3.4vw,3rem)] md:focus-visible:outline-offset-[-2px]"
        >
          <AnimatePresence initial={false}>
            {list.map((p, i) => (
              <motion.li
                key={p.slug}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0 } }}
                transition={{ duration: 0.5, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                className="w-full shrink-0 md:w-[min(46rem,62vw)] md:snap-start lg:w-[min(46rem,44vw)]"
              >
                <Link href={`/work/${p.slug}`} className="group block" data-cursor="View" draggable={false}>
                  <div className="relative overflow-hidden border border-line transition-colors duration-500 group-hover:border-line-strong">
                    <div className="transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.025]">
                      {p.screenshots?.length ? (
                        // Real screenshots replace the illustration when they exist.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.screenshots[0].src}
                          alt={p.screenshots[0].alt}
                          loading="lazy"
                          draggable={false}
                          className="block aspect-[16/10] w-full object-cover object-top"
                        />
                      ) : (
                        <ProjectVisual variant={p.visual} title={p.title} />
                      )}
                    </div>
                    <div className="absolute bottom-0 right-0 flex items-center gap-3 border-l border-t border-line bg-obsidian px-3 py-2">
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-start gap-x-4">
                    <span className="label pt-2 text-signal">{p.index}</span>
                    <div>
                      <h3 className="text-[clamp(1.75rem,3.1vw,3rem)] leading-[0.95]">
                        <span className="bg-[linear-gradient(var(--color-signal),var(--color-signal))] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:bg-[length:100%_2px]">
                          {p.title}
                        </span>
                      </h3>
                      <p className="label mt-3">{p.kicker}</p>
                    </div>
                    <ArrowUpRight size={22} className="mt-1 text-concrete transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-signal" aria-hidden />
                  </div>
                  <p className="mt-4 max-w-xl pl-[calc(1.5rem+1rem)] text-pretty text-sm leading-relaxed text-ash">{p.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5 pl-[calc(1.5rem+1rem)]" aria-label="Stack">
                    {p.stack.slice(0, 5).map((t) => (
                      <li key={t} className="chip">
                        {techName(t)}
                      </li>
                    ))}
                    {p.stack.length > 5 && <li className="chip">+{p.stack.length - 5}</li>}
                  </ul>
                </Link>
                {/* Proof row sits outside the card link: links can't nest. */}
                {(p.tests || p.repo) && (
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 pl-[calc(1.5rem+1rem)]">
                    {p.tests ? (
                      p.ci ? (
                        <a href={p.ci} target="_blank" rel="noopener noreferrer" className="label text-bone transition-colors hover:text-signal">
                          {p.tests} tests · run on every push
                        </a>
                      ) : (
                        <span className="label text-bone">{p.tests} tests</span>
                      )
                    ) : null}
                    {p.repo && (
                      <a
                        href={p.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.title} code on GitHub (opens in a new tab)`}
                        className="label inline-flex items-center gap-1 text-bone transition-colors hover:text-signal"
                      >
                        Code on GitHub
                        <ArrowUpRight size={13} aria-hidden />
                      </a>
                    )}
                  </div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
          {list.length === 0 && <li className="label py-16">No built project in this category yet. See the concepts below.</li>}
          <li aria-hidden className="hidden w-px shrink-0 md:block" />
        </ul>

        {/* Desktop track controls */}
        <div className="shell mt-8 hidden items-center gap-6 md:flex">
          <div className="relative h-px flex-1 bg-line" aria-hidden>
            <div className="absolute inset-y-0 left-0 bg-signal" style={{ width: `${Math.max(6, progress * 100)}%`, transition: "width .2s linear" }} />
          </div>
          <span className="label tabular-nums">{String(Math.round(progress * 100)).padStart(3, "0")}%</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => page(-1)} disabled={!canPrev} aria-label="Previous projects" className="grid h-11 w-11 place-items-center border border-line transition-colors hover:border-signal hover:text-signal disabled:opacity-30 disabled:hover:border-line disabled:hover:text-bone">
              <ArrowLeft size={16} aria-hidden />
            </button>
            <button type="button" onClick={() => page(1)} disabled={!canNext} aria-label="Next projects" className="grid h-11 w-11 place-items-center border border-line transition-colors hover:border-signal hover:text-signal disabled:opacity-30 disabled:hover:border-line disabled:hover:text-bone">
              <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* Concepts: compact rows, visibly separate from built work */}
      {concepts.length > 0 && (
        <div className="shell mt-14 md:mt-16">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h3 className="font-display text-2xl tracking-tight md:text-3xl">Experiments &amp; future systems</h3>
            <p className="label">Concepts · scope and architecture only, not built yet</p>
          </div>
          <ul className="mt-6 border-t border-line">
            {concepts.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-1 border-b border-line py-5 transition-colors hover:bg-coal/60 md:grid-cols-12 md:items-center md:gap-6 md:px-2"
                  data-cursor="View"
                >
                  <span className="label pt-1 md:col-span-1 md:pt-0">{p.index}</span>
                  <span className="font-display text-xl leading-tight tracking-tight group-hover:text-signal md:col-span-4">{p.shortTitle}</span>
                  <ArrowUpRight size={18} aria-hidden className="mt-1 text-concrete transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal md:order-last md:col-span-1 md:mt-0 md:justify-self-end" />
                  <span className="col-start-2 text-sm leading-relaxed text-ash md:col-span-4 md:col-start-auto">{p.kicker}</span>
                  <span className="col-start-2 md:col-span-2 md:col-start-auto md:justify-self-end">
                    <StatusBadge status={p.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Archive: collapsed by default so it doesn't lengthen the page */}
      <div className="shell mt-16">
        <details className="group border-y border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
            <span className="label">Archive · academic projects ({String(academicProjects.length).padStart(2, "0")})</span>
            <span aria-hidden className="font-mono text-lg leading-none text-concrete transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="border-t border-line">
            {academicProjects.map((a) => (
              <li key={a.title} className="grid gap-2 border-b border-line py-5 last:border-b-0 md:grid-cols-12 md:gap-6">
                <span className="font-display text-xl tracking-tight md:col-span-4">{a.title}</span>
                <span className="text-sm leading-relaxed text-ash md:col-span-5">{a.description}</span>
                <span className="label md:col-span-3 md:text-right">{a.stack.map(techName).join(" · ")}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
