"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { useLabStatus, Spinner } from "@/components/playground/shared";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

const loading = () => (
  <div className="py-16">
    <Spinner label="Loading module" />
    <noscript>
      <p className="mt-4 text-center text-sm text-ash">These modules run in your browser and need JavaScript.</p>
    </noscript>
  </div>
);
const CodeReview = dynamic(() => import("./CodeReview").then((m) => m.CodeReview), { loading, ssr: false });
const TicketTriage = dynamic(() => import("./TicketTriage").then((m) => m.TicketTriage), { loading, ssr: false });
const PromptLab = dynamic(() => import("./PromptLab").then((m) => m.PromptLab), { loading, ssr: false });
const AgentSimulator = dynamic(() => import("./AgentSimulator").then((m) => m.AgentSimulator), { loading, ssr: false });
const DocumentDemo = dynamic(() => import("./DocumentDemo").then((m) => m.DocumentDemo), { loading, ssr: false });
const InsightExplorer = dynamic(() => import("./InsightExplorer").then((m) => m.InsightExplorer), { loading, ssr: false });

export function SignalLab() {
  const status = useLabStatus();
  const live = status?.live === true;
  const MODULES = [
    { id: "review", code: "L1", title: "Secure Code Review", mode: live ? "Rules + Live AI" : "Rule-based", blurb: "From my Secure Code Review project: rules find the issues, AI only explains, a rescan verifies the fix." },
    { id: "triage", code: "L2", title: "Ticket Triage", mode: "Rule-based", blurb: "From my IPABOTS internship: confident tickets auto-route, uncertain ones go to you, your labels retrain it." },
    { id: "prompt", code: "L3", title: "Prompt Engineering Lab", mode: live ? "Live AI" : "Simulated", blurb: "Turn a vague task into a validated JSON plan. Compare prompting techniques." },
    { id: "agents", code: "L4", title: "Agent Workflow Simulator", mode: "Simulated", blurb: "Watch a request move through five agents and an approval gate you control." },
    { id: "docs", code: "L5", title: "Document Intelligence", mode: live ? "Rules + Live AI" : "Rule-based", blurb: "Extract fields from sample documents and catch inconsistencies." },
    { id: "insight", code: "L6", title: "Business Insight Explorer", mode: "Rule-based", blurb: "Ask a sample dataset questions: SQL, chart and computed insights." },
  ] as const;
  const [active, setActive] = useState<(typeof MODULES)[number]["id"]>("review");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % MODULES.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + MODULES.length) % MODULES.length;
    else return;
    e.preventDefault();
    setActive(MODULES[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <section id="lab" aria-labelledby="lab-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionLabel code="05" label="Signal Lab" />
        {/* Different rhythm from the other sections: a compact console panel instead of a giant headline. */}
        <Reveal className="mt-12 border border-line bg-coal/60 md:mt-16">
          <div data-reveal className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-6">
            <span className="font-mono text-[0.8125rem] text-ash">
              <span className="text-signal">~/signal-lab</span> $ ls modules <span className="text-concrete">→ {MODULES.length}</span>
            </span>
            <span className="label">
              {status === null ? "Rule-based and simulated modules ready" : live ? <span className="text-signal">Live AI on · {status.provider}</span> : "Live AI off on this deployment · rule-based and simulated modules active"}
            </span>
          </div>
          <div data-reveal className="grid gap-6 px-4 py-8 md:grid-cols-12 md:px-6 md:py-10">
            <h2 id="lab-title" className="font-display text-[clamp(2.6rem,6vw,5.5rem)] font-medium uppercase leading-[0.9] tracking-[-0.04em] md:col-span-5">
              Signal <span className="text-signal">Lab.</span>
            </h2>
            <p className="text-pretty leading-relaxed text-ash md:col-span-7 md:self-end">
              Working versions of my own projects, plus experiments. Every result says what produced it: <span className="text-signal">live AI</span> when
              a real model answered, <span className="text-bone">rule-based</span> for deterministic engines, <span className="text-bone">simulated</span>{" "}
              for scripted walkthroughs. Nothing simulated is presented as a model&apos;s answer.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div role="tablist" aria-label="Lab modules" aria-orientation="vertical" className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 lg:col-span-3 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-line lg:px-0">
            {MODULES.map((m, i) => (
              <button
                key={m.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`lab-tab-${m.id}`}
                aria-selected={active === m.id}
                aria-controls={`lab-panel-${m.id}`}
                tabIndex={active === m.id ? 0 : -1}
                onClick={() => {
                  setActive(m.id);
                  blip();
                }}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "group relative w-[15rem] shrink-0 border p-4 text-left transition-colors lg:w-auto lg:border-0 lg:border-b lg:border-line lg:px-0 lg:py-5",
                  active === m.id ? "border-signal" : "border-line",
                )}
              >
                <span className="flex items-center justify-between">
                  <span className={cn("label", active === m.id && "text-signal")}>{m.code}</span>
                  <span className="label text-[0.6875rem]">{m.mode}</span>
                </span>
                <span className={cn("mt-2 block font-display text-xl leading-tight tracking-tight transition-colors", active === m.id ? "text-bone" : "text-ash group-hover:text-bone")}>{m.title}</span>
                <span className="mt-1.5 block text-xs leading-snug text-concrete">{m.blurb}</span>
                <span aria-hidden className={cn("absolute bottom-[-1px] left-0 hidden h-px bg-signal transition-[width] duration-700 lg:block", active === m.id ? "w-full" : "w-0")} />
              </button>
            ))}
          </div>

          <div className="min-w-0 lg:col-span-9">
            {MODULES.map((m) => (
              <div key={m.id} role="tabpanel" id={`lab-panel-${m.id}`} aria-labelledby={`lab-tab-${m.id}`} hidden={active !== m.id}>
                {active === m.id && (
                  <ErrorBoundary label={m.title}>
                    {m.id === "review" && <CodeReview />}
                    {m.id === "triage" && <TicketTriage />}
                    {m.id === "prompt" && <PromptLab />}
                    {m.id === "agents" && <AgentSimulator />}
                    {m.id === "docs" && <DocumentDemo />}
                    {m.id === "insight" && <InsightExplorer />}
                  </ErrorBoundary>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
