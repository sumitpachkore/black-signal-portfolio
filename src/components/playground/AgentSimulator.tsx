"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Play, RotateCcw, X } from "lucide-react";
import { ModeBadge } from "@/components/playground/shared";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* A scripted, deterministic walkthrough of a multi-agent workflow with a human approval gate.
   No model is called; the UI labels it SIMULATED. The pattern mirrors the Market Intelligence build. */

const AGENTS = [
  { id: "router", label: "Router", role: "Classifies the request and picks a workflow." },
  { id: "research", label: "Researcher", role: "Calls tools to gather the facts it needs." },
  { id: "planner", label: "Planner", role: "Turns facts into a step-by-step plan." },
  { id: "executor", label: "Executor", role: "Drafts the action: email, sheet row, invite." },
  { id: "reviewer", label: "Reviewer", role: "Checks the draft against rules and the schema." },
  { id: "human", label: "Human approval", role: "A person approves or rejects before anything is sent." },
  { id: "done", label: "Output", role: "Action performed and logged." },
] as const;

type AgentId = (typeof AGENTS)[number]["id"];
interface Scenario {
  id: string;
  label: string;
  request: string;
  logs: Record<Exclude<AgentId, "human" | "done">, string[]>;
  draft: string;
  revised: string;
  done: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "refund",
    label: "Refund request",
    request: "Customer writes: “Order #4471 arrived damaged. I'd like a refund.”",
    logs: {
      router: ["intent = refund_request · confidence high", "workflow → customer_support.refund"],
      research: ["tool: orders.lookup(4471) → delivered 2 days ago, ₹2,450", "tool: policy.get('refunds') → damaged items: full refund within 7 days"],
      planner: ["1. confirm eligibility (within 7 days ✓)", "2. draft apology + refund confirmation", "3. log case in sheet"],
      executor: ["draft: reply email to customer", "draft: refund ₹2,450 to original payment method"],
      reviewer: ["schema ✓ · amount matches order ✓", "money movement → requires human approval"],
    },
    draft: "Refund ₹2,450 for order #4471 and send the apology email.",
    revised: "Offer a replacement first; refund only if the customer declines.",
    done: "Email sent · refund queued · case logged to sheet row 212",
  },
  {
    id: "report",
    label: "Weekly report",
    request: "Manager asks: “Can I get this week's sales summary before Monday's meeting?”",
    logs: {
      router: ["intent = report_request · confidence high", "workflow → analytics.weekly_summary"],
      research: ["tool: sheets.read('sales!A:F') → 412 rows", "tool: compute(week-over-week) → revenue +6.2%, returns −1.1 pts"],
      planner: ["1. pick 3 headline numbers", "2. one chart: revenue by region", "3. draft summary email"],
      executor: ["draft: 120-word summary + chart attachment"],
      reviewer: ["every number traced to a computed cell ✓", "external recipient? no · still requires approval (policy)"],
    },
    draft: "Send the 120-word weekly summary with the regional revenue chart.",
    revised: "Add the returns figure to the headline numbers, then resend for approval.",
    done: "Report emailed to manager · run logged",
  },
  {
    id: "meeting",
    label: "Supplier meeting",
    request: "Email from supplier: “Could we have a call next week about the Q1 order?”",
    logs: {
      router: ["intent = scheduling · confidence medium", "workflow → calendar.schedule_external"],
      research: ["tool: calendar.free_busy(next week) → Tue 15:00, Thu 11:00 free", "tool: crm.lookup(supplier) → account owner: purchasing"],
      planner: ["1. propose two slots", "2. include purchasing lead", "3. hold tentative slots"],
      executor: ["draft: reply proposing Tue 15:00 or Thu 11:00", "draft: tentative calendar holds"],
      reviewer: ["no commitments or prices in draft ✓", "external email → requires human approval"],
    },
    draft: "Reply proposing Tue 15:00 or Thu 11:00 and place tentative holds.",
    revised: "Propose Thu 11:00 only and copy the purchasing lead.",
    done: "Reply sent · tentative hold placed · logged",
  },
];

type Phase = "idle" | "running" | "awaiting" | "revising" | "done" | "rejected";

