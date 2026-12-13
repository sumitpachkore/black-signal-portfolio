"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { MaskHeading } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { nextStep, phases, timeline } from "@/data/experience";
import { techName } from "@/data/skills";
import { projectBySlug } from "@/data/projects";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { TimelineItem } from "@/types";

const KIND: Record<TimelineItem["kind"], string> = {
  education: "Education",
  experience: "Internship",
  certification: "Certificate",
  project: "Project",
  achievement: "Achievement",
  learning: "Learning",
};

const phaseAt = Object.fromEntries(phases.map((p) => [p.first, p]));

function List({ title, items }: { title: string; items?: string[] }) {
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

const hasDetails = (i: TimelineItem) => !!(i.responsibilities?.length || i.contributions?.length || i.lessons?.length || i.links?.length || i.projects?.length);

function Entry({ item }: { item: TimelineItem }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="relative pb-8 pl-7 md:pl-8">
      <span
        aria-hidden
        className={cn("absolute left-[-5px] top-1.5 h-[9px] w-[9px] border", item.current ? "border-signal bg-signal" : "border-concrete bg-obsidian")}
      />
      <p className="label flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="label-strong tabular-nums">{item.period}</span>
        <span>{KIND[item.kind]}</span>
        {item.current && <span className="border border-signal/50 px-1.5 py-px text-signal">Now</span>}
      </p>
      <h4 className="mt-1.5 font-display text-[clamp(1.15rem,1.6vw,1.45rem)] leading-[1.15] tracking-tight text-bone">{item.title}</h4>
      <p className="mt-0.5 text-sm text-concrete">{item.org}</p>
      <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-ash">{item.summary}</p>

      {item.tech?.length ? (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Skills">
          {item.tech.map((t) => (
            <li key={t} className="border border-line px-2 py-0.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-ash">
              {techName(t)}
            </li>
          ))}
        </ul>
      ) : null}

      {hasDetails(item) && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`tl-${item.id}`}
          onClick={() => {
            setOpen((o) => !o);
            blip();
          }}
          className="label mt-3 inline-flex items-center gap-1.5 py-1 transition-colors hover:text-bone aria-expanded:text-signal"
        >
          {open ? <Minus size={12} aria-hidden /> : <Plus size={12} aria-hidden />}
          {open ? "Hide details" : "Details & proof"}
        </button>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`tl-${item.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid gap-6 border-l border-line pl-5 lg:grid-cols-2">
              <List title={item.kind === "certification" || item.kind === "learning" ? "Covers" : "What I did"} items={item.responsibilities} />
              <List title="Contributions" items={item.contributions} />
              <List title="What I took from it" items={item.lessons} />
              {item.projects?.length || item.links?.length ? (
                <div>
                  <p className="label">Proof</p>
                  <ul className="mt-3 space-y-1.5">
                    {item.projects?.map((s) => (
                      <li key={s}>
                        <Link href={`/work/${s}`} className="group inline-flex items-center gap-1.5 text-sm text-bone hover:text-signal" data-cursor="View">
                          Case study: {projectBySlug[s]?.shortTitle ?? projectBySlug[s]?.title}
                          <ArrowUpRight size={13} aria-hidden className="text-concrete group-hover:text-signal" />
                        </Link>
                      </li>
                    ))}
                    {item.links?.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-sm text-bone hover:text-signal">
                          {l.label}
                          <ArrowUpRight size={13} aria-hidden className="text-concrete group-hover:text-signal" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function Journey() {
  // The phase being read is the last marker that has passed the middle of the screen.
  const [inView, setInView] = useState(phases[0].id);
  useEffect(() => {
    const els = phases.map((p) => document.getElementById(`phase-${p.id}`)).filter(Boolean) as HTMLElement[];
    const update = () => {
      let cur = phases[0].id;
      for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.5) cur = el.id.replace("phase-", "");
      setInView(cur);
    };
    const io = new IntersectionObserver(update, { rootMargin: "0px 0px -50% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(`phase-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-16 md:py-20">
      <div className="shell">
        <SectionLabel code="06" label="Experience" />
        <div className="mt-8 grid gap-10 md:mt-10 lg:grid-cols-12 lg:gap-6">
          {/* Side summary: the whole journey at a glance, sticky while the timeline scrolls. */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <MaskHeading id="journey-title" lines={["THE JOURNEY", "SO FAR."]} className="text-[length:var(--text-section)]" />
              <p className="mt-5 max-w-sm text-pretty text-sm leading-relaxed text-ash">
                Everything I&apos;ve learned and built, oldest first: where I started, how I moved forward, and where I am now. Each entry lists the
                skills it gave me, with proof under Details.
              </p>
              <nav aria-label="Journey" className="mt-8">
                <ol className="border-l border-line">
                  {phases.map((p) => {
                    const here = inView === p.id;
                    return (
                      <li key={p.id} className="relative pb-5 pl-5">
                        <span aria-hidden className={cn("absolute left-[-5px] top-1 h-[9px] w-[9px] border transition-colors", here ? "border-signal bg-signal" : "border-concrete bg-obsidian")} />
                        <a href={`#phase-${p.id}`} onClick={jump(p.id)} aria-current={here ? "step" : undefined} className="group block">
                          <span className={cn("label block transition-colors", here && "text-signal")}>
                            {p.code} · {p.years}
                          </span>
                          <span className={cn("mt-0.5 block font-display text-lg leading-tight tracking-tight transition-colors", here ? "text-bone" : "text-ash group-hover:text-bone")}>
                            {p.label}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                  <li className="relative pl-5">
                    <span aria-hidden className="absolute left-[-5px] top-1 h-[9px] w-[9px] border border-dashed border-concrete bg-obsidian" />
                    <span className="label block">Next · {nextStep.years}</span>
                    <span className="mt-0.5 block font-display text-lg leading-tight tracking-tight text-concrete">{nextStep.title}</span>
                  </li>
                </ol>
              </nav>
            </div>
          </div>

          {/* One continuous timeline */}
          <ol className="relative border-l border-line lg:col-span-8">
            {timeline.map((item) => {
              const phase = phaseAt[item.id];
              return (
                <Fragment key={item.id}>
                  {phase && (
                    <li id={`phase-${phase.id}`} className="relative scroll-mt-24 pb-6 pl-7 pt-2 md:pl-8">
                      <span aria-hidden className="absolute left-[-7px] top-3 h-[13px] w-[13px] bg-signal" />
                      <p className="label text-signal">
                        {phase.code} · {phase.years}
                      </p>
                      <h3 className="mt-1 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.05] tracking-tight">{phase.label}</h3>
                      <p className="mt-1 text-sm text-ash">{phase.note}</p>
                    </li>
                  )}
                  <Entry item={item} />
                </Fragment>
              );
            })}
            <li className="relative pl-7 md:pl-8">
              <span aria-hidden className="absolute left-[-7px] top-1 h-[13px] w-[13px] border border-dashed border-concrete bg-obsidian" />
              <p className="label">Next · {nextStep.years}</p>
              <p className="mt-1 font-display text-xl tracking-tight text-concrete">{nextStep.title}</p>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
