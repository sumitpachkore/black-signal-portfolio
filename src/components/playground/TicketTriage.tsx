"use client";

import { useMemo, useState } from "react";
import { ArrowRight, RotateCcw, UserCheck } from "lucide-react";
import { CATEGORIES, classify, learnFrom, TRIAGE_SAMPLES, type CategoryId, type Weights } from "@/lib/triage";
import { ModeBadge, Panel } from "@/components/playground/shared";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* Mirrors the IPABOTS ticket pipeline: confident predictions route automatically, uncertain ones go to a
   person, and the person's label feeds the next round of training. */

const MAX = 600;

export function TicketTriage() {
  const [text, setText] = useState<string>(TRIAGE_SAMPLES[0].text);
  const [threshold, setThreshold] = useState(75);
  const [learned, setLearned] = useState<Partial<Weights>>({});
  const [reviewed, setReviewed] = useState<{ text: string; label: CategoryId }[]>([]);
  const [justLabelled, setJustLabelled] = useState<CategoryId | null>(null);

  // Classification is instant and deterministic, so it updates as you type.
  const result = useMemo(() => classify(text, learned), [text, learned]);
  const pct = Math.round(result.top.p * 100);
  const auto = pct >= threshold && text.trim().length >= 8;
  const tooShort = text.trim().length < 8;

  const label = (id: CategoryId) => {
    setLearned((l) => learnFrom(text, id, l));
    setReviewed((r) => [{ text, label: id }, ...r].slice(0, 6));
    setJustLabelled(id);
    blip("confirm");
  };

  const reset = () => {
    setText(TRIAGE_SAMPLES[0].text);
    setThreshold(75);
    setLearned({});
    setReviewed([]);
    setJustLabelled(null);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <ModeBadge mode="rule-based" detail="keyword + intent scorer" />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="ticket-text" className="label">
              Support ticket
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TRIAGE_SAMPLES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className={cn("chip hover:text-bone", text === s.text && "border-signal text-signal")}
                  onClick={() => {
                    setText(s.text);
                    setJustLabelled(null);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <textarea
            id="ticket-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value.slice(0, MAX));
              setJustLabelled(null);
            }}
            rows={4}
            className="field mt-2 resize-y font-sans text-base leading-relaxed"
          />
          {result.matched.length > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-concrete">
              Signals found: <span className="text-ash">{result.matched.slice(0, 8).join(", ")}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="ticket-threshold" className="label">
              Confidence threshold
            </label>
            <span className="font-mono text-sm tabular-nums text-signal">{threshold}%</span>
          </div>
          <input
            id="ticket-threshold"
            type="range"
            min={50}
            max={95}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--color-signal)]"
            aria-describedby="threshold-help"
          />
          <p id="threshold-help" className="mt-2 text-xs leading-relaxed text-concrete">
            The internship system used 75%: below it, a ticket goes to a person instead of being auto-routed. Raise it and more tickets need review;
            lower it and more mistakes slip through.
          </p>
        </div>

        <button type="button" onClick={reset} className="btn">
          <RotateCcw size={14} aria-hidden /> Reset
        </button>
      </div>

      <div aria-live="polite" className="min-w-0 space-y-4">
        <Panel title="Prediction" actions={<span className="label tabular-nums">top {pct}%</span>}>
          <ul className="space-y-2.5" aria-label="Confidence per category">
            {result.scores.map((s) => {
              const v = Math.round(s.p * 100);
              const isTop = s.id === result.top.id;
              return (
                <li key={s.id} className="grid grid-cols-[7.5rem_1fr_2.75rem] items-center gap-3 text-sm">
                  <span className={cn("truncate", isTop ? "text-bone" : "text-ash")}>{s.label}</span>
                  <span className="relative h-3 bg-graphite">
                    <span className={cn("absolute inset-y-0 left-0 rounded-r-[2px] transition-[width] duration-300", isTop ? "bg-signal" : "bg-line-strong")} style={{ width: `${Math.max(v, 1)}%` }} />
                    <span aria-hidden className="absolute -inset-y-1 w-px bg-bone/70" style={{ left: `${threshold}%` }} />
                  </span>
                  <span className="text-right font-mono tabular-nums text-ash">{v}%</span>
                </li>
              );
            })}
          </ul>
          <p className="label mt-3">
            <span aria-hidden className="mr-1.5 inline-block h-2.5 w-px translate-y-0.5 bg-bone/70" />
            line = {threshold}% threshold
          </p>
        </Panel>

        {tooShort ? (
          <p className="text-sm text-ash">Write a sentence or two to classify.</p>
        ) : auto ? (
          <div className="flex items-start gap-3 border border-signal p-4">
            <ArrowRight size={18} className="mt-0.5 shrink-0 text-signal" aria-hidden />
            <div>
              <p className="label text-signal">Auto-routed · {pct}% ≥ {threshold}%</p>
              <p className="mt-1 text-bone">
                Sent to <strong className="font-medium">{result.top.queue}</strong> as {result.top.label}.
              </p>
            </div>
          </div>
        ) : (
          <div className="border border-line-strong p-4">
            <div className="flex items-start gap-3">
              <UserCheck size={18} className="mt-0.5 shrink-0 text-bone" aria-hidden />
              <div>
                <p className="label text-bone">
                  Human review · {pct}% &lt; {threshold}%
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ash">
                  Not confident enough to route on its own. You are the reviewer: pick the right category. Your label is added to the training
                  examples.
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose the correct category">
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" className="chip hover:border-signal hover:text-signal" onClick={() => label(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {justLabelled && (
          <p className="border-l-2 border-signal pl-3 text-sm text-bone">
            Labelled as {CATEGORIES.find((c) => c.id === justLabelled)?.label}. The scores above now include what was learned; try a similar ticket.
          </p>
        )}

        {reviewed.length > 0 && (
          <Panel title={`Retraining set · ${reviewed.length} reviewed this session`}>
            <ul className="space-y-2 text-sm">
              {reviewed.map((r, i) => (
                <li key={i} className="flex gap-3">
                  <span className="label shrink-0 pt-0.5 text-signal">{CATEGORIES.find((c) => c.id === r.label)?.label}</span>
                  <span className="line-clamp-2 text-ash">{r.text}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <p className="text-xs leading-relaxed text-concrete">
          A transparent stand-in for the trained model: the internship system used a Vertex AI model, and its retraining on flagged tickets improved
          accuracy 10–15% over time. Categories here are examples, and &quot;learning&quot; only lasts for this visit.
        </p>
      </div>
    </div>
  );
}