export function AgentSimulator() {
  const reduced = useReducedMotion();
  const [sid, setSid] = useState(SCENARIOS[0].id);
  const [step, setStep] = useState(-1);
  const [phase, setPhase] = useState<Phase>("idle");
  const [log, setLog] = useState<{ agent: string; text: string; kind?: "ok" | "warn" | "human" }[]>([]);
  const [revisions, setRevisions] = useState(0);
  const timers = useRef<number[]>([]);
  const logRef = useRef<HTMLOListElement>(null);
  const sc = SCENARIOS.find((s) => s.id === sid)!;

  const clear = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [log, reduced]);

  const playFrom = (from: number, revisedDraft?: string) => {
    clear();
    setPhase("running");
    const delay = reduced ? 0 : 650;
    let t = 0;
    for (let i = from; i <= 4; i++) {
      const a = AGENTS[i];
      timers.current.push(
        window.setTimeout(() => {
          setStep(i);
          blip();
          const lines = sc.logs[a.id as keyof Scenario["logs"]];
          setLog((l) => [
            ...l,
            ...(i === 3 && revisedDraft ? [{ agent: a.label, text: `revised draft: ${revisedDraft}` }] : lines.map((text) => ({ agent: a.label, text, kind: text.includes("approval") ? ("warn" as const) : undefined }))),
          ]);
        }, t),
      );
      t += delay;
    }
    timers.current.push(
      window.setTimeout(() => {
        setStep(5);
        setPhase("awaiting");
        setLog((l) => [...l, { agent: "Gate", text: "waiting for a human decision…", kind: "human" }]);
        blip("open");
      }, t),
    );
  };

  const start = () => {
    setLog([{ agent: "Input", text: sc.request }]);
    setRevisions(0);
    setStep(-1);
    playFrom(0);
  };

  const approve = () => {
    setLog((l) => [...l, { agent: "Human", text: "approved ✓", kind: "ok" }, { agent: "Output", text: sc.done, kind: "ok" }]);
    setStep(6);
    setPhase("done");
    blip("confirm");
  };

  const reject = () => {
    if (revisions >= 1) {
      setLog((l) => [...l, { agent: "Human", text: "rejected again ✕" }, { agent: "Output", text: "closed without action · escalated to a person · logged" }]);
      setPhase("rejected");
      setStep(6);
      blip("error");
      return;
    }
    setRevisions(1);
    setLog((l) => [...l, { agent: "Human", text: `rejected ✕ · feedback: “${sc.revised}”` }]);
    setPhase("revising");
    blip("error");
    playFrom(3, sc.revised);
  };

  const reset = () => {
    clear();
    setStep(-1);
    setPhase("idle");
    setLog([]);
    setRevisions(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ModeBadge mode="simulated" detail="scripted walkthrough · no model called" />
        <div role="group" aria-label="Choose a business request" className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sid === s.id}
              className="chip hover:text-bone"
              disabled={phase === "running" || phase === "revising"}
              onClick={() => {
                setSid(s.id);
                reset();
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="border-l-2 border-signal pl-4 font-display text-xl leading-snug text-bone md:text-2xl">{sc.request}</p>

      {/* Pipeline */}
      <ol className="grid grid-cols-2 border-l border-t border-line sm:grid-cols-4 lg:grid-cols-7" aria-label="Agent pipeline">
        {AGENTS.map((a, i) => {
          const state = step > i || (step === 6 && i === 6) ? "done" : step === i ? "active" : "idle";
          const isGate = a.id === "human";
          return (
            <li key={a.id} className={cn("relative border-b border-r border-line bg-obsidian p-3 transition-colors duration-300", state === "active" && (isGate ? "bg-signal text-obsidian" : "bg-graphite"))} aria-current={state === "active" ? "step" : undefined}>
              <span className={cn("label block text-[0.6875rem]", state === "active" && isGate && "text-obsidian")}>
                {String(i + 1).padStart(2, "0")} · {state === "done" ? "done" : state === "active" ? (isGate ? "waiting" : "working") : "queued"}
              </span>
              <span className={cn("mt-1 block text-sm font-medium", state === "idle" ? "text-concrete" : state === "active" && isGate ? "text-obsidian" : "text-bone")}>{a.label}</span>
              <span className={cn("mt-1 block text-[0.6875rem] leading-snug", state === "active" && isGate ? "text-obsidian/80" : "text-concrete")}>{a.role}</span>
              <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-0.5 origin-left bg-signal transition-transform duration-500", state === "done" ? "scale-x-100" : "scale-x-0")} />
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-12">
        <ol ref={logRef} aria-live="polite" aria-label="Agent log" className="h-64 overflow-y-auto border border-line bg-coal p-4 font-mono text-[0.75rem] leading-relaxed lg:col-span-8">
          {log.length === 0 && <li className="text-concrete">$ idle · press Run to send the request through the agents</li>}
          {log.map((l, i) => (
            <li key={i} className={cn(l.kind === "ok" ? "text-signal" : l.kind === "warn" ? "text-bone" : l.kind === "human" ? "text-signal" : "text-ash")}>
              <span className="text-concrete">[{l.agent.padEnd(8, " ")}]</span> {l.text}
            </li>
          ))}
        </ol>
        <div className="space-y-4 lg:col-span-4">
          {phase === "awaiting" ? (
            <div className="border border-signal p-4">
              <p className="label text-signal">Approval required</p>
              <p className="mt-2 text-sm leading-relaxed text-bone">{revisions ? sc.revised : sc.draft}</p>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={approve} className="btn btn-solid !px-4 !py-3">
                  <Check size={14} aria-hidden /> Approve
                </button>
                <button type="button" onClick={reject} className="btn !px-4 !py-3">
                  <X size={14} aria-hidden /> Reject
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-line p-4 text-sm leading-relaxed text-ash">
              {phase === "idle" && "Each agent has one narrow job. Nothing leaves the system until a person approves it at the gate."}
              {(phase === "running" || phase === "revising") && "Agents working… you'll be asked to approve the draft."}
              {phase === "done" && <span className="text-signal">Completed and logged. Run another request or reset.</span>}
              {phase === "rejected" && "Rejected twice: the system stops and hands the case to a person. Nothing was sent."}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={start} disabled={phase === "running" || phase === "revising" || phase === "awaiting"} className="btn disabled:opacity-40">
              <Play size={14} aria-hidden /> Run
            </button>
            <button type="button" onClick={reset} className="btn">
              <RotateCcw size={14} aria-hidden /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
