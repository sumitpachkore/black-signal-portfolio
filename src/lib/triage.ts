/* Ticket triage: browser re-creation of the routing logic from the IPABOTS internship project.
   The production system used a model trained on Vertex AI. Here, a transparent keyword-and-intent
   scorer stands in for the model so the *routing* behaviour can be shown: per-class confidence,
   a confidence threshold, human review below it, and a feedback loop from reviewed tickets.
   Categories are illustrative examples, not the original label set. */

export const CATEGORIES = [
  { id: "billing", label: "Billing", queue: "Billing team" },
  { id: "technical", label: "Technical issue", queue: "Support engineers" },
  { id: "access", label: "Account access", queue: "Identity desk" },
  { id: "feature", label: "Feature request", queue: "Product backlog" },
  { id: "general", label: "General enquiry", queue: "Front desk" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type Weights = Record<CategoryId, Record<string, number>>;

/* Phrases (intent) weigh more than single keywords. */
export const BASE_WEIGHTS: Weights = {
  billing: { invoice: 2, invoices: 2, charged: 2.2, charge: 1.6, refund: 2.4, payment: 2, billing: 2.2, subscription: 1.8, price: 1.2, pricing: 1.2, card: 1.2, receipt: 1.8, overcharged: 2.6, "charged twice": 2.4, "money back": 2.2, plan: 0.8, renew: 1.4, gst: 1.6 },
  technical: { error: 2, crash: 2.4, crashes: 2.4, bug: 2.2, broken: 1.8, "not working": 2.2, fails: 1.8, failed: 1.6, slow: 1.4, timeout: 1.8, "500": 1.6, install: 1.4, sync: 1.4, upload: 1.4, freezes: 2, blank: 1.2, loading: 1 },
  access: { login: 2.4, "log in": 2.4, "sign in": 2.2, password: 2, reset: 1.4, locked: 2.2, otp: 2.2, "2fa": 2.2, username: 1.6, "verify my email": 1.8, verification: 1.4, "account access": 2.4, "locked out": 2.6 },
  feature: { feature: 2, "would be great": 2.2, "would love": 2, suggest: 1.8, suggestion: 1.8, "please add": 2.2, "support for": 1.6, integration: 1.4, "dark mode": 2, export: 1.2, wish: 1.4, roadmap: 1.6 },
  general: { question: 1.2, hours: 1.6, "office hours": 2, contact: 1.2, information: 1.2, "how do i": 1, policy: 1.4, thanks: 0.6, hello: 0.4, hi: 0.4, location: 1.4, partnership: 1.6 },
};

export const STOPWORDS = new Set(
  "the a an and or but to of in on for with my your our is are was were be been it this that i we you they me us can could would should will just please hi hello thanks there their them from at as by have has had do does did not no yes so very also any some what when where which who why how about after before into out up down over again more most other such only own same than too".split(" "),
);

export interface TriageResult {
  scores: { id: CategoryId; label: string; p: number }[]; // sorted, probabilities sum to 1
  top: { id: CategoryId; label: string; queue: string; p: number };
  matched: string[];
}

const norm = (t: string) => ` ${t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ")} `;

export function classify(text: string, learned?: Partial<Weights>): TriageResult {
  const t = norm(text);
  const raw: Record<string, number> = {};
  const matched = new Set<string>();
  for (const c of CATEGORIES) {
    let s = c.id === "general" ? 0.6 : 0; // small prior: unclear tickets lean "general"
    const table = { ...BASE_WEIGHTS[c.id], ...(learned?.[c.id] ?? {}) };
    for (const [term, w] of Object.entries(table)) {
      if (t.includes(` ${term} `)) {
        s += w;
        matched.add(term);
      }
    }
    raw[c.id] = s;
  }
  // Softmax turns scores into per-class confidence.
  const k = 0.5; // temperature: low enough that mixed tickets land below a 75% threshold
  const max = Math.max(...Object.values(raw));
  const exps = CATEGORIES.map((c) => Math.exp(k * (raw[c.id] - max)));
  const sum = exps.reduce((a, b) => a + b, 0);
  const scores = CATEGORIES.map((c, i) => ({ id: c.id, label: c.label, p: exps[i] / sum })).sort((a, b) => b.p - a.p);
  const best = CATEGORIES.find((c) => c.id === scores[0].id)!;
  return { scores, top: { id: best.id, label: best.label, queue: best.queue, p: scores[0].p }, matched: [...matched] };
}

/** "Retraining" for the demo: words from a human-labelled ticket get a small weight for that class (this session only). */
export function learnFrom(text: string, label: CategoryId, learned: Partial<Weights>): Partial<Weights> {
  const words = norm(text).trim().split(" ").filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  const next: Partial<Weights> = { ...learned, [label]: { ...(learned[label] ?? {}) } };
  for (const w of new Set(words)) next[label]![w] = Math.min(3, (next[label]![w] ?? 0) + 1.8);
  return next;
}

export const TRIAGE_SAMPLES = [
  { label: "Double charge", text: "I was charged twice for my subscription this month. Please refund the extra payment." },
  { label: "App crash", text: "The app crashes with an error every time I try to upload a file. It was working yesterday." },
  { label: "Locked out", text: "I can't log in after resetting my password, it says my account is locked." },
  { label: "Ambiguous", text: "Hi, quick question about your office hours, and do your invoices show GST?" },
] as const;
