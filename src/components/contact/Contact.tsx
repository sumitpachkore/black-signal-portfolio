"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { profile } from "@/data/profile";
import { blip } from "@/lib/sound";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      blip("confirm");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  // The site sends nothing itself: both buttons open the visitor's own email with the text filled in.
  const subject = encodeURIComponent(name.trim() ? `Hello from ${name.trim()}` : "Hello from your portfolio");
  const body = encodeURIComponent(message.trim());
  const mailto = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${subject}&body=${body}`;

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pb-10 pt-16 md:pt-20">
      <div className="shell">
        <SectionLabel code="07" label="Contact" />
        <MaskHeading
          id="contact-title"
          lines={["GET IN", "TOUCH."]}
          highlight={["TOUCH."]}
          className="mt-8 text-[length:var(--text-section)] md:mt-10"
          lineClassName="md:[&:nth-child(2)]:pl-[16.66%]"
        />

        <div className="mt-12 grid gap-16 md:mt-16 lg:grid-cols-12 lg:gap-6">
          {/* Channels */}
          <Reveal className="lg:col-span-5">
            <p data-reveal className="label">Direct line</p>
            <div data-reveal className="mt-4 flex flex-wrap items-center gap-3">
              <a href={`mailto:${profile.email}`} className="break-all font-display text-[clamp(1.35rem,2.6vw,2.4rem)] leading-none tracking-tight hover:text-signal" data-cursor="Write">
                {profile.email}
              </a>
              <button type="button" onClick={copy} className="chip hover:text-bone" aria-label="Copy email address">
                {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </button>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>
            <ul data-reveal className="mt-10 border-t border-line">
              {[
                { label: "LinkedIn", href: profile.linkedin, meta: "linkedin.com/in/sumitpachkore" },
                { label: "GitHub", href: profile.github, meta: "@sumitpachkore" },
                { label: "Resume", href: profile.resume, meta: "PDF · Dec 2026" },
              ].map((l) => (
                <li key={l.label} className="border-b border-line">
                  <a href={l.href} target="_blank" rel="noopener" className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-5" data-cursor="Open">
                    <span className="font-display text-2xl tracking-tight group-hover:text-signal">{l.label}</span>
                    <span className="label flex items-center gap-2">
                      {l.meta} <ArrowUpRight size={14} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p data-reveal className="label mt-6">
              Based in {profile.location}
            </p>
          </Reveal>

          {/* Message: written here, sent from the visitor's own email */}
          <div role="group" aria-labelledby="write-title" className="lg:col-span-6 lg:col-start-7">
            <p id="write-title" className="label">Or write a message</p>
            <div className="mt-4 grid gap-6">
              <div>
                <label htmlFor="c-name" className="label text-[0.6875rem]">Your name</label>
                <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="field" maxLength={80} />
              </div>
              <div>
                <label htmlFor="c-message" className="label text-[0.6875rem]">Message</label>
                <textarea id="c-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="field resize-y" maxLength={1500} />
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={gmail} target="_blank" rel="noopener noreferrer" className="btn btn-solid" data-cursor="Write">
                <Send size={14} aria-hidden /> Open in Gmail
              </a>
              <a href={mailto} className="btn" data-cursor="Write">
                Open in email app <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ash">Your message opens in your own email, ready to send.</p>
          </div>
        </div>
      </div>

      <Footer />
    </section>
  );
}

function Footer() {
  return (
    <footer className="shell mt-32 md:mt-48">
      <svg aria-hidden viewBox="0 0 1000 132" className="block h-auto w-full select-none">
        <text x="0" y="118" textLength="1000" lengthAdjust="spacingAndGlyphs" className="font-display" fontSize="150" fontWeight="500" letterSpacing="-6" fill="rgb(245 245 240 / 0.06)">
          SUMIT PACHKORE<tspan fill="rgb(197 255 67 / 0.4)">.</tspan>
        </text>
      </svg>
      <div className="label mt-6 flex flex-col gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
        <span>
          {profile.name} · Pune · {new Date().getFullYear()}
        </span>
        <span>{profile.tagline}</span>
        <span>
          Press <kbd className="text-bone">/</kbd> for commands
        </span>
      </div>
    </footer>
  );
}
