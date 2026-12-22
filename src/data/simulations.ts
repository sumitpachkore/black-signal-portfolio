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
        input: "Schedule · every 23 hours",
        output: `{ "target_company": "Agentix Labs", "sector": "AI agent platforms" }`,
        log: "run started",
      },
      {
        node: "competitors",
        also: ["serp1"],
        title: "Propose competitors (JSON)",
        input: "Target company, sector and regions",
        output: `{ "competitors_names": ["A", "B", "C"],
  "competitors": [{ "name": "A", "why_competitor": "same buyers", "evidence": [ ... ] }, ...] }`,
        log: "3 competitors proposed, schema valid",
      },
      {
        node: "approve",
        gate: true,
        title: "Human approval",
        input: "Competitor list A, B, C, sent by email",
        output: "Waiting for the reviewer: you.",
        log: "waiting for the reviewer",
      },
      {
        node: "insights",
        also: ["tools"],
        onlyIfApproved: true,
        title: "Gather the last 24 hours",
        input: `{ "competitors": ["A", "B", "C"], "window": "24h" }`,
        output: "9 items, de-duplicated and ranked\n· SerpAPI: 5 search results\n· NewsAPI: 4 articles and headlines",
        log: "9 items with sources and impact scores",
      },
      {
        node: "summarise",
        onlyIfApproved: true,
        title: "Summarise",
        input: "9 items (titles, summaries, links)",
        output: "A cut its Pro plan price by 20%. B launched a feature similar to ours. C posted 3 sales job openings.",
        log: "briefing written",
      },
      {
        node: "classify",
        onlyIfApproved: true,
        title: "Rate the risk (JSON)",
        input: "Briefing",
        output: `{ "risk_level": "MEDIUM",
  "top_reasons": ["A's price cut puts pressure on our main plan", "B's feature overlaps a planned one"],
  "recommended_actions": ["Review Pro pricing", "Compare B's feature with our roadmap"],
  "items_to_escalate": [{ "title": "A cuts Pro price", "url": "...", "why": "direct price pressure" }] }`,
        log: "risk MEDIUM · 2 reasons · 1 item to escalate",
      },
      {
        node: "route",
        onlyIfApproved: true,
        title: "Medium or high?",
        input: `{ "risk_level": "MEDIUM" }`,
        output: "Yes → send an alert, then log the run",
        log: "alert needed",
      },
      {
        node: "alert",
        onlyIfApproved: true,
        title: "Send alert",
        input: "Risk level, briefing, reasons, actions",
        output: "Email: Market Intelligence Alert: MEDIUM Risk Detected",
        log: "alert email sent",
      },
      {
        node: "log",
        onlyIfApproved: true,
        title: "Write run log",
        input: "Date, competitors, risk, findings, reasons, actions, escalations",
        output: "1 row appended to the Google Sheet",
        log: "1 row written to Sheets",
      },
    ],
    rejectedEnd: {
      node: "competitors",
      title: "Back to the competitor agent",
      input: "Reviewer rejected the list",
      output: "The competitor agent is asked again, and the new list goes back for approval. No news is gathered for a rejected list.",
      log: "list rejected, asking again",
    },
    failure: {
      trigger: "Starts every 23 hours. A missed run isn't made up later.",
      competitors: "Its answer must fit the parser's JSON schema, otherwise n8n stops the run with an error.",
      serp1: "No retries are set up for this call.",
      approve: "No reply leaves the run paused, so nothing further happens. In the exported version a Reject doesn't stop the run yet (see the README).",
      insights: "Told to flag unverified claims and give a source URL for every item.",
      tools: "No retries are set up for these calls.",
      summarise: "Writes plain text only; it doesn't add or remove items.",
      classify: "Fixed rules decide High, Medium or Low; the Information Extractor turns the answer into JSON fields.",
      route: "Anything that isn't Medium or High goes straight to the log.",
      alert: "No retry is set up for a failed send.",
      log: "Every run that reaches this point adds a row, with or without an alert.",
    },
  },
};
