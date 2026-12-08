"use client";

import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { parseQuestion, presetQuestions, runQuery, type InsightResult } from "@/lib/insight-engine";
import { salesData } from "@/data/lab";
import { BarChart } from "@/components/playground/BarChart";
import { ErrorNote, ModeBadge, Panel } from "@/components/playground/shared";
import { blip } from "@/lib/sound";

export function InsightExplorer() {
  const [q, setQ] = useState(presetQuestions[0]);
  const [res, setRes] = useState<InsightResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = (question = q) => {
    setQ(question);
    const parsed = parseQuestion(question);
    if (!parsed) {
      setRes(null);
      setError("I couldn't map that to the sample data. Ask about revenue, orders, returns or return rate, by region, category or month.");
      blip("error");
      return;
    }
    setError(null);
    setRes(runQuery(parsed));
    blip("confirm");
  };

  const fmt = (v: number) =>
    res?.query.metric === "return_rate" ? `${v}%` : res?.query.metric === "revenue" ? `₹${v.toLocaleString("en-IN")}k` : v.toLocaleString("en-IN");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ModeBadge mode="rule-based" detail={`sample data · ${salesData.length} rows · fictional retail chain`} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="flex flex-col gap-3 md:flex-row md:items-end"
      >
        <div className="flex-1">
          <label htmlFor="insight-q" className="label">
            Ask the sample dataset a question
          </label>
          <input id="insight-q" value={q} onChange={(e) => setQ(e.target.value.slice(0, 160))} className="field mt-1" autoComplete="off" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-solid">
            <Play size={14} aria-hidden /> Ask
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setQ(presetQuestions[0]);
              setRes(null);
              setError(null);
            }}
          >
            <RotateCcw size={14} aria-hidden /> Reset
          </button>
        </div>
      </form>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Example questions">
        {presetQuestions.map((p) => (
          <button key={p} type="button" className="chip hover:text-bone" onClick={() => ask(p)}>
            {p}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {error && <ErrorNote>{error}</ErrorNote>}
        {!error && !res && (
          <div className="grid min-h-[14rem] place-items-center border border-dashed border-line p-6 text-center">
            <p className="label max-w-sm">Pick a question. The engine parses it, writes read-only SQL, runs it on the sample data and charts the answer.</p>
          </div>
        )}
        {res && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <Panel title="Understood as">
                <p className="font-display text-xl text-bone">{res.understood}</p>
              </Panel>
              <Panel title="Generated SQL · read-only">
                <pre className="overflow-x-auto font-mono text-[0.75rem] leading-relaxed text-signal">{res.sql}</pre>
              </Panel>
              <Panel title="Insights · computed, not generated">
                <ul className="space-y-2 text-sm leading-relaxed text-bone">
                  {res.narrative.map((n) => (
                    <li key={n} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-signal" />
                      {n}
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
            <div className="border border-line p-4 lg:col-span-7">
              <BarChart rows={res.rows} unit={res.unit} title={res.understood} format={fmt} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
