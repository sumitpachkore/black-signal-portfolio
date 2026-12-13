# Sumit Pachkore · AI Engineer portfolio

An experimental, editorial portfolio built with Next.js (App Router), TypeScript, Tailwind CSS 4, GSAP and Framer Motion.
Everything on the site comes from the resume and real project repositories. Concepts are labelled as concepts, and project visuals are labelled as illustrations.

See [TESTING.md](TESTING.md) for what has been verified, the Lighthouse results and the known limitations.

---

## Quick start

Requirements: **Node.js 20+** (tested on Node 24 LTS).

```powershell
npm install
copy .env.example .env.local   # optional: the site works with no keys at all
npm run dev                    # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server (webpack mode, see the Windows note below) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check |

### Windows note: Smart App Control

On this machine, Windows Smart App Control blocks Next's native SWC compiler (`next-swc.win32-x64-msvc.node`). The project works around it:

- `@next/swc-wasm-nodejs` is a dev dependency, so Next falls back to the WebAssembly compiler.
- `next.config.mjs` sets `NEXT_TEST_WASM_DIR` on Windows. Next's own WASM path lookup fails there.
- The scripts pass `--webpack`, because Turbopack has no WASM fallback.

On macOS, Linux or Vercel the native compiler is used and none of this matters. Once Smart App Control is off, or the binary is allowed, you can drop `--webpack`.

If `node` isn't found in a new terminal after installing it with winget, open a new terminal, or run
`$env:Path = "C:\Program Files\nodejs;" + $env:Path`.

---

## Environment variables

All variables are optional. Without them, the site runs fully: the "Try it" demos are clearly labelled **SIMULATED**, and the contact form falls back to a pre-filled email.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | Set **one** to switch the Prompt Lab and Document demo to **LIVE** |
| `LLM_PROVIDER` | `gemini` / `openai`. Only needed if both keys are set. |
| `LLM_MODEL` | Model override. Defaults: `gemini-2.5-flash`, `gpt-4.1-mini`. Check that these are still current. |
| `OPENAI_BASE_URL` | Any OpenAI-compatible endpoint (e.g. a proxy or a local server) |
| `LAB_RATE_LIMIT`, `LAB_RATE_WINDOW_SEC` | Live requests allowed per IP per window (default 8 per 10 min) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery through [Resend](https://resend.com). The sender domain must be verified in Resend. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, the sitemap and the Open Graph image |

Keys are only read in server code (`src/lib/llm.ts` is `server-only`), and they never reach the browser bundle.

### How the live LLM demo is protected (`src/app/api/lab/route.ts`)

- **Input validation:** the body is capped at 8 KB, prompts at 1,200 characters and documents at 2,500.
- **Rate limit:** a per-IP sliding window (see Known limitations in TESTING.md).
- **Bounded calls:** a 15 s timeout and an output token cap on every call.
- **Strict output:** JSON-only responses. Model output is sanitised against a fixed schema; unknown keys are dropped.
- **Deterministic checks:** the document demo always adds rule-based checks (totals, dates) next to the model output.
- **Clear status:** without a key the route returns `503 not_configured`, and the UI says it is simulated. It never fakes a "live" answer.

---

## Deploying (Vercel)

1. Push the folder to a GitHub repository. `.env*` files are ignored, except `.env.example`.
2. Import the repository in Vercel. It detects Next.js; the build command `npm run build` works as is.
3. Add the environment variables above under **Project → Settings → Environment Variables**. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
4. Deploy. The home page and the 9 case studies are pre-rendered; only `/api/lab` and `/api/contact` run as functions.

Any Node host works too: run `npm run build`, then `npm start`. Put it behind a proxy that sets `x-forwarded-for`.

---

## Editing content

All copy lives in typed data files. The components only render it.

| File | Contents |
| --- | --- |
| `src/data/profile.ts` | Name, roles, email, LinkedIn, GitHub, resume path, section list |
| `src/data/projects.ts` | Projects: status (`completed` / `in-development` / `concept`), problem, approach, stack, results, links |
| `src/data/skills.ts` | Technologies and how each was actually used (drives the Capabilities map) |
| `src/data/architectures.ts` | Architecture diagrams: nodes, edges, and `implemented` / `proposed` |
| `src/data/experience.ts` | Journey timeline. **The "lessons" text is a draft to rewrite in your own voice.** |
| `src/data/lab.ts` | Sample documents and the deterministic dataset for the "Try it" demos |
| `public/resume/Sumit-Pachkore-Resume.pdf` | The resume served by "View resume" |

Rules the site follows, so please keep them:

- **Only real results.** Add a result only if it is real and you can back it up.
- **Honest status.** Concepts stay `concept` until they have been built.
- **Real links only.** Add a `repo` or `demo` link only when it is public.

### Adding real screenshots

Project cards currently show SVG illustrations (`src/components/projects/ProjectVisual.tsx`), each marked "Illustrative, not a screenshot".
To use a real screenshot:

1. Put the image in `public/work/<slug>.webp`.
2. Render it with `next/image` in the case study, and in the card instead of `<ProjectVisual>`.
3. Remove the illustration label for that project.

---

## Project structure

```
src/
  app/            routes: home, /work/[slug], api/lab, api/contact, OG image, sitemap, robots, errors
  components/     one folder per section + navigation, cursor, loader, animations, ui
  data/           all content (see above)
  lib/            llm client, lab + insight engines, rate limiter, sound, observers
  hooks/          media queries, active section
  styles/         globals.css (Tailwind @theme tokens + component classes)
```

### Keyboard

- `/` or `Ctrl K` opens the command palette.
- `Esc`, `Enter` or a click skips the intro.
- The arrow keys work in tabs, the project track and diagram nodes.
- Every interaction also works without a mouse, and the custom cursor only appears on fine pointers.
