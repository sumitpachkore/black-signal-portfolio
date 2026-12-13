"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type LabStatus = { live: false } | { live: true; provider: string; model: string; limit: number; windowSec: number };

let cached: Promise<LabStatus> | null = null;

/** Asks the server whether a model key is configured. Never exposes the key. */
export function useLabStatus() {
  const [status, setStatus] = useState<LabStatus | null>(null);
  useEffect(() => {
    let alive = true;
    cached ??= fetch("/api/lab", { cache: "no-store" })
      .then((r) => r.json() as Promise<LabStatus>)
      .catch(() => ({ live: false }) as LabStatus);
    cached.then((s) => alive && setStatus(s));
    return () => {
      alive = false;
    };
  }, []);
  return status;
}

export type Mode = "live" | "simulated" | "rule-based";

const MODE_TEXT: Record<Mode, string> = {
  live: "Live AI",
  simulated: "Scripted example",
  "rule-based": "Fixed rules · no AI",
};

/** Every result in the Lab carries one of these, so simulated output is never mistaken for a model's. */
export function ModeBadge({ mode, detail, className }: { mode: Mode; detail?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border px-2 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em]",
        mode === "live" ? "border-signal text-signal" : "border-line-strong text-bone",
        className,
      )}
    >
      <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", mode === "live" ? "pulse-dot bg-signal" : "border border-bone")} />
      {MODE_TEXT[mode]}
      {detail && <span className="text-concrete normal-case tracking-normal">· {detail}</span>}
    </span>
  );
}

export function Panel({ title, children, className, actions }: { title: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <div className={cn("border border-line", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="label">{title}</span>
        {actions}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function Spinner({ label = "Working" }: { label?: string }) {
  return (
    <span role="status" className="label inline-flex items-center gap-2 text-signal">
      <span aria-hidden className="inline-block h-3 w-3 animate-spin border border-signal border-t-transparent" />
      {label}…
    </span>
  );
}

export function ErrorNote({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div role="alert" className="border border-alert/60 bg-alert/5 p-4 text-sm text-bone">
      <p className="label text-alert">Error</p>
      <div className="mt-2 leading-relaxed">{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
