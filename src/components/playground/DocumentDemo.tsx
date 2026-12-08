"use client";

import { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { ExtractionResult, LabApiError, LabApiSuccess } from "@/types";
import { sampleDocs } from "@/data/lab";
import { extractRuleBased } from "@/lib/lab-engine";
import { ErrorNote, ModeBadge, Panel, Spinner, useLabStatus } from "@/components/playground/shared";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

type Engine = "rules" | "live";
type Out = { engine: Engine; result: ExtractionResult; rules: string[]; detail?: string };

function highlight(text: string, values: string[]) {
  const vals = values.filter((v) => v && v.length > 2 && text.includes(v)).sort((a, b) => b.length - a.length);
  if (!vals.length) return text;
  const re = new RegExp(`(${vals.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(re).map((part, i) => (vals.includes(part) ? <mark key={i} className="bg-signal/20 text-signal outline outline-1 outline-signal/60">{part}</mark> : part));
}

export function DocumentDemo() {
  const status = useLabStatus();
  const live = status?.live === true;
  const [docId, setDocId] = useState(sampleDocs[0].id);
  const [text, setText] = useState(sampleDocs[0].text);
  const [engine, setEngine] = useState<Engine>("rules");
  const [loading, setLoading] = useState(false);
  const [out, setOut] = useState<Out | null>(null);
  const [error, setError] = useState<string | null>(null);

  const values = useMemo(() => out?.result.fields.map((f) => f.value ?? "").filter(Boolean) ?? [], [out]);

  const run = async () => {
    setError(null);
    if (text.trim().length < 20) {
      setError("Paste or pick a document with a bit more text.");
      return;
    }
    if (text.length > 2500) {
      setError("Please keep documents under 2,500 characters for this demo.");
      return;
    }
    blip("open");
    if (engine === "rules") {
      const r = extractRuleBased(text);
      setOut({ engine: "rules", result: r, rules: r.issues });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "extract", input: text }) });
      const json = (await res.json()) as LabApiSuccess<{ model: ExtractionResult; rules: string[] }> | LabApiError;
      if (json.ok) {
        setOut({ engine: "live", result: json.data.model, rules: json.data.rules, detail: `${json.provider} · ${json.latencyMs} ms` });
        blip("confirm");
      } else {
        setError(json.message);
        blip("error");
      }
    } catch {
      setError("Network error: the request did not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  const pick = (id: string) => {
    const d = sampleDocs.find((s) => s.id === id)!;
    setDocId(id);
    setText(d.text);
    setOut(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Sample documents" className="flex flex-wrap gap-1.5">
          {sampleDocs.map((d) => (
            <button key={d.id} type="button" aria-pressed={docId === d.id} className="chip hover:text-bone" onClick={() => pick(d.id)}>
              {d.label}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Extraction engine" className="flex border border-line">
          {(["rules", "live"] as Engine[]).map((e) => (
            <button
              key={e}
              type="button"
              role="radio"
              aria-checked={engine === e}
              disabled={e === "live" && !live}
              title={e === "live" && !live ? "Live mode needs a model API key on the server" : undefined}
              onClick={() => setEngine(e)}
              className={cn("label px-3 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40", engine === e ? "bg-bone text-obsidian" : "hover:text-bone")}
            >
              {e === "rules" ? "Rule-based" : `Live LLM${live ? "" : " (off)"}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <label htmlFor="doc-text" className="label">
            Sample document · fictional data · editable
          </label>
          {out ? (
            <div className="relative mt-2">
              <pre className="max-h-[26rem] min-h-[18rem] overflow-auto border border-line bg-coal p-4 font-mono text-[0.75rem] leading-relaxed text-ash">{highlight(text, values)}</pre>
              <button type="button" className="label absolute right-3 top-3 bg-coal px-2 py-1 hover:text-bone" onClick={() => setOut(null)}>
                Edit text
              </button>
            </div>
          ) : (
            <textarea
              id="doc-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="mt-2 block max-h-[26rem] min-h-[18rem] w-full resize-y border border-line bg-coal p-4 font-mono text-[0.75rem] leading-relaxed text-ash focus:border-signal focus:outline-none"
            />
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={run} disabled={loading} className="btn btn-solid disabled:opacity-60">
              <Play size={14} aria-hidden /> Extract
            </button>
            <button type="button" onClick={() => pick(docId)} className="btn">
              <RotateCcw size={14} aria-hidden /> Reset
            </button>
          </div>
        </div>

        <div aria-live="polite" className="min-h-[18rem]">
          {loading && <Spinner label="Extracting with the model" />}
          {!loading && error && <ErrorNote>{error}</ErrorNote>}
          {!loading && !error && !out && (
            <div className="grid h-full min-h-[18rem] place-items-center border border-dashed border-line p-6 text-center">
              <p className="label max-w-xs">Extract to see fields, confidence and the validation rules that check them.</p>
            </div>
          )}
          {!loading && out && (
            <div className="space-y-4">
              <Panel title={`Extracted · ${out.result.document_type.replace(/_/g, " ")}`} actions={<ModeBadge mode={out.engine === "live" ? "live" : "rule-based"} detail={out.detail} />}>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="label border-b border-line">
                      <th className="py-2 font-normal">Field</th>
                      <th className="py-2 font-normal">Value</th>
                      <th className="py-2 text-right font-normal">Conf.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {out.result.fields.map((f) => (
                      <tr key={f.key} className="border-b border-line align-top">
                        <td className="py-2 pr-3 text-concrete">{f.label}</td>
                        <td className={cn("py-2 pr-3", f.value ? "text-bone" : "text-concrete italic")}>{f.value ?? "not found"}</td>
                        <td className="py-2 text-right">
                          <span className={cn("label", f.confidence === "high" ? "text-signal" : f.confidence === "low" ? "text-alert" : "text-bone")}>{f.confidence}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {out.result.summary && <p className="mt-4 text-sm text-ash">{out.result.summary}</p>}
              </Panel>
              <Panel title="Validation · deterministic rules">
                {out.rules.length ? (
                  <ul className="space-y-2">
                    {out.rules.map((r) => (
                      <li key={r} className="flex gap-3 text-sm text-bone">
                        <span className="label text-alert">✕</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-signal">✓ Totals, tax and dates are consistent.</p>
                )}
                {out.engine === "live" && out.result.issues.length > 0 && (
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="label">Model also noticed</p>
                    <ul className="mt-2 space-y-1 text-sm text-ash">
                      {out.result.issues.map((r) => (
                        <li key={r}>— {r}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="mt-4 text-xs text-concrete">
                  {out.rules.length ? "Flagged → would go to human review." : "Clean → would be exported automatically."} Rules run on every extraction, including the model&apos;s.
                </p>
              </Panel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
