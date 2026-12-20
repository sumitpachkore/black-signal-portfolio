/* Business Insight Explorer — a deterministic, rule-based "question → query → chart" engine
   over the fictional sample dataset in data/lab.ts. No LLM involved; the UI says so.
   It is a small in-browser version of the BI Analyst project's pipeline: parse intent → build SQL → execute → narrate. */

import { categories, months, regions, salesData, type Category, type Region, type SalesRow } from "@/data/lab";

export type Metric = "revenue" | "orders" | "returns" | "return_rate";
export type Dimension = "region" | "category" | "month";

export interface InsightQuery {
  metric: Metric;
  groupBy: Dimension;
  region?: Region;
  category?: Category;
  quarter?: 1 | 2 | 3 | 4;
}

export interface InsightResult {
  query: InsightQuery;
  sql: string;
  rows: { label: string; value: number }[];
  narrative: string[];
  unit: string;
  understood: string;
}

export const presetQuestions = [
  "Which region had the highest revenue?",
  "Show monthly revenue trend",
  "Return rate by category",
  "Electronics orders by region in Q4",
  "Monthly revenue in Pune",
];

export const metricMeta: Record<Metric, { label: string; unit: string; sql: string }> = {
  revenue: { label: "Revenue", unit: "₹ thousand", sql: "SUM(revenue)" },
  orders: { label: "Orders", unit: "orders", sql: "SUM(orders)" },
  returns: { label: "Returns", unit: "returns", sql: "SUM(returns)" },
  return_rate: { label: "Return rate", unit: "%", sql: "ROUND(100.0 * SUM(returns) / SUM(orders), 1)" },
};

export function parseQuestion(q: string): InsightQuery | null {
  const s = q.toLowerCase();
  if (!s.trim()) return null;
  let metric: Metric = "revenue";
  if (/return rate|% return|returns? (per|rate)/.test(s)) metric = "return_rate";
  else if (/return/.test(s)) metric = "returns";
  else if (/order|volume|count/.test(s)) metric = "orders";
  else if (/revenue|sales|income|turnover/.test(s)) metric = "revenue";

  const region = regions.find((r) => s.includes(r.toLowerCase()));
  const category = categories.find((c) => s.includes(c.toLowerCase()));
  const qm = s.match(/\bq([1-4])\b/);
  const quarter = qm ? (Number(qm[1]) as 1 | 2 | 3 | 4) : undefined;

  let groupBy: Dimension;
  if (/month|trend|over time|season|timeline/.test(s)) groupBy = "month";
  else if (/by category|categor|product|segment/.test(s)) groupBy = "category";
  else if (/by region|region|city|cities|where/.test(s)) groupBy = "region";
  else groupBy = region ? "category" : "region";
  if (groupBy === "region" && region) groupBy = "category";
  if (groupBy === "category" && category) groupBy = region ? "month" : "region";

  const known = /revenue|sales|order|return|trend|month|region|categor|which|top|best|worst|q[1-4]|by /.test(s) || region || category;
  if (!known) return null;
  return { metric, groupBy, region, category, quarter };
}

function quarterMonths(q: number) {
  return months.slice((q - 1) * 3, q * 3) as readonly string[];
}

export function runQuery(query: InsightQuery): InsightResult {
  const { metric, groupBy, region, category, quarter } = query;
  let rows: SalesRow[] = salesData;
  const where: string[] = [];
  if (region) { rows = rows.filter((r) => r.region === region); where.push(`region = '${region}'`); }
  if (category) { rows = rows.filter((r) => r.category === category); where.push(`category = '${category}'`); }
  if (quarter) {
    const qm = quarterMonths(quarter);
    rows = rows.filter((r) => qm.includes(r.month));
    where.push(`month IN (${qm.map((m) => `'${m}'`).join(", ")})`);
  }
  const keys: string[] = groupBy === "month" ? [...months] : groupBy === "region" ? [...regions] : [...categories];
  const out = keys
    .map((k) => {
      const g = rows.filter((r) => r[groupBy] === k);
      if (!g.length) return null;
      const sum = (f: keyof SalesRow) => g.reduce((a, r) => a + (r[f] as number), 0);
      const value = metric === "return_rate" ? Math.round((1000 * sum("returns")) / sum("orders")) / 10 : sum(metric);
      return { label: k, value };
    })
    .filter(Boolean) as { label: string; value: number }[];

  const m = metricMeta[metric];
  const sql = [
    `SELECT ${groupBy}, ${m.sql} AS ${metric}`,
    `FROM sample_sales`,
    where.length ? `WHERE ${where.join("\n  AND ")}` : null,
    `GROUP BY ${groupBy}`,
    groupBy === "month" ? `ORDER BY month_index;` : `ORDER BY ${metric} DESC;`,
  ].filter(Boolean).join("\n");

  const sorted = groupBy === "month" ? out : [...out].sort((a, b) => b.value - a.value);
  const narrative: string[] = [];
  const fmt = (v: number) => (metric === "return_rate" ? `${v}%` : metric === "revenue" ? `₹${v.toLocaleString("en-IN")}k` : v.toLocaleString("en-IN"));
  if (sorted.length) {
    const max = sorted.reduce((a, b) => (b.value > a.value ? b : a));
    const min = sorted.reduce((a, b) => (b.value < a.value ? b : a));
    const total = sorted.reduce((a, b) => a + b.value, 0);
    narrative.push(`${max.label} leads with ${fmt(max.value)}; ${min.label} is lowest at ${fmt(min.value)}.`);
    if (metric !== "return_rate" && groupBy !== "month") narrative.push(`${max.label} accounts for ${Math.round((100 * max.value) / total)}% of the total shown.`);
    if (groupBy === "month" && sorted.length >= 6) {
      const h1 = sorted.slice(0, 6).reduce((a, b) => a + b.value, 0);
      const h2 = sorted.slice(6).reduce((a, b) => a + b.value, 0);
      if (metric !== "return_rate") narrative.push(`Second half is ${h2 >= h1 ? "up" : "down"} ${Math.abs(Math.round(((h2 - h1) / h1) * 100))}% on the first half, with a festive-season peak in ${max.label}.`);
    }
    if (metric === "return_rate") narrative.push(`Spread between highest and lowest: ${Math.round((max.value - min.value) * 10) / 10} percentage points.`);
  }
  const scope = [category, region, quarter ? `Q${quarter}` : null].filter(Boolean).join(" · ");
  return {
    query,
    sql,
    rows: sorted,
    narrative,
    unit: m.unit,
    understood: `${m.label} by ${groupBy}${scope ? ` · ${scope}` : ""}`,
  };
}
