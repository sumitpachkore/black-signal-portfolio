"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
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

type ModuleId = "review" | "triage" | "prompt" | "agents" | "docs" | "insight";
type Module = { id: ModuleId; group: "project" | "experiment"; title: string; does: string; shows: string; steps: string[] };

/* Every step names the exact button or field the visitor will see. */
const MODULES: Module[] = [
  {
    id: "review",
    group: "project",
    title: "Secure Code Review",
    does: "Finds security problems in Python code",
    shows: "A small version of my Secure Code Review project. It checks a short piece of Python for common security mistakes, explains each one, and checks your fix.",
    steps: [
      "Pick an example above the code: Flask API, Data loader, or Flask API, fixed.",
      "Read the problems it found, next to the code. Click one to see the exact line and a suggested fix.",
      "Change the code yourself and press Rescan to see which problems are gone.",
    ],
  },
  {
    id: "triage",
    group: "project",
    title: "Ticket Triage",
    does: "Sorts support tickets, asks you when unsure",
    shows: "Based on my IPABOTS internship. It sorts a support ticket into a category. When it is less than 75% sure, it asks a person instead of guessing.",
    steps: [
      "Pick a ticket: Double charge, App crash, Locked out, or Ambiguous. You can also type your own.",
      "See which category it chose and how sure it is.",
      "Try Ambiguous: it is unsure, so it asks you to choose the right category, and learns from your answer.",
    ],
  },
  {
    id: "prompt",
    group: "experiment",
    title: "Prompt Lab",
    does: "Turns a vague request into a clear plan",
    shows: "Shows how a well-written prompt turns a vague request into a structured plan, and how different prompting styles compare.",
    steps: ["Pick Example 1, 2 or 3, or write your own request.", "Choose a prompting technique.", "Press Run simulation, then compare the plan with Show raw JSON."],
  },
  {
    id: "agents",
    group: "experiment",
    title: "Agent Workflow",
    does: "Several AI steps, with you as the approver",
    shows: "A request passes through five steps, each with one job. Before anything is sent, you decide whether to approve it.",
    steps: ["Pick a request: Refund request, Weekly report, or Supplier meeting.", "Press Run and watch each step in the log.", "At the end, press Approve or Reject."],
  },
  {
    id: "docs",
    group: "project",
    title: "Document Reader",
    does: "Pulls key fields out of documents",
    shows: "A small version of my Document Processing project, running in your browser with fixed rules on sample text. It pulls out the important fields and flags anything that doesn't add up. The full project reads PDFs and photos with Gemini and checks GSTINs.",
    steps: ["Pick a document: Invoice, Purchase order, or Leave request.", "Press Extract.", "Check the table of fields, then the checks below it for totals, tax and dates."],
  },
  {
    id: "insight",
    group: "project",
    title: "Data Questions",
    does: "Answers plain-English questions about sales data",
    shows: "A small version of my BI Analyst project, running in your browser with fixed rules on made-up sales data. It shows the SQL it would run, a chart, and the answer. The full project uses Gemini and takes your own CSV.",
    steps: ["Click one of the example questions, or type your own.", "Press Ask.", "Read the answer, the chart and the SQL behind it."],
  },
];

const GROUPS = [
  { id: "project", label: "From my projects" },
  { id: "experiment", label: "Experiments" },
] as const;

export function SignalLab() {
  const status = useLabStatus();
  const live = status?.live === true;
  const [active, setActive] = useState<ModuleId>("review");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = MODULES.find((m) => m.id === active)!;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % MODULES.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + MODULES.length) % MODULES.length;
    else return;
    e.preventDefault();
    setActive(MODULES[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <section id="lab" aria-labelledby="lab-title" className="relative py-16 md:py-20">
      <div className="shell">
        <SectionLabel code="05" label="Try it" />
        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12">
          <h2 id="lab-title" className="font-display text-[length:var(--text-section)] font-medium uppercase leading-[0.9] tracking-[-0.04em] md:col-span-6">
            Try <span className="text-signal">it.</span>
          </h2>
          <p className="self-end text-pretty leading-relaxed text-ash md:col-span-6">
            Small working versions of my projects that you can use right here. No sign-up, nothing to install. Pick a demo, choose an example,
            press the button, and see the result.
          </p>
        </div>

        {/* How to use this section, in three steps. */}
        <ol className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-3" aria-label="How to use these demos">
          {["Pick a demo below", "Choose an example input", "Press the button and read the result"].map((t, i) => (
            <li key={t} className="flex items-baseline gap-3 bg-obsidian px-4 py-4">
              <span className="font-mono text-sm text-signal">{i + 1}</span>
              <span className="text-sm text-bone">{t}</span>
            </li>
          ))}
        </ol>

        {/* Demo picker: tabs across the top so the demo itself gets the full width. */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {GROUPS.map((g) => (
            <div key={g.id}>
              <p id={`lab-group-${g.id}`} className="label mb-3">{g.label}</p>
              <div role="tablist" aria-labelledby={`lab-group-${g.id}`} className="grid grid-cols-2 gap-2">
                {MODULES.map((m, i) =>
                  m.group !== g.id ? null : (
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
                        "border p-3 text-left transition-colors sm:p-4",
                        active === m.id ? "border-signal bg-signal/[0.06]" : "border-line hover:border-line-strong",
                      )}
                    >
                      <span className={cn("block font-display text-base leading-tight tracking-tight sm:text-lg", active === m.id ? "text-bone" : "text-ash")}>{m.title}</span>
                      <span className="mt-1 hidden text-[0.8125rem] leading-snug text-concrete sm:block">{m.does}</span>
                    </button>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Guide for the selected demo */}
        <div className="mt-8 grid gap-6 border border-line bg-coal/60 p-5 md:grid-cols-12 md:p-6">
          <div className="md:col-span-5">
            <p className="label">What it shows</p>
            <p className="mt-2 text-pretty text-[0.9375rem] leading-relaxed text-bone">{current.shows}</p>
          </div>
          <div className="md:col-span-7">
            <p className="label">How to try it</p>
            <ol className="mt-2 space-y-1.5">
              {current.steps.map((t, i) => (
                <li key={t} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ash">
                  <span className="font-mono text-signal">{i + 1}.</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
          <p className="label md:col-span-12">
            {status === null
              ? "Each result is labelled with what produced it."
              : live
                ? <>Each result is labelled: <span className="text-signal">Live AI</span> ({status.provider}), fixed rules, or a scripted example.</>
                : "AI explanations are switched off on this site right now. Every demo still works, using fixed rules or scripted examples, and each result says which."}
          </p>
        </div>

        <div className="mt-8 min-w-0">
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
    </section>
  );
}
