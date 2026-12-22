"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { projectBySlug, projects } from "@/data/projects";
import { timeline } from "@/data/experience";
import { techName } from "@/data/skills";
import { profile } from "@/data/profile";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* Written from the documented work: resume, IPABOTS internship report and logbook, ssc-platform repository. */
const MODES = [
  {
    id: "plan",
    word: "PLAN",
    title: "Draw the flow before writing code.",
    body: "At IPABOTS the first real deliverable was a flow diagram in Draw.io: how a ticket comes in, what the model decides, and what happens when it isn't sure. I still start that way: inputs, outputs, and the cases a person has to handle.",
    points: [
      "Map inputs, outputs and the unhappy paths first.",
      "Decide where a confidence threshold or an approval step belongs.",
      "Use rules where the answer must be certain; use a model where language needs reading.",
    ],
    examples: [
      { slug: "ticket-classification", note: "Low-confidence tickets were queued for people and for retraining." },
      { slug: "market-intelligence", note: "A person approves the AI's competitor list by email before the analysis runs." },
    ],
  },
  {
    id: "build",
    word: "BUILD",
    title: "Make each step's output easy to check.",
    body: "I ask models for fixed JSON fields instead of free text, so the next step can validate the answer before acting on it. In the security tool, the analysers find the issues and the model only explains them.",
    points: [
      "Fixed JSON output formats, parsed before anything is routed.",
      "Several small steps with one job each, rather than one long prompt.",
      "Bandit and ESLint decide what is a finding; Gemini explains it.",
    ],
    examples: [
      { slug: "market-intelligence", note: "Risk labels are parsed into strict JSON before routing." },
      { slug: "secure-code-review", note: "Static analysers detect; the model explains and suggests a fix." },
    ],
  },
  {
    id: "run",
    word: "RUN",
    title: "Keep it running and keep a record.",
    body: "Scheduled runs write a log row every time, so any result can be checked later. Mistakes a person corrects go back into training instead of being lost.",
    points: [
      "A log entry for every run, so results can be checked later.",
      "Logs that show what ran, when, and what it decided.",
      "Feed reviewed mistakes back into training.",
    ],
    examples: [
      { slug: "ticket-classification", note: "Retraining on flagged tickets improved accuracy 10–15% over time." },
      { slug: "market-intelligence", note: "Runs on a schedule and logs every run to Google Sheets." },
    ],
  },
] as const;

const FACTS = [
  { value: String(projects.filter((p) => p.status === "completed").length).padStart(2, "0"), label: "Projects built" },
  { value: String(timeline.filter((t) => t.kind === "experience").length).padStart(2, "0"), label: "Internships" },
  { value: String(timeline.filter((t) => t.kind === "certification").length).padStart(2, "0"), label: "Certificates" },
  { value: String(profile.languages.length).padStart(2, "0"), label: "Languages spoken" },
];

const DISCIPLINES = [
  {
    title: "AI engineering",
    body: "Connecting language models to real systems: n8n agents that fetch data from APIs, run on a schedule, and wait for a person to approve before anything goes out.",
    tools: ["n8n", "openai", "gemini", "ai-agents", "rest-apis"],
    proof: [
      { label: "Market Intelligence", href: "/work/market-intelligence" },
      { label: "Secure Code Review", href: "/work/secure-code-review" },
    ],
  },
  {
    title: "Machine learning",
    body: "Training and testing models, and deciding what happens when they aren't sure: a confidence threshold, a person in the loop, and retraining on the corrections.",
    tools: ["vertex-ai", "scikit-learn", "tensorflow", "pandas", "bigquery"],
    proof: [
      { label: "Ticket Classification at IPABOTS", href: "/work/ticket-classification" },
      { label: "Internship certificate", href: "/certificates/ipabots-internship-certificate.pdf" },
    ],
  },
  {
    title: "Prompt engineering",
    body: "Prompts with a clear role, explicit rules and a fixed JSON output, so the next step can check the answer instead of trusting it.",
    tools: ["prompt-engineering", "structured-outputs", "llms"],
    proof: [
      { label: "Genipix AI internship", href: "/#journey" },
      { label: "IBM Generative AI certificate", href: "/#journey" },
    ],
  },
];

