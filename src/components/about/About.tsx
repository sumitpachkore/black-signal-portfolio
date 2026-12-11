"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { projectBySlug } from "@/data/projects";
import { profile } from "@/data/profile";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* Copy here is written from the documented work (resume + project repos). Review the wording as your own voice. */
const MODES = [
  {
    id: "think",
    word: "THINK",
    title: "Frame the problem as a system.",
    body: "Before choosing a model I map what comes in, what must come out, where things fail and where a person has to decide. Most of the design work is deciding what the model should not do.",
    points: [
      "Inputs, outputs and failure modes first; model choice last.",
      "Every automated decision gets a confidence threshold or an approval gate.",
      "Proven tools where certainty matters, language models where judgement and language help.",
    ],
    examples: [
      { slug: "ticket-classification", note: "Predictions under 75% confidence go to people, not to a guess." },
      { slug: "market-intelligence", note: "A human approves before any risk alert is acted on." },
    ],
  },
  {
    id: "engineer",
    word: "ENGINEER",
    title: "Make model output dependable.",
    body: "Role-based prompts, explicit rules and fixed JSON output formats turn a model's answer into data the next step can check. Detection stays with deterministic tools; the model explains.",
    points: [
      "Structured outputs via output parsers and extractors, validated before use.",
      "Narrow agents with one job each, chained, rather than one giant prompt.",
      "Static analysers decide what is a vulnerability; the LLM only explains and suggests.",
    ],
    examples: [
      { slug: "market-intelligence", note: "Risk labels are parsed into strict JSON before routing." },
      { slug: "secure-code-review", note: "Bandit and ESLint detect; Gemini explains and suggests fixes." },
    ],
  },
  {
    id: "deploy",
    word: "DEPLOY",
    title: "Ship it, log it, make it improve.",
    body: "A system is only finished when it runs without me: on a schedule, with a log, with tests in CI and a loop that learns from its own uncertain cases.",
    points: [
      "Scheduled runs with an auditable log of every execution.",
      "CI that tests against the real database engine, then builds a container.",
      "Retraining loops fed by human-reviewed exceptions.",
    ],
    examples: [
      { slug: "ticket-classification", note: "Retraining on flagged tickets improved accuracy 10–15% over time." },
      { slug: "sahyadri-scholars", note: "Smoke tests on SQLite and Postgres 16, then a Docker image, on every push." },
    ],
  },
] as const;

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
    <section id="about" aria-labelledby="about-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionLabel code="02" label="The Mind" />

        <MaskHeading
          id="about-title"
          lines={["A MIND BUILT", "TO EXPLORE.", "A SYSTEM BUILT", "TO EXECUTE."]}
          highlight={["EXECUTE."]}
          className="mt-12 text-[length:var(--text-giant)] uppercase md:mt-20"
          lineClassName="md:[&:nth-child(n+3)]:pl-[16.66%]"
        />

        {/* Editorial body: asymmetric 12-col */}
        <Reveal className="mt-16 grid gap-12 md:mt-28 md:grid-cols-12 md:gap-6">
          <div data-reveal className="md:col-span-3">
            <p className="label">Profile</p>
            <dl className="mt-5 space-y-4 text-sm">
              {[
                ["Based in", profile.location],
                ["Studying", "B.Tech CSE (AI & Analytics), MIT ADT University · 2023–2027"],
                ["Now", "Intern at Genipix AI (Jul – Dec 2026)"],
                ["Languages", profile.languages.join(" · ")],
              ].map(([k, v]) => (
                <div key={k} className="border-t border-line pt-3">
                  <dt className="label text-[0.6875rem]">{k}</dt>
                  <dd className="mt-1 text-ash">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="md:col-span-8 md:col-start-5">
            <p data-reveal className="text-pretty font-display text-[clamp(1.45rem,2.6vw,2.4rem)] leading-[1.15] tracking-[-0.02em] text-bone">
              I&apos;m Sumit Pachkore, a final-year Computer Science student specialising in AI and Analytics. I build{" "}
              <span className="text-signal">LLM-powered multi-agent workflows</span>, ML pipelines on Google Cloud Vertex AI and AI-assisted security tools,
              and I&apos;m building a learning platform for Maharashtra SSC students.
            </p>
            <div className="mt-12 grid gap-10 sm:grid-cols-2 md:mt-16">
              <div data-reveal>
                <p className="label">Philosophy</p>
                <p className="mt-4 text-pretty leading-relaxed text-ash">
                  Models are components, not oracles. I let deterministic tools handle what must be certain and use language models where judgement and
                  language help. When a model is unsure, a person decides, and the system learns from that.
                </p>
              </div>
              <div data-reveal>
                <p className="label">How I build products</p>
                <p className="mt-4 text-pretty leading-relaxed text-ash">
                  Start from the workflow, not the model: what comes in, what has to come out, who approves it. Then make every step observable, with
                  structured outputs, logs and tests, so the product can be trusted and improved.
                </p>
              </div>
              <div data-reveal className="sm:col-span-2">
                <p className="label">Currently exploring</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {["Agentic workflows", "Structured outputs", "Human-in-the-loop design", "ML in production", "AI for education", "Generative media pipelines"].map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>

        {/* THINK / ENGINEER / DEPLOY */}
        <div className="mt-24 border-t border-line md:mt-36">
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
