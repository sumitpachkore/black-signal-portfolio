import { NextResponse } from "next/server";
import { callJson, getLlmConfig, LlmError } from "@/lib/llm";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { buildSystemPrompt, EXTRACTION_SYSTEM, sanitizeExtraction, sanitizePromptResult, validateDocument, type Technique } from "@/lib/lab-engine";
import { buildReviewUser, REVIEW_SYSTEM, sanitizeReview, scanCode } from "@/lib/code-review";
import type { LabApiError } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = Number(process.env.LAB_RATE_LIMIT ?? 8);
const WINDOW = Number(process.env.LAB_RATE_WINDOW_SEC ?? 600) * 1000;
const MAX_BODY = 8_000;
const TECHNIQUES: Technique[] = ["zero-shot", "role-rules", "structured"];

const fail = (status: number, body: LabApiError) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...(body.retryAfter ? { "Retry-After": String(body.retryAfter) } : {}) } });

/** Status probe so the UI can label the Lab LIVE or SIMULATED before anyone types. */
export async function GET() {
  const cfg = getLlmConfig();
  return NextResponse.json(
    cfg ? { live: true, provider: cfg.provider, model: cfg.model, limit: LIMIT, windowSec: WINDOW / 1000 } : { live: false },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const cfg = getLlmConfig();
  if (!cfg) return fail(503, { ok: false, code: "not_configured", message: "Live mode is off: no model provider key is configured on the server." });

  // ── Validate input ──
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BODY) return fail(413, { ok: false, code: "invalid_input", message: "Request is too large." });
  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail(413, { ok: false, code: "invalid_input", message: "Request is too large." });
    body = JSON.parse(raw);
  } catch {
    return fail(400, { ok: false, code: "invalid_input", message: "Body must be JSON." });
  }
  const { task, input, technique } = (body ?? {}) as { task?: unknown; input?: unknown; technique?: unknown };
  if (task !== "prompt" && task !== "extract" && task !== "review") return fail(400, { ok: false, code: "invalid_input", message: "Unknown task." });
  if (typeof input !== "string") return fail(400, { ok: false, code: "invalid_input", message: "Input must be text." });
  // Code keeps its indentation; other inputs are trimmed.
  const text = task === "review" ? input.replace(/\u0000/g, "").replace(/\s+$/, "") : input.replace(/\u0000/g, "").trim();
  const max = task === "prompt" ? 1200 : task === "review" ? 3500 : 2500;
  if (text.length < 8) return fail(400, { ok: false, code: "invalid_input", message: "Please write at least a short sentence." });
  if (text.length > max) return fail(400, { ok: false, code: "invalid_input", message: `Please keep it under ${max} characters.` });
  const tech: Technique = TECHNIQUES.includes(technique as Technique) ? (technique as Technique) : "structured";

  // Review: the server re-runs the rules itself and never trusts client-side findings.
  const findings = task === "review" ? scanCode(text) : [];
  if (task === "review" && findings.length === 0) return fail(400, { ok: false, code: "invalid_input", message: "The rules found nothing to explain in this code." });

  // ── Rate limit (per IP, sliding window) ──
  const rl = rateLimit(`lab:${clientKey(req)}`, LIMIT, WINDOW);
  if (!rl.ok) return fail(429, { ok: false, code: "rate_limited", message: "Live demo limit reached. Rule-based and simulated results still work; try again later for AI.", retryAfter: rl.retryAfter });

  // ── Call the model (nothing is stored or logged) ──
  const started = Date.now();
  try {
    if (task === "review") {
      const raw = await callJson(cfg, { system: REVIEW_SYSTEM, user: buildReviewUser(text, findings.slice(0, 12)), maxTokens: 900 });
      const data = sanitizeReview(raw, Math.min(findings.length, 12));
      if (!data) return fail(502, { ok: false, code: "bad_output", message: "The model's answer did not match the schema, so it was rejected." });
      return NextResponse.json({ ok: true, live: true, provider: cfg.provider, model: cfg.model, latencyMs: Date.now() - started, data }, { headers: { "Cache-Control": "no-store" } });
    }
    if (task === "prompt") {
      const raw = await callJson(cfg, { system: buildSystemPrompt(tech), user: `TASK:\n"""${text}"""`, maxTokens: 600 });
      const data = sanitizePromptResult(raw);
      if (!data) return fail(502, { ok: false, code: "bad_output", message: "The model's answer did not match the schema, so it was rejected." });
      return NextResponse.json({ ok: true, live: true, provider: cfg.provider, model: cfg.model, latencyMs: Date.now() - started, data }, { headers: { "Cache-Control": "no-store" } });
    }
    const raw = await callJson(cfg, { system: EXTRACTION_SYSTEM, user: `DOCUMENT:\n"""${text}"""`, maxTokens: 700 });
    const model = sanitizeExtraction(raw);
    if (!model) return fail(502, { ok: false, code: "bad_output", message: "The model's answer did not match the schema, so it was rejected." });
    return NextResponse.json(
      { ok: true, live: true, provider: cfg.provider, model: cfg.model, latencyMs: Date.now() - started, data: { model, rules: validateDocument(text) } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    if (err instanceof LlmError) {
      return fail(err.code === "timeout" ? 504 : 502, { ok: false, code: err.code, message: err.message });
    }
    return fail(500, { ok: false, code: "provider_error", message: "Something went wrong while calling the model." });
  }
}
