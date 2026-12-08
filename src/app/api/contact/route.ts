import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 10_000) return NextResponse.json({ ok: false, message: "Message is too long." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  const honeypot = String(body.company ?? "");

  // Bots fill hidden fields: pretend success, send nothing.
  if (honeypot) return NextResponse.json({ ok: true });

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) errors.name = "Please enter your name (2–80 characters).";
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = "Please enter a valid email address.";
  if (message.length < 20 || message.length > 3000) errors.message = "Please write between 20 and 3000 characters.";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, message: "Please fix the highlighted fields.", errors }, { status: 400 });

  const rl = rateLimit(`contact:${clientKey(req)}`, 3, 10 * 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, message: `Too many messages. Try again in ${Math.ceil(rl.retryAfter / 60)} min.` }, { status: 429 });

  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!key || !to || !from) {
    return NextResponse.json({ ok: false, code: "not_configured", message: "Direct sending isn't set up yet." }, { status: 503 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: controller.signal,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `BLACK / SIGNAL · message from ${name}`.slice(0, 120),
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `<p><strong>From:</strong> ${esc(name)} &lt;${esc(email)}&gt;</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
      }),
    });
    if (!res.ok) return NextResponse.json({ ok: false, message: "The mail service rejected the message. Please email directly." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Could not reach the mail service. Please email directly." }, { status: 504 });
  } finally {
    clearTimeout(timer);
  }
}
