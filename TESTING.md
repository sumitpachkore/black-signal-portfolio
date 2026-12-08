# Testing, results and known limitations

Everything below was measured on 2026-12-08/09 on a local production build (`next build --webpack` + `next start`), Windows 11.
There is no automated test suite yet; these are the manual and scripted checks that were actually run.

## Lighthouse (lighthouse@latest, headless Chrome, home page, first visit)

| Form factor | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Desktop | **99** | 100 | 100 | 100 |
| Mobile (simulated slow 4G, 4× CPU) | **81–84** (two runs) | 100 | 100 | 100 |

Desktop metrics:

- LCP 0.3 s
- TBT 10 ms
- CLS 0.026

Mobile metrics:

- LCP 1.0 s
- TBT 610–680 ms
- CLS 0.003
- Speed Index 2.8–4.1 s

**The mobile performance target of 90 is not met.** The two remaining causes:

1. **The intro loader.** It covers the page for about 2.6 s on a first visit, which delays visual completeness (Speed Index). Returning visitors get a ~1 s version, and same-session visits and reduced-motion users skip it entirely.
2. **Hydration.** React hydrates a long single page, which takes about 300 ms on a throttled CPU, plus GSAP for the loader and hero timelines.

Each section already hydrates in its own Suspense boundary, and off-screen sections use `content-visibility: auto`.

Further options, not done:

- Lazy-mount the below-fold client sections on approach.
- Shorten or skip the loader when `navigator.connection` is slow.

Optimisations made during this pass:

- Mobile TBT went from 1,990 ms to about 650 ms:
  - removed ScrollTrigger (it measures the whole page)
  - switched scroll reveals to a shared IntersectionObserver plus CSS transitions
  - dropped Framer `layout` animations on the project list
  - added `content-visibility` to off-screen sections
  - the loader counter no longer re-renders React
- Desktop CLS went from 0.115 to 0.026: the hero headline is now anchored from the top, so a font swap can't push it.

## Functional checks

| Area | Check | Result |
| --- | --- | --- |
| Routes | `/`, all 9 `/work/[slug]` return 200; unknown slug → 404 page | ✅ |
| Loader | Plays once; skip via button / Esc / Enter / click; CSS failsafe hides it if JS fails | ✅ |
| Navigation | Active section, mobile menu, hash links from case studies (`/#work`) | ✅ |
| Command palette | `/` and `Ctrl K` open it, filter, arrow keys, Enter, Esc | ✅ |
| Projects | Filters, drag/arrow-key track on desktop, vertical list on mobile, status badges | ✅ |
| Architecture | Node select (click + keyboard), inspector, implemented/proposed labels | ✅ |
| Journey | Progress line follows scroll; expandable entries | ✅ |
| `/api/lab` without a key | `503 not_configured`; UI shows SIMULATED | ✅ |
| `/api/lab` validation | Empty / too short / too long / bad mode → 400 | ✅ |
| `/api/lab` live path | Tested against a local **mock** OpenAI-compatible server (`OPENAI_BASE_URL`), not a real provider: sanitiser drops unknown keys, extract adds deterministic rule checks, timeout and 429 rate limit work | ✅ (mock) |
| `/api/contact` | Validation errors → 400; honeypot → silent 200; no Resend key → 503 with a pre-filled mailto fallback; 4th request in 10 min → 429 | ✅ |
| Document demo (rules) | Invoice passes; purchase order flags the deliberate total mismatch; leave request flags the reversed dates; "Subtotal" no longer matches "Total" | ✅ |
| Responsive | No horizontal overflow at 360 / 390 / 430 / 768 / 1024 / 1440 px | ✅ |
| Console | No errors or hydration warnings on the production build | ✅ |
| Reduced motion | Code paths reviewed (boot script skips the loader; reveals, hero, Journey and cursor effects bail out; CSS clamps animations). **Not tested with the OS setting turned on.** | ⚠️ reviewed only |

**Not yet tested:**

- a real Gemini or OpenAI key, end to end
- real Resend delivery
- Safari and Firefox (only Chromium was used)
- a physical touch device (touch was tested only through Chromium mobile emulation)
- screen readers (accessibility was checked with Lighthouse/axe and keyboard only)

## Known limitations

- **The rate limiter is in memory and per instance.** On serverless platforms each instance keeps its own counter, and counters reset on cold start. For real abuse protection, swap `src/lib/rate-limit.ts` for Upstash/Redis or Vercel KV. The IP comes from `x-forwarded-for`, which can only be trusted behind a proxy that sets it (Vercel does).
- **Default model IDs** (`gemini-2.5-flash`, `gpt-4.1-mini`) may be retired over time. Set `LLM_MODEL` if a provider rejects them.
- **The Prompt Lab, Agent Simulator and Insight Explorer run locally.** The Agent Simulator and Insight Explorer are deterministic simulations and are labelled that way. Only the Prompt Lab and Document demo call a model, and only when a key is set.

## Content to confirm (please review)

- **Project visuals are illustrations, not screenshots.** Each one says so on the card.
- **Concept projects** (AI Film Director, Business Agent, Business Intelligence, Document Intelligence, Traffic Monitoring) are marked as concepts with proposed architectures. If any of them has been built, update its `status` and add real details.
- **Ticket classification threshold:** an earlier diagram said 70% and the resume says 75%. The site uses **75%** everywhere. Correct it if the resume is wrong.
- **Journey "lessons"** in `src/data/experience.ts` are drafts written from the resume. Rewrite them in your own words.
- **GitHub URL:** `github.com/sumitpachkore` was taken from the Sahyadri Scholars repo's git remote. The Sahyadri repo itself isn't linked, because it may be private.
- **Resume PDF** (`public/resume/`) is a copy of your resume and **includes your phone number**, which becomes public once deployed. Replace it with a version without the phone number if you prefer.
- **Dates:** the Genipix internship (Jul–Dec 2026) and other timeline dates come from the resume. Check them before publishing.
