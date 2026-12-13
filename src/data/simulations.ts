/* Step-by-step simulations for the "How they work" diagrams.
   Sample data only: fictional competitors, made-up signals, no real API calls.
   Failure notes are design notes for each step (simplified), not a log of the real workflow. */

export interface SimStep {
  node: string;
  /** Other nodes active in the same step (e.g. tools called by an agent). */
  also?: string[];
  title: string;
  input: string;
  output: string;
  /** One line for the run log. */
  log: string;
  /** Pause here until the visitor approves or rejects. */
  gate?: boolean;
  onlyIfApproved?: boolean;
}

export interface Simulation {
  dataset: string;
  steps: SimStep[];
  rejectedEnd: SimStep;
  failure: Record<string, string>;
}

export const simulations: Record<string, Simulation> = {
  "market-intel": {
    dataset: "Sample data: 3 fictional competitors (A, B, C) and 9 made-up signals. No real APIs are called.",
    steps: [
      {
        node: "trigger",
        title: "Run starts",
        input: "Schedule · every day, 08:00 IST",
        output: `{ "window": "last 24h", "competitors": ["A", "B", "C"] }`,
        log: "08:00 · window = last 24h · 3 competitors",
      },
      {
        node: "collect",
        also: ["serp", "news"],
        title: "Collect signals",
        input: `{ "competitors": ["A", "B", "C"], "window": "24h" }`,
        output: "9 raw items\n· SerpAPI: 5 search results\n· NewsAPI: 4 articles",
        log: "9 raw items from 2 sources",
      },
      {
        node: "summarise",
        title: "Summarise",
        input: "9 raw items (titles, snippets, links)",
        output: "A · cut its Pro plan price by 20%\nB · launched a feature similar to ours\nC · posted 3 sales job openings",
        log: "3 findings",
      },
      {
        node: "classify",
        title: "Classify risk (strict JSON)",
        input: "3 findings",
        output: `[
  { "finding": "A cut Pro price 20%", "risk": "High",   "reason": "direct price pressure on our main plan" },
  { "finding": "B similar feature",   "risk": "Medium", "reason": "overlaps a planned feature" },
  { "finding": "C hiring sales",      "risk": "Low",    "reason": "no product impact yet" }
]`,
        log: "1 High · 1 Medium · 1 Low · schema valid",
      },
      {
        node: "route",
        title: "Route by risk",
        input: "3 classified findings",
        output: "Escalate → A (High), B (Medium)\nLog only → C (Low)",
        log: "2 escalated · all 3 go to the log",
      },
      {
        node: "log",
        title: "Write run log",
        input: "3 findings + run metadata",
        output: "3 rows appended: run time · competitor · finding · risk · reason",
        log: "3 rows written to Sheets",
      },
      {
        node: "approve",
        gate: true,
        title: "Human approval",
        input: "2 escalated findings, sent for review by email",
        output: "Waiting for the reviewer: you.",
        log: "waiting for the reviewer",
      },
      {
        node: "alert",
        onlyIfApproved: true,
        title: "Send alert",
        input: "2 approved findings",
        output: "Email to stakeholders: 1 High, 1 Medium, each with its sources",
        log: "alert email sent",
      },
    ],
    rejectedEnd: {
      node: "approve",
      title: "Run ends, nothing sent",
      input: "Reviewer rejected the escalation",
      output: "No alert email. The findings stay in the run log for the record.",
      log: "no alert sent",
    },
    failure: {
      trigger: "If a run is missed, the next run widens its window to start from the last successful run.",
      collect: "If one source fails, the run continues with the other and notes the gap in the log.",
      serp: "Errors or rate limits: retry once, then skip this source for the run.",
      news: "Errors or rate limits: retry once, then skip this source for the run.",
      summarise: "No input means no findings; the run is still logged. Each finding keeps links to its sources.",
      classify: "The answer must parse as { finding, risk, reason } with risk Low, Medium or High. Anything else is rejected and retried, never guessed.",
      route: "An unknown risk value is treated as High, so it reaches a person instead of being dropped.",
      approve: "No reply means no alert: nothing is sent without an explicit approval.",
      alert: "A failed send is recorded in the run log so it can be retried.",
      log: "Every run is logged, including empty and rejected ones, so gaps are visible.",
    },
  },
};