export function About() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const mode = MODES[active];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % MODES.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + MODES.length) % MODES.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = MODES.length - 1;
    else return;
    e.preventDefault();
    setActive(n);
    tabs.current[n]?.focus();
    blip();
  };

  return (
    <section id="about" aria-labelledby="about-title" className="relative py-16 md:py-20">
      <div className="shell">
        <SectionLabel code="02" label="About" />

        <MaskHeading
          id="about-title"
          lines={["ABOUT", "ME."]}
          highlight={["ME."]}
          className="mt-8 text-[length:var(--text-section)] uppercase md:mt-10"
          lineClassName="md:[&:nth-child(2)]:pl-[16.66%]"
        />

        {/* Intro + profile */}
        <Reveal className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:gap-6">
          <p data-reveal className="text-pretty font-display text-[clamp(1.45rem,2.6vw,2.4rem)] leading-[1.15] tracking-[-0.02em] text-bone md:col-span-8">
            I&apos;m Sumit, a final-year Computer Science student in Pune, specialising in AI and Analytics. I work where{" "}
            <span className="text-signal">language models meet real workflows</span>: agents that call APIs, models that know when they&apos;re
            unsure, and tools that explain their own results.
          </p>
          <dl data-reveal className="space-y-3 text-sm md:col-span-3 md:col-start-10">
            {[
              ["Based in", profile.location],
              ["Studying", "B.Tech CSE (AI & Analytics), MIT ADT University, 2023–2027"],
              ["Languages", profile.languages.join(" · ")],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-line pt-3">
                <dt className="label text-[0.6875rem]">{k}</dt>
                <dd className="mt-1 text-ash">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* Counts, all computed from the site's own data */}
        <ul className="mt-12 grid grid-cols-2 gap-px border border-line bg-line md:mt-16 md:grid-cols-4" aria-label="At a glance">
          {FACTS.map((f) => (
            <li key={f.label} className="bg-obsidian px-5 py-6">
              <span className="block font-display text-[clamp(2.2rem,4vw,3.5rem)] leading-none tracking-tight text-bone tabular-nums">{f.value}</span>
              <span className="label mt-2 block">{f.label}</span>
            </li>
          ))}
        </ul>

        {/* What I do: three disciplines, each with proof */}
        <div className="mt-16 md:mt-20">
          <p className="label">What I do</p>
          <ol className="mt-5 grid gap-px border border-line bg-line lg:grid-cols-3">
            {DISCIPLINES.map((d, i) => (
              <li key={d.title} className="flex flex-col bg-obsidian p-6 md:p-8">
                <span className="font-mono text-sm text-signal">0{i + 1}</span>
                <h3 className="mt-3 font-display text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.05] tracking-tight">{d.title}</h3>
                <p className="mt-3 text-pretty text-[0.9375rem] leading-relaxed text-ash">{d.body}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {d.tools.map((t) => (
                    <li key={t} className="chip">
                      {techName(t)}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <p className="label">Proof</p>
                  <ul className="mt-2 space-y-1.5">
                    {d.proof.map((pr) => (
                      <li key={pr.label}>
                        <Link href={pr.href} className="group inline-flex items-center gap-1.5 text-sm text-bone hover:text-signal" data-cursor="View">
                          {pr.label}
                          <ArrowUpRight size={13} aria-hidden className="text-concrete group-hover:text-signal" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* THINK / ENGINEER / DEPLOY */}
        <div className="mt-16 border-t border-line md:mt-20">
          <div role="tablist" aria-label="How I work" className="grid grid-cols-3">
            {MODES.map((m, i) => (
              <button
                key={m.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`mode-tab-${m.id}`}
                aria-selected={active === i}
                aria-controls={`mode-panel-${m.id}`}
                tabIndex={active === i ? 0 : -1}
                onClick={() => {
                  setActive(i);
                  blip();
                }}
                onKeyDown={(e) => onKey(e, i)}
                data-cursor={active === i ? undefined : "Open"}
                className={cn(
                  "group relative border-r border-line py-6 text-left last:border-r-0 md:py-10",
                  i > 0 && "pl-3 md:pl-6",
                )}
              >
                <span className="label block">0{i + 1}</span>
                <span
                  className={cn(
                    "mt-2 block font-display text-[clamp(1.15rem,5.6vw,6.5rem)] font-medium leading-none tracking-[-0.04em] transition-colors duration-500",
                    active === i ? "text-signal" : "text-concrete group-hover:text-bone",
                  )}
                >
                  {m.word}
                </span>
                <span
                  aria-hidden
                  className={cn("absolute inset-x-0 top-0 h-px origin-left bg-signal transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)]", active === i ? "scale-x-100" : "scale-x-0")}
                />
              </button>
            ))}
          </div>

          <div className="border-t border-line">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode.id}
                role="tabpanel"
                id={`mode-panel-${mode.id}`}
                aria-labelledby={`mode-tab-${mode.id}`}
                tabIndex={0}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="grid gap-10 py-10 md:grid-cols-12 md:gap-6 md:py-14"
              >
                <div className="md:col-span-5">
                  <h3 className="text-[clamp(1.7rem,3.2vw,3rem)] leading-[1.02]">{mode.title}</h3>
                  <p className="mt-5 max-w-md text-pretty leading-relaxed text-ash">{mode.body}</p>
                </div>
                <ul className="space-y-3 md:col-span-3">
                  {mode.points.map((p, i) => (
                    <li key={p} className="flex gap-3 text-sm leading-relaxed text-ash">
                      <span className="label pt-0.5 text-signal">{String(i + 1).padStart(2, "0")}</span>
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="md:col-span-4">
                  <p className="label">In practice</p>
                  <ul className="mt-4 divide-y divide-line border-y border-line">
                    {mode.examples.map((ex) => {
                      const p = projectBySlug[ex.slug];
                      return (
                        <li key={ex.slug + ex.note}>
                          <Link href={`/work/${p.slug}`} className="group flex items-start gap-4 py-4" data-cursor="View">
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="font-display text-lg leading-tight text-bone group-hover:text-signal">{p.shortTitle}</span>
                                <StatusBadge status={p.status} className="text-[0.6875rem]" />
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-ash">{ex.note}</p>
                            </div>
                            <ArrowUpRight size={16} className="mt-1 shrink-0 text-concrete transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" aria-hidden />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
