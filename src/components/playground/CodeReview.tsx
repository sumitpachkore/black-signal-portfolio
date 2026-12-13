"use client";

import { useState } from "react";
import { RotateCcw, ScanLine, Sparkles } from "lucide-react";
import type { LabApiError, LabApiSuccess } from "@/types";
import { diffScans, REVIEW_SAMPLES, scanCode, type Finding, type ReviewExplanation, type Severity } from "@/lib/code-review";
import { ErrorNote, ModeBadge, Panel, Spinner, useLabStatus } from "@/components/playground/shared";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* Mirrors the Secure Code Review Assistant: rules detect, the model only explains, a rescan verifies the fix. */

const MAX = 3500;
const SEV: Record<Severity, { label: string; cls: string; mark: string }> = {
  high: { label: "High", cls: "border-alert text-alert", mark: "▲" },
  medium: { label: "Medium", cls: "border-bone text-bone", mark: "■" },
  low: { label: "Low", cls: "border-line-strong text-ash", mark: "●" },
};

type Explained = { data: ReviewExplanation; detail: string };

export function CodeReview() {
  const status = useLabStatus();
  const live = status?.live === true;
  const [code, setCode] = useState<string>(REVIEW_SAMPLES[0].code);
  // Start with the first sample already scanned so the panel is never blank.
  const [findings, setFindings] = useState<Finding[]>(() => scanCode(REVIEW_SAMPLES[0].code));
  const [scannedCode, setScannedCode] = useState<string>(REVIEW_SAMPLES[0].code);
  const [diff, setDiff] = useState<{ fixed: number; added: number } | null>(null);
  const [explained, setExplained] = useState<Explained | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stale = code !== scannedCode;

  const scan = () => {
    const next = scanCode(code);
    setDiff(diffScans(findings, next));
    setFindings(next);
    setScannedCode(code);
    setExplained(null);
    setError(null);
    blip(next.length ? "open" : "confirm");
  };

  const explain = async () => {
    if (stale) scan();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "review", input: code }),
      });
      const json = (await res.json()) as LabApiSuccess<ReviewExplanation> | LabApiError;
      if (json.ok) {
        setExplained({ data: json.data, detail: `${json.provider} · ${json.model} · ${json.latencyMs} ms` });
        blip("confirm");
      } else {
        setError(json.message);
        blip("error");
      }
    } catch {
      setError("Network error: the request did not reach the server.");
      blip("error");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = (i: number) => {
    setCode(REVIEW_SAMPLES[i].code);
    setExplained(null);
    setError(null);
  };

  const reset = () => {
    setCode(REVIEW_SAMPLES[0].code);
    setFindings(scanCode(REVIEW_SAMPLES[0].code));
    setScannedCode(REVIEW_SAMPLES[0].code);
    setDiff(null);
    setExplained(null);
    setError(null);
  };

  const counts = { high: 0, medium: 0, low: 0 } as Record<Severity, number>;
  findings.forEach((f) => counts[f.rule.severity]++);

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <ModeBadge mode="rule-based" detail="13 common security checks" />
          {live && <ModeBadge mode="live" detail="explanations" />}
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="review-code" className="label">
              Python to review
            </label>
            <div className="flex flex-wrap gap-1.5">
              {REVIEW_SAMPLES.map((s, i) => (
                <button key={s.id} type="button" className={cn("chip hover:text-bone", code === s.code && "border-signal text-signal")} onClick={() => loadSample(i)}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <textarea
            id="review-code"
            value={code}
            onChange={(e) => setCode(e.target.value.slice(0, MAX))}
            spellCheck={false}
            rows={16}
            className="field mt-2 resize-y whitespace-pre font-mono text-[0.8125rem] leading-relaxed"
            aria-describedby="review-help"
          />
          <p id="review-help" className="mt-2 text-xs leading-relaxed text-concrete">
            Edit the code and scan again to verify a fix, the way the real tool&apos;s rescan works. Try the &quot;fixed&quot; sample after the first one.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={scan} className="btn btn-solid">
            <ScanLine size={14} aria-hidden /> {findings.length || diff ? "Rescan" : "Scan"}
          </button>
          {live && (
            <button type="button" onClick={explain} disabled={loading || (!stale && findings.length === 0)} className="btn disabled:opacity-50">
              <Sparkles size={14} aria-hidden /> {loading ? "Explaining" : "Explain with AI"}
            </button>
          )}
          <button type="button" onClick={reset} className="btn">
            <RotateCcw size={14} aria-hidden /> Reset
          </button>
        </div>
        {!live && status !== null && (
          <p className="text-xs leading-relaxed text-concrete">
            Detection is always rule-based. With a model key on the server, an &quot;Explain with AI&quot; step adds plain-language explanations of these exact findings.
          </p>
        )}
      </div>

      <div aria-live="polite" className="min-w-0 space-y-4">
        <Panel
          title={stale ? "Findings · code changed, rescan to update" : "Findings"}
          actions={<span className="label tabular-nums">{String(findings.length).padStart(2, "0")} issues</span>}
        >
          {diff && (diff.fixed > 0 || diff.added > 0) && (
            <p className="mb-4 border-l-2 border-signal pl-3 text-sm text-bone">
              Rescan: <span className="text-signal">{diff.fixed} fixed</span>, {diff.added} new since the last scan.
            </p>
          )}
          {findings.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-display text-2xl text-signal">No issues found.</p>
              <p className="mt-2 text-sm text-ash">None of the 13 checks matched. A real review would also run the full analyser and a person.</p>
            </div>
          ) : (
            <>
              <ul className="mb-4 flex flex-wrap gap-2" aria-label="Issues by severity">
                {(Object.keys(SEV) as Severity[]).map((s) => (
                  <li key={s} className={cn("border px-2 py-1 font-mono text-[0.75rem] uppercase tracking-[0.1em]", SEV[s].cls)}>
                    <span aria-hidden>{SEV[s].mark}</span> {SEV[s].label} · {counts[s]}
                  </li>
                ))}
              </ul>
              {explained?.data.summary && (
                <div className="mb-4 border border-signal/50 p-3">
                  <ModeBadge mode="live" detail={explained.detail} />
                  <p className="mt-2 text-sm leading-relaxed text-bone">{explained.data.summary}</p>
                </div>
              )}
              <ol className="space-y-3">
                {findings.map((f, i) => {
                  const ai = explained?.data.items.find((it) => it.id === i + 1);
                  return (
                    <li key={`${f.rule.id}-${f.line}`} className="border border-line">
                      <details className="group" open={i === 0}>
                        <summary className="flex cursor-pointer list-none items-start gap-3 p-3 hover:bg-coal [&::-webkit-details-marker]:hidden">
                          <span className={cn("mt-0.5 shrink-0 border px-1.5 py-0.5 font-mono text-[0.6875rem] uppercase", SEV[f.rule.severity].cls)}>
                            <span aria-hidden>{SEV[f.rule.severity].mark} </span>
                            {SEV[f.rule.severity].label}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm text-bone">{f.rule.name}</span>
                            <span className="label mt-0.5 block">
                              {f.rule.id} · line {f.line}
                            </span>
                          </span>
                          <span aria-hidden className="font-mono text-concrete transition-transform group-open:rotate-45">+</span>
                        </summary>
                        <div className="space-y-3 border-t border-line p-3">
                          <pre className="overflow-x-auto bg-obsidian px-3 py-2 font-mono text-[0.75rem] text-signal">
                            <span className="select-none text-concrete">{String(f.line).padStart(3, " ")} │ </span>
                            {f.snippet}
                          </pre>
                          {ai ? (
                            <>
                              <p className="text-sm leading-relaxed text-ash">
                                <span className="label mr-2 text-signal">AI</span>
                                {ai.explanation}
                              </p>
                              {ai.fix && <p className="text-sm leading-relaxed text-bone">Fix: {ai.fix}</p>}
                            </>
                          ) : (
                            <>
                              <p className="text-sm leading-relaxed text-ash">{f.rule.why}</p>
                              <p className="text-sm leading-relaxed text-bone">Fix: {f.rule.fix}</p>
                              <p className="label">Rule note, written in advance · not AI</p>
                            </>
                          )}
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </Panel>
        {loading && <Spinner label="Asking the model to explain these findings" />}
        {error && <ErrorNote>{error}</ErrorNote>}
        <p className="text-xs leading-relaxed text-concrete">
          A browser re-creation of the detection step, not the original tool: the real assistant runs Bandit and ESLint and stores scan history.
        </p>
      </div>
    </div>
  );
}
