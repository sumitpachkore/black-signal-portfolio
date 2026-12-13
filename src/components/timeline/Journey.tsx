"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { MaskHeading } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { nextStep, stages, timeline } from "@/data/experience";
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

const byId = Object.fromEntries(timeline.map((t) => [t.id, t]));
const LAST = stages.length - 1;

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

const hasDetails = (i: TimelineItem) =>
  !!(i.responsibilities?.length || i.contributions?.length || i.lessons?.length || i.links?.length || i.projects?.length || i.tech?.length);

function Entry({ item }: { item: TimelineItem }) {
  const [open, setOpen] = useState(false);
  const details = hasDetails(item);
  return (
    <li className="relative pb-10 pl-8 last:pb-0">
      {/* Node on the stage's line */}
      <span
        aria-hidden
        className={cn("absolute left-[-4px] top-1.5 h-[9px] w-[9px] border", item.current ? "border-signal bg-signal" : "border-concrete bg-obsidian")}
      />
      <p className="label flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="label-strong tabular-nums">{item.period}</span>
        <span>{KIND[item.kind]}</span>
        {item.current && <span className="border border-signal/50 px-1.5 py-px text-signal">Current</span>}
      </p>
      <h4 className="mt-2 font-display text-[clamp(1.2rem,1.8vw,1.6rem)] leading-[1.1] tracking-tight text-bone">{item.title}</h4>
      <p className="mt-1 text-sm text-concrete">{item.org}</p>
      <p className="mt-3 max-w-2xl text-pretty text-[0.9375rem] leading-relaxed text-ash">{item.summary}</p>

      {details && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`tl-${item.id}`}
          onClick={() => {
            setOpen((o) => !o);
            blip();
          }}
          className="label mt-4 inline-flex items-center gap-1.5 py-1 transition-colors hover:text-bone aria-expanded:text-signal"
        >
          {open ? <Minus size={12} aria-hidden /> : <Plus size={12} aria-hidden />}
          {open ? "Hide details" : "Details"}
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
            <div className="mt-5 grid gap-8 border-l border-line pl-5 lg:grid-cols-2">
              <List title={item.kind === "certification" || item.kind === "learning" ? "Covers" : "What I did"} items={item.responsibilities} />
              <List title="Contributions" items={item.contributions} />
              <List title="What I took from it" items={item.lessons} />
              {item.tech?.length ? (
                <div>
                  <p className="label">Tools</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {item.tech.map((t) => (
                      <li key={t} className="chip">
                        {techName(t)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {item.projects?.length || item.links?.length ? (
                <div>
                  <p className="label">Links</p>
                  <ul className="mt-3 space-y-1.5">
                    {item.projects?.map((s) => (
                      <li key={s}>
                        <Link href={`/work/${s}`} className="group inline-flex items-center gap-1.5 text-bone hover:text-signal" data-cursor="View">
                          Case study: {projectBySlug[s]?.shortTitle ?? projectBySlug[s]?.title}
                          <ArrowUpRight size={13} aria-hidden className="text-concrete group-hover:text-signal" />
                        </Link>
                      </li>
                    ))}
                    {item.links?.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-bone hover:text-signal">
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
  // Which stage is on screen, so the overview rail can show where you are.
  const [inView, setInView] = useState(stages[0].id);
  useEffect(() => {
    const els = stages.map((s) => document.getElementById(`stage-${s.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setInView(hit.target.id.replace("stage-", ""));
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(`stage-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionLabel code="06" label="Experience" />
        <div className="mt-12 grid gap-8 md:mt-20 md:grid-cols-12">
          <MaskHeading id="journey-title" lines={["THE JOURNEY", "SO FAR."]} className="text-[length:var(--text-section)] md:col-span-7" />
          <p className="self-end text-pretty leading-relaxed text-ash md:col-span-5">
            Four stages, oldest first: from learning to code, to my first internship, to working with language models, to building my own product.
            Each stage lists what I did and the skills I picked up.
          </p>
        </div>

        {/* Overview rail: the whole journey at a glance. */}
        <nav aria-label="Journey stages" className="mt-14 md:mt-20">
          <ol className="scrollbar-none -mx-5 flex snap-x scroll-px-5 gap-0 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {stages.map((s, i) => {
              const here = inView === s.id;
              return (
                <li key={s.id} className="min-w-[11.5rem] snap-start md:min-w-0">
                  <a href={`#stage-${s.id}`} onClick={jump(s.id)} aria-current={here ? "step" : undefined} className="group block pr-4">
                    <span className="relative flex items-center">
                      <span aria-hidden className={cn("h-[9px] w-[9px] shrink-0 border transition-colors", i === LAST ? "border-signal bg-signal" : here ? "border-signal bg-obsidian" : "border-concrete bg-obsidian")} />
                      <span aria-hidden className="h-px flex-1 bg-signal/60" />
                    </span>
                    <span className={cn("label mt-4 block tabular-nums transition-colors", here && "text-signal")}>
                      {s.code} · {s.years}
                    </span>
                    <span className={cn("mt-1 block font-display text-lg leading-tight tracking-tight transition-colors", here ? "text-bone" : "text-ash group-hover:text-bone")}>
                      {s.title}
                    </span>
                  </a>
                </li>
              );
            })}
            <li className="min-w-[11.5rem] snap-start md:min-w-0">
              <span className="relative flex items-center">
                <span aria-hidden className="h-[9px] w-[9px] shrink-0 border border-dashed border-concrete" />
                <span aria-hidden className="h-px flex-1 border-t border-dashed border-line-strong" />
              </span>
              <span className="label mt-4 block">Next · {nextStep.years}</span>
              <span className="mt-1 block font-display text-lg leading-tight tracking-tight text-concrete">{nextStep.title}</span>
            </li>
          </ol>
        </nav>

        {/* Stages */}
        <div className="mt-16 md:mt-24">
          {stages.map((s) => (
            <section key={s.id} id={`stage-${s.id}`} aria-labelledby={`stage-${s.id}-title`} className="scroll-mt-24 border-t border-line py-12 md:py-16">
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-28">
                    <p className="label">
                      <span className="text-signal">Stage {s.code}</span> · {s.years}
                    </p>
                    <h3 id={`stage-${s.id}-title`} className="mt-3 font-display text-[clamp(1.8rem,3vw,2.75rem)] leading-[1] tracking-tight">
                      {s.title}
                    </h3>
                    <p className="mt-4 max-w-sm text-pretty text-[0.9375rem] leading-relaxed text-ash">{s.summary}</p>
                    <p className="label mt-6">Picked up</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {s.gained.map((t) => (
                        <li key={t} className="chip">
                          {techName(t)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <ol className="relative border-l border-line lg:col-span-8">
                  {s.items.map((id) => byId[id] && <Entry key={id} item={byId[id]} />)}
                </ol>
              </div>
            </section>
          ))}
          <div className="border-t border-dashed border-line-strong pt-8">
            <p className="label">
              Next · {nextStep.years}: <span className="label-strong">{nextStep.title}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
