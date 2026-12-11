"use client";

import { useState } from "react";
import { RotateCcw, Play } from "lucide-react";
import type { LabApiError, LabApiSuccess, PromptLabResult } from "@/types";
import { buildSystemPrompt, simulatePrompt, techniques, type Technique } from "@/lib/lab-engine";
import { ErrorNote, ModeBadge, Panel, Spinner, useLabStatus } from "@/components/playground/shared";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "Every morning, read our support inbox, sort emails by urgency and draft replies for the urgent ones.",
  "Turn our monthly sales spreadsheet into a short report for the leadership team.",
  "Extract invoice numbers, dates and totals from scanned supplier invoices.",
];
const MAX = 1200;

type Result = { mode: "live" | "simulated"; data: PromptLabResult; detail?: string; note?: string };

export function PromptLab() {
  const status = useLabStatus();
  const [input, setInput] = useState(EXAMPLES[0]);
  const [tech, setTech] = useState<Technique>("structured");
  const [loading, setLoading] = useState(false);
  // Start with a labelled example so the panel is never blank (deterministic, no model call).
  const [result, setResult] = useState<Result | null>(() => ({
    mode: "simulated",
    data: simulatePrompt(EXAMPLES[0], "structured"),
    note: "Example output for the task on the left. Edit the task or pick a technique, then run it.",
  }));
  const [error, setError] = useState<{ message: string; canSimulate: boolean } | null>(null);
  const [showJson, setShowJson] = useState(false);
  const live = status?.live === true;

  const simulate = (note?: string) => {
    setResult({ mode: "simulated", data: simulatePrompt(input, tech), note });
    setError(null);
  };

  const run = async () => {
    const text = input.trim();
    if (text.length < 8) {
      setError({ message: "Write at least a short sentence describing a task.", canSimulate: false });
      return;
    }
    setError(null);
    setLoading(true);
    blip("open");
    try {
      if (!live) {
        await new Promise((r) => setTimeout(r, 350));
        simulate();
        return;
      }
      const res = await fetch("/api/lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "prompt", input: text, technique: tech }),
      });
      const json = (await res.json()) as LabApiSuccess<PromptLabResult> | LabApiError;
      if (json.ok) {
        setResult({ mode: "live", data: json.data, detail: `${json.provider} · ${json.model} · ${json.latencyMs} ms` });
        blip("confirm");
      } else if (json.code === "not_configured") {
        simulate("Live mode is not configured on this deployment, so this is a simulation.");
      } else {
        setError({ message: json.message + (json.retryAfter ? ` Try again in ${Math.ceil(json.retryAfter / 60)} min.` : ""), canSimulate: true });
        blip("error");
      }
    } catch {
      setError({ message: "Network error: the request did not reach the server.", canSimulate: true });
      blip("error");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setInput(EXAMPLES[0]);
    setTech("structured");
    setResult(null);
    setError(null);
    setShowJson(false);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          {status === null ? <span className="label">Checking live mode…</span> : <ModeBadge mode={live ? "live" : "simulated"} detail={live ? `${status.provider} · ${status.limit} runs / ${Math.round(status.windowSec / 60)} min` : "no API key on server"} />}
        </div>

        <div>
          <label htmlFor="prompt-input" className="label">
            Describe a task for an AI system
          </label>
          <textarea
            id="prompt-input"
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX))}
            rows={5}
            className="field mt-2 resize-y font-sans text-base leading-relaxed"
            aria-describedby="prompt-count"
          />
          <div className="mt-2 flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map((ex, i) => (
                <button key={ex} type="button" className="chip hover:text-bone" onClick={() => setInput(ex)} aria-label={`Use example ${i + 1}: ${ex}`}>
                  Example {i + 1}
                </button>
              ))}
            </div>
            <span id="prompt-count" className={cn("label tabular-nums", input.length > MAX * 0.9 && "text-signal")}>
              {input.length}/{MAX}
            </span>
          </div>
        </div>

        <fieldset>
          <legend className="label">Prompting technique</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {techniques.map((t) => (
              <label key={t.id} className={cn("cursor-pointer border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal", tech === t.id ? "border-signal" : "border-line hover:border-line-strong")}>
                <input type="radio" name="technique" value={t.id} checked={tech === t.id} onChange={() => setTech(t.id)} className="sr-only" />
                <span className={cn("block text-sm", tech === t.id ? "text-signal" : "text-bone")}>{t.label}</span>
                <span className="mt-1 block text-xs leading-snug text-concrete">{t.note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <details className="group border border-line">
          <summary className="label flex cursor-pointer list-none items-center justify-between px-4 py-3 hover:text-bone">
            System prompt sent to the model <span className="group-open:rotate-45 transition-transform">+</span>
          </summary>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap border-t border-line p-4 font-mono text-[0.75rem] leading-relaxed text-ash">{buildSystemPrompt(tech)}</pre>
        </details>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={run} disabled={loading} className="btn btn-solid disabled:opacity-60">
            <Play size={14} aria-hidden /> {loading ? "Running" : live ? "Run live" : "Run simulation"}
          </button>
          <button type="button" onClick={reset} className="btn">
            <RotateCcw size={14} aria-hidden /> Reset
          </button>
        </div>
      </div>

      <div aria-live="polite" className="min-h-[20rem]">
        {loading && <Spinner label={live ? "Calling the model" : "Simulating"} />}
        {!loading && error && (
          <ErrorNote
            action={
              error.canSimulate && (
                <button type="button" className="chip hover:text-bone" onClick={() => simulate("Shown as a simulation because the live call failed.")}>
                  Run the simulation instead
                </button>
              )
            }
          >
            {error.message}
          </ErrorNote>
        )}
        {!loading && !error && !result && (
          <div className="grid h-full min-h-[20rem] place-items-center border border-dashed border-line p-6 text-center">
            <p className="label max-w-xs">Run the lab to see the task turned into a validated, structured plan.</p>
          </div>
        )}
        {!loading && result && (
          <Panel
            title="Structured response"
            actions={<ModeBadge mode={result.mode} detail={result.detail} />}
          >
            {result.note && <p className="mb-4 text-xs text-concrete">{result.note}</p>}
            {result.mode === "simulated" && !result.note && (
              <p className="mb-4 text-xs text-concrete">Deterministic dry run showing the shape the schema enforces. No model was called.</p>
            )}
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="label">intent</dt>
                <dd className="mt-1 font-display text-xl leading-snug text-bone">{result.data.intent}</dd>
              </div>
              <div>
                <dt className="label">summary</dt>
                <dd className="mt-1 leading-relaxed text-ash">{result.data.summary}</dd>
              </div>
              <div>
                <dt className="label">steps</dt>
                <dd>
                  <ol className="mt-2 space-y-1.5">
                    {result.data.steps.map((s, i) => (
                      <li key={i} className="flex gap-3 text-bone">
                        <span className="label pt-0.5 text-signal">{String(i + 1).padStart(2, "0")}</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                </dd>
              </div>
              <div>
                <dt className="label">risks</dt>
                <dd>
                  <ul className="mt-2 space-y-1">
                    {result.data.risks.map((r, i) => (
                      <li key={i} className="text-ash">— {r}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-line pt-4">
                <div>
                  <dt className="label">output_format</dt>
                  <dd className="mt-1 text-bone">{result.data.output_format}</dd>
                </div>
                <div>
                  <dt className="label">confidence</dt>
                  <dd className="mt-1 flex items-center gap-2 text-bone">
                    <span aria-hidden className="flex gap-0.5">
                      {[0, 1, 2].map((k) => (
                        <span key={k} className={cn("h-2 w-4", k <= ["low", "medium", "high"].indexOf(result.data.confidence) ? "bg-signal" : "bg-line")} />
                      ))}
                    </span>
                    {result.data.confidence}
                  </dd>
                </div>
              </div>
            </dl>
            <button type="button" className="label mt-5 hover:text-bone" onClick={() => setShowJson((s) => !s)} aria-expanded={showJson}>
              {showJson ? "Hide" : "Show"} raw JSON
            </button>
            {showJson && <pre className="mt-2 max-h-60 overflow-auto bg-obsidian p-3 font-mono text-[0.7rem] text-ash">{JSON.stringify(result.data, null, 2)}</pre>}
          </Panel>
        )}
      </div>
    </div>
  );
}
