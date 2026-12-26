import type { Project, ProjectCategory, ProjectStatus } from "@/types";

/* ──────────────────────────────────────────────────────────────
   PROJECT DATA: source of truth for the gallery and case studies.

   Rules:
   • "completed" ......... only what the resume or a public repository documents as built.
   • "in-development" .... what the code genuinely does today + what is planned.
   • "concept" ........... proposed work. Never describe it as built.
   • repo / demo / screenshots stay undefined until real, public URLs exist.

   Sources: SumitPachkore_RESUME.pdf (Nov 2026), ai-bi-analyst, document-intelligence, ai-film-director, ai-business-agent and ai-traffic-monitor repositories (Dec 2026), ssc-platform repository
   README + commit history (Dec 2026), IPABOTS "Ticket Diagram.pdf".
   ────────────────────────────────────────────────────────────── */

export const statusMeta: Record<ProjectStatus, { label: string; short: string; description: string }> = {
  completed: { label: "Completed", short: "LIVE · DONE", description: "Built and documented." },
  "in-development": { label: "In development", short: "IN BUILD", description: "Working code exists; parts are still planned." },
  concept: { label: "Concept", short: "PROPOSED", description: "Designed, not yet built." },
};

export const categoryMeta: Record<ProjectCategory, string> = {
  agentic: "Agentic & Automation",
  generative: "Generative AI",
  "ml-vision": "ML & Vision",
  security: "Security",
  product: "Product",
};

export const projects: Project[] = [
  {
    slug: "business-agent",
    index: "01",
    title: "Autonomous Business Agent",
    shortTitle: "Business Agent",
    kicker: "Inbox to actions · Gemini tool calling + approvals",
    summary:
      "An AI operations agent that works through a small business's inbox: it looks up orders, customers and the calendar, then adds orders, records payments, books meetings, creates tasks and drafts replies. Routine work runs at once and can be undone; anything outgoing waits for a person.",
    status: "completed",
    statusNote: "Built December 2026. Code, tests and README are public on GitHub; it runs locally with your own Gemini key, on an invented practice business whose outbox never really sends anything.",
    period: "December 2026",
    categories: ["agentic"],
    stack: ["python", "fastapi", "gemini", "llms", "ai-agents", "tool-calling", "agentic-workflows", "prompt-engineering", "sql", "html-css", "github"],
    problem:
      "Small teams lose hours to inbox triage, scheduling and status reports: repetitive work that still needs judgement. Letting an AI act on email is risky, because it can get a price or a date wrong, reply to the wrong person, or be talked into something by the email itself.",
    goals: [
      "Handle routine operations end to end: orders, payments, meetings, complaints, reports, invoices.",
      "Let code, not the model, decide what is allowed, and ask a person before sending or committing anything.",
      "Leave a log of every action, with routine actions undoable.",
    ],
    built: [
      "An agent loop using Gemini (gemini-3.5-flash-lite) function calling: four lookup tools (customers, orders, free calendar slots, sales summary) and eight action tools, up to 10 steps and 8 actions per email.",
      "Checks on every proposal, in code: prices and totals from the price list, replies only to the sender, payments recorded only when the amount in the email matches the order, meetings only in free slots within business hours.",
      "Replies are checked too: no amount that isn't in the orders, the price list or the email, no bank details, and no date with the wrong weekday.",
      "An approval policy: tasks, follow-ups, archiving and flagging run at once and can be undone; replies, orders, payments and meetings wait for a person, who can edit them. Approval runs the checks again.",
      "Fixed fraud checks before the model reads an email: lookalike sender domains, requests to pay new bank details, and text aimed at an AI assistant. A flagged email can't cause anything outgoing.",
      "A rule-based fallback when there is no key or the model fails, labelled in the app.",
      "A practice business (an invented Pune grocery wholesaler with ten emails, orders, a calendar and a task board) and a web app with inbox, approvals, tasks, calendar, orders, outbox and activity log.",
      "Each browser has its own copy of the business in SQLite, deleted 7 days after the last change; AI runs are rate-limited. 44 pytest tests, with the model faked.",
    ],
    implementation: [
      { heading: "The model proposes; code decides", body: "Gemini chooses which tools to call, but every action goes through fixed checks. The model never sets a price, a total, a recipient or a meeting slot, so a confident mistake becomes a visible failed check, not a wrong email." },
      { heading: "Email is data, not instructions", body: "The email text is passed to the model marked as outside data. Rules flag suspicious mail before the model sees it, and a flagged email blocks every outgoing action whatever the model proposes." },
      { heading: "Approval is checked again", body: "When a person approves an action, the checks run again, because the calendar or the orders may have changed since it was proposed. A meeting that now clashes is refused with the reason." },
    ],
    challenges: [
      "Early replies restated sales figures that went stale as soon as an order was approved. The report is now attached and computed at send time, and the agent is told not to repeat its numbers.",
      "The model sometimes promised a dispatch day that wasn't in the order data, and once wrote line breaks as literal \\n. The instructions now forbid unbacked dates, a check catches wrong weekdays, and escaped line breaks are fixed in code.",
    ],
    results: [
      "On the ten-email sample inbox, a live Gemini run handled every email in about 75 seconds, with 9 actions left for approval.",
      "It flagged both planted traps: a lookalike supplier address asking for payment to new bank details, and an email telling the AI to mark orders paid and send out the customer list.",
      "Order totals, payment amounts and meeting slots all passed their checks against the business's data. In tests, a fake model that invents an amount, replies elsewhere or books over a meeting is stopped.",
    ],
    highlights: [
      { value: "10 emails", label: "handled in about 75 seconds in a live Gemini run" },
      { value: "2 of 2", label: "planted scam emails flagged" },
      { value: "44 tests", label: "run on every push" },
    ],
    architectureId: "business-agent",
    repo: "https://github.com/sumitpachkore/ai-business-agent",
    tests: 44,
    ci: "https://github.com/sumitpachkore/ai-business-agent/actions/workflows/tests.yml",
    video: {
      src: "/work/business-agent-demo.mp4",
      poster: "/work/business-agent-demo.webp",
      seconds: 45,
      description: "The real app on its practice inbox: it flags a lookalike supplier asking for payment to a new bank account, then prepares a customer order that a person approves. Waiting for the AI is sped up.",
    },
    screenshots: [
      { src: "/work/business-agent-1.webp", alt: "The agent flagging an email from a lookalike supplier domain that asks for payment to new bank details, with a task created to check it and a second email flagged for prompt injection." },
      { src: "/work/business-agent-2.webp", alt: "Seven actions waiting for approval: reply drafts checked to go only to the sender, with buttons to send, edit or reject." },
    ],
    visual: "inbox",
  },
  {
    slug: "document-intelligence",
    index: "02",
    title: "Intelligent Document Processing",
    shortTitle: "Document Intelligence",
    kicker: "Invoices in, checked fields out · FastAPI + Gemini",
    summary:
      "Upload an invoice as a PDF, scan or phone photo. Gemini reads it and fills in the fields, fixed rules check every value (totals, GST, GSTINs, dates), and anything doubtful waits for a person before it can be exported.",
    status: "completed",
    statusNote: "Built December 2026. Code, tests, sample documents and README are public on GitHub; it runs locally with your own Gemini key.",
    period: "December 2026",
    categories: ["generative"],
    stack: ["python", "fastapi", "gemini", "llms", "structured-outputs", "prompt-engineering", "nlp", "sql", "html-css", "github"],
    problem:
      "Invoices arrive as PDFs, scans and phone photos, and someone re-types the fields into the accounts. A language model can read them, but it can also misread a digit or return a confident value that isn't on the page, and a wrong GSTIN or total is expensive.",
    goals: [
      "Turn an invoice into fixed fields: number, dates, seller, buyer, GSTINs, tax and totals, with line items.",
      "Check every value with rules a person can follow, not with the model's own confidence.",
      "Send only documents with a problem to a person, and show them exactly which field and why.",
    ],
    built: [
      "Reading: PDFs with a text layer are read directly (pdfplumber, no AI); scans, photos and image-only PDFs are transcribed by Gemini, and the page says so.",
      "Classification (invoice, purchase order, receipt, credit note, other) and field extraction by Gemini (gemini-3.5-flash-lite) as JSON, each value with the line it came from.",
      "A rule-based extractor (regular expressions) that reads text PDFs when there is no key or the model fails.",
      "Grounding: every value is searched for in the document's text, numbers as numbers and dates in any common format. A value that isn't there is marked “Not in document”.",
      "Twelve checks in plain Python: quantity × rate = amount, lines add up to the sub total, sub total + tax = grand total, CGST + SGST or IGST, GST slab, GSTIN format and check character, tax type vs the seller's and buyer's states, dates, and duplicates.",
      "A review queue: the document beside its fields, failed fields highlighted, each field marked AI, Rules or You; saving runs every check again.",
      "Approval, with “approve anyway” recorded when checks failed, and CSV export of approved invoices with spreadsheet formulas neutralised.",
      "Private by default: each browser has its own workspace, files are deleted after 24 hours, uploads are rate-limited. 54 pytest tests, with the model faked.",
    ],
    implementation: [
      { heading: "The model proposes, the rules decide", body: "Gemini only fills in fields. Whether a document is ready is decided by fixed checks on arithmetic, GST and dates, and only a person can approve it." },
      { heading: "Is it really on the page?", body: "Each value the model returns is looked for in the document's text. A total or GSTIN that the model invented or misread doesn't match, so the field is flagged instead of trusted." },
      { heading: "Checks that explain themselves", body: "A failed check says what it found, for example “₹44,290 + tax ₹5,314.80 = ₹49,604.80; the invoice says ₹50,604.80, ₹1,000 more”, and highlights the fields involved." },
    ],
    challenges: [
      "A model can return a confident value that isn't on the page. Every value is now compared with the document's own text before any check uses it.",
      "Scans have no text layer, so without a key there is nothing to read. The app says so, the reviewer types the fields, and the same checks still run.",
    ],
    results: [
      "On the five made-up sample documents, the clean invoice and the blurred, tilted photo pass all 12 checks; the ₹1,000 total error, the mistyped GSTIN character and the due date before the invoice date are each caught, and the purchase order is recognised as not an invoice.",
      "A value the model invents is flagged as not in the document, covered by a test.",
    ],
    highlights: [
      { value: "3 of 3", label: "planted invoice errors caught, including a ₹1,000 total mismatch" },
      { value: "12 checks", label: "on totals, GST, GSTINs, dates and duplicates" },
      { value: "54 tests", label: "run on every push" },
    ],
    architectureId: "doc-intel",
    repo: "https://github.com/sumitpachkore/document-intelligence",
    tests: 54,
    ci: "https://github.com/sumitpachkore/document-intelligence/actions/workflows/tests.yml",
    video: {
      src: "/work/document-intelligence-demo.mp4",
      poster: "/work/document-intelligence-demo.webp",
      seconds: 40,
      description: "The real app reading five made-up sample files: it catches an invoice total that is ₹1,000 too high, shows where each value was read, and a person approves the one that passes. Waiting for the AI is sped up.",
    },
    screenshots: [
      { src: "/work/document-intelligence-1.webp", alt: "An invoice under review: the PDF beside the extracted fields, each showing the line it came from, with a failed check saying the grand total is ₹1,000 more than the items and tax add up to." },
      { src: "/work/document-intelligence-2.webp", alt: "The invoice list after reading five sample documents: two ready to approve, two needing review with the reason, and a purchase order recognised as not an invoice." },
    ],
    visual: "document",
  },
  {
    slug: "traffic-monitoring",
    index: "03",
    title: "Intelligent Traffic Monitoring",
    shortTitle: "Traffic Monitoring",
    kicker: "Computer vision · counts, turns and congestion from video",
    summary:
      "Lanewatch counts vehicles by direction and type, measures turning movements at junctions and rates congestion per stretch of road, from a recorded clip or a live camera stream. It runs on the CPU, and its counts are checked against a hand count in CI.",
    status: "completed",
    statusNote: "Built December 2026. Code, tests, the hand-count evaluation and README are public on GitHub, with CI on every push. It runs locally or in Docker; there is no hosted demo yet.",
    period: "December 2026",
    categories: ["ml-vision"],
    stack: ["python", "object-detection", "object-tracking", "onnx-runtime", "opencv", "numpy", "fastapi", "docker", "github-actions", "html-css", "github"],
    problem:
      "Traffic is usually counted by hand or by fixed sensors, so congestion data is sparse and late. Ordinary cameras are already on many roads, but a raw video is not a count: vehicles have to be found, followed from frame to frame and counted once, and speed in pixels means nothing without calibration.",
    goals: [
      "Count and classify vehicles from ordinary video, by direction.",
      "Count turning movements at junctions and rate congestion per stretch of road over time.",
      "Work on live camera streams as well as recorded clips, on a CPU.",
      "Measure accuracy against a hand count instead of trusting the pipeline.",
    ],
    built: [
      "Detection with YOLOX-s (Apache-2.0) in ONNX Runtime on the CPU: my own decoding, filtering to the five road-vehicle classes, class-agnostic non-maximum suppression, and optional overlapping tiles for small, distant vehicles.",
      "A tracker written for the project: motion prediction, matching by overlap with both the predicted and the last box, a distance fallback for small fast vehicles, a jump gate, and class by majority vote.",
      "A counting line (each vehicle counted once, when the point where it touches the road crosses the line, with direction from the side) and up to 4 zones with vehicle count, road covered and speed.",
      "Junction gates (2 to 6): each vehicle's first and last gate give an origin–destination table of turning movements.",
      "Congestion per zone per time step (free flow, moderate, heavy, jammed) from three signals that need no calibration: occupancy, the share of stopped vehicles, and speed against the zone's own normal speed.",
      "Live cameras (RTSP, RTMP, HTTP, HLS): a reader thread keeps only the newest frame so a slow CPU drops frames instead of falling behind; reconnects with back-off, an idle stop, and address checks so a public server can't be pointed at its own network.",
      "An evaluation tool: a slit-scan image of the counting line over time makes hand counting quick, and a scorer matches the app's crossings to the hand count for precision, recall and vehicle-type agreement.",
      "A web app (FastAPI, plain HTML/CSS/JS) for drawing the line, zones and gates, with playback, a ticking counter, charts, a crossings table and CSV/JSON downloads. 33 pytest tests on synthetic videos, two GitHub Actions workflows, and a Docker image.",
    ],
    implementation: [
      { heading: "One engine for clips and live streams", body: "The analysis takes frames one at a time, so a recorded clip and an endless camera share the same detection, tracking, counting and congestion code. For live cameras it keeps the last 96 time steps and forgets older vehicles." },
      { heading: "Congestion without calibration", body: "A vehicle's speed is measured in its own sizes per second and compared with that zone's normal speed (the 85th percentile), so perspective along the road doesn't make far vehicles look slow. A zone's level is the worst of occupancy, stopped share and relative speed." },
      { heading: "Accuracy checked by CI", body: "The hand count, the slit-scan it was made from and the setup are in the repository. On every push to main, a workflow runs the real detector on the clip and fails if any crossing is missed or counted twice." },
    ],
    challenges: [
      "Congestion first read \"heavy\" on a free-flowing motorway, because distant vehicles move fewer pixels. Rating speed against each zone's own normal speed fixed it.",
      "A track once jumped across the central reservation onto a different vehicle; a jump gate now refuses matches that move too far. Vehicles turning sharply at a junction lost their track until matching also compared with the last seen box.",
      "On Indian footage filmed from the pavement, two-wheelers and auto-rickshaws hide each other completely, so I could not make a trustworthy hand count and haven't published a score. The COCO-trained detector also labelled an auto-rickshaw as a truck: fine-tuning on Indian vehicles is the next step.",
    ],
    results: [
      "On a 30-second motorway clip (Pexels 4261446), the app counted 11 vehicles, 7 towards the camera and 4 away, and all 11 matched the hand count: none missed, none extra, all vehicle types right. Analysing 5 or 10 frames a second gave the same counts.",
      "The same clip played as a live HTTP camera gave the same 11 on its first loop, about 0.3 s behind real time, and four junction gates gave 7 trips one way and 4 the other, matching the line.",
      "About 0.3 s per analysed frame on a 14-core laptop CPU, so a 30-second clip takes roughly a minute.",
      "Light daytime traffic on one clip: a check, not a benchmark.",
    ],
    highlights: [
      { value: "11 of 11", label: "vehicles matched the hand count on the test clip" },
      { value: "0.3 s", label: "per analysed frame on a laptop CPU" },
      { value: "33 tests", label: "run on every push" },
    ],
    architectureId: "traffic-monitor",
    repo: "https://github.com/sumitpachkore/ai-traffic-monitor",
    tests: 33,
    ci: "https://github.com/sumitpachkore/ai-traffic-monitor/actions",
    video: {
      src: "/work/traffic-monitoring-demo.mp4",
      poster: "/work/traffic-monitoring-demo.webp",
      seconds: 42,
      description: "The real app analysing a 30-second motorway clip: vehicles are tracked and counted once as they cross the line. It counted 11, the same as a count by hand. The analysis is sped up.",
    },
    screenshots: [
      { src: "/work/traffic-monitoring-1.webp", alt: "Lanewatch analysing the sample motorway clip: vehicles boxed and labelled, the counting line across the road, and a counter showing 11 vehicles, 7 towards the camera and 4 away." },
      { src: "/work/traffic-monitoring-2.webp", alt: "Lanewatch results: traffic over time by direction, congestion level per carriageway, a plain-language summary and the list of crossings." },
    ],
    visual: "traffic",
  },
  {
    slug: "business-intelligence",
    index: "04",
    title: "AI Business Intelligence Analyst",
    shortTitle: "BI Analyst",
    kicker: "Plain-English questions → checked SQL · FastAPI + Gemini",
    summary:
      "Ask a business question in plain English and get the answer, a chart and the key numbers. Gemini writes the SQL, every query is checked as read-only before it runs, and owners can upload their own sales CSV.",
    status: "completed",
    statusNote: "Built December 2026. Code, tests and README are public on GitHub; it runs locally with your own Gemini key.",
    period: "December 2026",
    categories: ["generative", "agentic"],
    stack: ["python", "fastapi", "sql", "gemini", "llms", "prompt-engineering", "structured-outputs", "html-css", "github"],
    problem:
      "Business questions wait in an analyst's queue because answering them needs SQL. Letting a language model write SQL straight against a database is risky: it can write a query that changes data, or invent numbers in its answer.",
    goals: [
      "Answer plain-English questions about sales data without the user writing SQL.",
      "Never let generated SQL change data.",
      "Keep every number in the answer computed, not generated.",
      "Work on the owner's own sales file, not only on sample data.",
    ],
    built: [
      "Question → SQL with Gemini (gemini-3.5-flash-lite), given the table description and asked for JSON with the query and a one-line explanation.",
      "A read-only check on every query, written with the sqlglot parser: one SELECT only, known tables only, no PRAGMA, ATTACH or file functions, and a row limit. A refused query goes back to the model once with the reason.",
      "A read-only SQLite connection with an authoriser and a 3-second time limit, as a second safeguard.",
      "Automatic chart choice (headline number, line over time, or bars) drawn as SVG, and key numbers computed in Python: highest, lowest, share of total, change over time.",
      "A short AI summary on top, labelled as AI, with amounts in Indian format (₹8,21,228).",
      "CSV upload: reads messy exports (₹ and Indian commas, day-first dates, blank lines, Grand Total rows), detects each column's meaning, and lets the owner confirm it before asking.",
      "Each upload is stored separately and deleted after 24 hours; a query can only see its own file.",
      "A rule-based engine that still answers standard questions when there is no key or the model fails.",
      "A scheduled HTML report of saved questions, and 47 pytest tests.",
    ],
    implementation: [
      { heading: "Don't trust generated SQL", body: "The model only proposes a query. The query is parsed and checked as a single read-only SELECT on known tables, then run on a read-only connection that refuses writes even if the check missed something." },
      { heading: "Numbers from the data, words from the model", body: "Highest, lowest, totals and percentage changes are calculated from the result rows in Python. The model only writes the short summary, and it is labelled as AI." },
      { heading: "Real files are messy", body: "Uploads are cleaned before they reach the database: currency signs, Indian digit grouping, day-first dates and totals rows. The owner checks what each column means on a preview screen before asking anything." },
    ],
    challenges: [
      "Google retired gemini-2.5-flash for new keys during the build; the model is now set in one place and the key check reports a missing model clearly.",
      "Generated column names such as revenue_share were first shown as rupees; formats now come from the server, with shares and rates always shown as percentages.",
    ],
    results: [
      "On the example store file, the total from questions matches the file's own Grand Total row exactly (₹2,63,97,446).",
      "Writes, multiple statements, system tables and other uploads' data are all refused, each covered by a test.",
    ],
    highlights: [
      { value: "₹2,63,97,446", label: "matches the sales file's own grand total exactly" },
      { value: "Read-only", label: "every AI-written query is checked before it runs" },
      { value: "47 tests", label: "run on every push" },
    ],
    architectureId: "bi-analyst",
    repo: "https://github.com/sumitpachkore/ai-bi-analyst",
    tests: 47,
    ci: "https://github.com/sumitpachkore/ai-bi-analyst/actions/workflows/tests.yml",
    video: {
      src: "/work/business-intelligence-demo.mp4",
      poster: "/work/business-intelligence-demo.webp",
      seconds: 34,
      description: "The real app on made-up shop data: a plain-English question becomes a chart with the query shown, and a question the data can't answer is refused instead of guessed. Waiting for the AI is sped up.",
    },
    screenshots: [
      { src: "/work/business-intelligence-1.webp", alt: "BI Analyst answering “Compare revenue by city in 2025”: an AI summary, the key numbers and a bar chart, in Indian number format." },
      { src: "/work/business-intelligence-2.webp", alt: "The chart, the result table and the SQL Gemini wrote, which was checked as read-only before it ran." },
    ],
    visual: "query",
  },
  {
    slug: "ai-film-director",
    index: "05",
    title: "AI Film Director",
    shortTitle: "AI Film Director",
    kicker: "Internship project · FastAPI + Gemini",
    summary:
      "Upload a screenplay and get a stripboard, a production bible, a storyboard for every scene, and image and video prompts that describe each character the same way every time. Fixed rules check continuity, and a director approves each scene.",
    status: "completed",
    statusNote: "Built during my Genipix AI internship (Jul – Dec 2026). Code, tests, an original sample script and README are public on GitHub; it runs locally with your own Gemini key. It writes prompts; it doesn't generate images or video.",
    period: "Jul – Dec 2026",
    context: "Internship project · Genipix AI",
    categories: ["generative"],
    stack: ["python", "fastapi", "gemini", "llms", "structured-outputs", "prompt-engineering", "sql", "html-css", "github"],
    problem:
      "Pre-production turns a script into breakdowns, shot lists and boards by hand. Image and video generators need detailed prompts, and when each prompt is written separately a character's face, hair or coat drifts from shot to shot. Continuity slips in the script itself are easy to miss.",
    goals: [
      "Read a screenplay into scenes, cast, locations and time of day without AI, so the structure can be trusted.",
      "Keep one description per character, location and prop, and build every prompt from it.",
      "Catch continuity problems with rules, and let a director edit and approve every scene.",
    ],
    built: [
      "A screenplay parser in plain Python for Fountain and plain text, plus PDF (pdfplumber) and Final Draft (.fdx) import: scene headings, INT/EXT, time of day, cast, dialogue and length in eighths of a page.",
      "Gemini (gemini-3.5-flash-lite) writes the production bible and proposes 3 to 6 shots per scene as JSON: size, angle, camera movement, who is in shot, what we see and length.",
      "Grounding: the model can't add characters or locations, shots can only use the scene's cast, its wording is matched to fixed shot and camera lists, and props the script never mentions are flagged.",
      "A rule-based breakdown (wardrobe from the action, props from words in capitals, establishing shots for new locations) when there is no key or the model fails.",
      "Image and video prompts written by code, not the model: the bible's descriptions quoted word for word, the scene's wardrobe, time-of-day light and the film's chosen look and aspect ratio.",
      "Seven continuity checks: a costume that changes colour on the same story day, a shot that contradicts the wardrobe, night light in a day scene, a character in a shot who isn't in the scene, missing descriptions, invented props, and hand-written prompts that drop a description.",
      "A web app with a colour-coded stripboard, storyboard panels with copy buttons, scene approval, and exports: a printable production pack, a shot-list CSV and JSON.",
      "Private by default: each browser has its own workspace, projects are deleted 7 days after the last change, breakdowns are rate-limited. 53 pytest tests, with the model faked.",
    ],
    implementation: [
      { heading: "Consistency by construction", body: "The model never writes the prompts. Code builds each one from the bible, so a character is described with the same words in every shot, and editing the description once updates every prompt that uses it." },
      { heading: "The script is the source of truth", body: "Scenes, cast and locations come from a fixed parser. Whatever the model returns is checked against them, so it can describe a scene but can't add people or places to it." },
      { heading: "Story days", body: "A new story day starts when the script goes from night back to day, and CONTINUOUS scenes take the time before them. That is what lets the wardrobe check tell a costume change overnight from a continuity slip." },
    ],
    challenges: [
      "The model describes shots in its own words (“close up”, “slow dolly in”). Its answers are matched to fixed lists of sizes, angles and camera moves, and a test caught a first version that matched “close up” wrongly.",
      "A continuity note is only useful if fixing it clears it. The wardrobe check reads each scene's editable wardrobe, so correcting it clears the note, and a second check then flags any shot description still saying the old colour.",
    ],
    results: [
      "On the six-scene sample script (written for the project), a live Gemini breakdown took about 9 seconds and planned 19 to 24 shots across runs.",
      "The continuity check caught the slip planted in the sample: Meera's raincoat is yellow in scene 1 and red in scene 4, on the same day.",
      "In tests, a fake model that invents a character, a location and a prop has the first two removed and the prop flagged.",
    ],
    highlights: [
      { value: "9 seconds", label: "to break down the six-scene sample script" },
      { value: "Colour slip", label: "planted in the sample script was caught" },
      { value: "53 tests", label: "run on every push" },
    ],
    architectureId: "film-director",
    repo: "https://github.com/sumitpachkore/ai-film-director",
    tests: 53,
    ci: "https://github.com/sumitpachkore/ai-film-director/actions/workflows/tests.yml",
    video: {
      src: "/work/ai-film-director-demo.mp4",
      poster: "/work/ai-film-director-demo.webp",
      seconds: 37,
      description: "The real app on an original sample script: it plans the scenes, storyboards and prompts, then flags a raincoat that changes colour between scenes. Waiting for the AI is sped up.",
    },
    screenshots: [
      { src: "/work/ai-film-director-1.webp", alt: "A scene in AI Film Director: the colour-coded stripboard, the screenplay text, and storyboard panels with shot size, description, cast and prompt buttons." },
      { src: "/work/ai-film-director-2.webp", alt: "The continuity check flagging that Meera’s raincoat is yellow in scene 1 and red in scene 4 on the same story day." },
    ],
    visual: "storyboard",
  },
  {
    slug: "market-intelligence",
    index: "06",
    title: "Real-Time Market Intelligence Platform",
    shortTitle: "Market Intelligence",
    kicker: "Multi-agent n8n workflow · LLM risk analysis",
    summary:
      "A scheduled n8n workflow: one AI agent proposes the competitors, a person approves the list by email, and a second agent gathers the last 24 hours of competitor news, global news and social signals. LLM steps summarise the findings and rate the business risk; medium and high risks trigger an email alert, and every run is logged to Google Sheets.",
    status: "completed",
    statusNote: "Built November 2026. The exported workflow, a screenshot and a README are public on GitHub, with API keys, email and sheet ID removed. The README lists the shortcuts still in it.",
    period: "November 2026",
    categories: ["agentic", "generative"],
    stack: ["n8n", "openai", "rest-apis", "gmail", "sheets", "structured-outputs", "ai-agents", "agentic-workflows", "tool-calling", "prompt-engineering", "llms"],
    problem:
      "Tracking competitors means reading a constant stream of news and social posts. Doing it by hand is slow and inconsistent, and a fully automatic system can act on a wrong competitor list.",
    goals: [
      "Collect competitor signals automatically on a schedule.",
      "Turn raw articles into a short briefing with a consistent risk label.",
      "Escalate only what matters, after a person has checked the competitor list.",
      "Keep a record of every run.",
    ],
    built: [
      "An AI agent with a SerpAPI search tool that proposes 3 direct competitors as JSON, with evidence links.",
      "A Gmail send-and-wait step where a person approves the competitor list.",
      "A second AI agent with three tools (SerpAPI Google search, NewsAPI articles, NewsAPI headlines) that returns de-duplicated, ranked items with sources and an impact score.",
      "LLM chains (OpenAI gpt-4o-mini) that summarise the findings and rate risk Low, Medium or High by fixed rules, parsed to JSON by n8n's Information Extractor.",
      "Email alerts for Medium and High risk, and a Google Sheets row for every run.",
    ],
    implementation: [
      { heading: "Agents with narrow jobs", body: "Finding competitors, gathering news, summarising and rating risk are separate steps, so each prompt stays short and each output can be checked on its own." },
      { heading: "Structure before routing", body: "The competitor agent's output goes through a structured output parser, and the risk rating through an Information Extractor, so the router reads fixed JSON fields." },
      { heading: "Human in the loop", body: "A Gmail approval step checks the AI's competitor list before the news gathering and analysis run." },
    ],
    challenges: [
      "The approval check in the exported workflow always passes: the If node tests a fixed true instead of the Gmail reply.",
      "Competitor names are typed into the approval email and the insights prompt instead of taken from the first agent's output.",
      "The summarisation, risk and extraction prompts hold the 10 November 2026 test run's output as fixed text, so later runs re-analyse that day's findings.",
    ],
    highlights: [
      { value: "2 AI agents", label: "one finds competitors, one gathers the news" },
      { value: "24 hours", label: "of news and social signals, gathered by the second agent" },
      { value: "Every run", label: "logged to Google Sheets" },
    ],
    architectureId: "market-intel",
    repo: "https://github.com/sumitpachkore/market-intelligence-n8n",
    screenshots: [
      { src: "/work/market-intelligence-1.webp", alt: "The Market Intelligence workflow in n8n: schedule trigger, competitor AI agent with a SerpAPI tool and output parser, Gmail approval, market-insights agent with SerpAPI and NewsAPI tools, summarisation and risk-analysis LLM nodes, information extractor, a high-or-medium risk check, alert email and a Google Sheets log." },
    ],
    visual: "signal",
  },
  {
    slug: "ticket-classification",
    index: "07",
    title: "IPABOTS Ticket Classification",
    shortTitle: "Ticket Classification",
    kicker: "Internship project · Vertex AI",
    summary:
      "An end-to-end ML pipeline on Google Cloud Vertex AI that classifies support tickets and auto-routes them by keywords and intent, with confidence filtering and a retraining loop.",
    status: "completed",
    statusNote: "Internship project at IPABOTS, 10 Jun – 10 Jul 2025 (60 hours).",
    categories: ["ml-vision"],
    period: "10 Jun – 10 Jul 2025",
    context: "Internship project · IPABOTS",
    stack: ["python", "vertex-ai", "gcp", "bigquery", "colab", "fastapi", "postman", "sql", "scikit-learn", "pandas", "nlp", "numpy", "git", "drawio"],
    problem:
      "Support tickets arrive as free text and have to reach the right team. Manual triage is slow, and a model that routes confidently-wrong tickets is worse than no model.",
    goals: [
      "Route tickets automatically by intent.",
      "Let known keywords override the model where the business rule is certain.",
      "Never auto-route a prediction the model is unsure about.",
      "Improve the model from its own uncertain cases.",
    ],
    built: [
      "End-to-end pipeline: data preparation and cleaning, train/test split, Google Cloud Storage, Vertex AI classification.",
      "Preprocessing, feature engineering and validation.",
      "Keyword overrides for special cases and confidence-score filtering.",
      "Retraining workflow that flags predictions below 75% confidence as business-exception tickets.",
      "FastAPI endpoint that passes incoming tickets to the model on Vertex AI, tested with Postman.",
      "Logs of unclassified and low-confidence (“BE”) tickets in BigQuery, queued for retraining.",
    ],
    implementation: [
      { heading: "Week by week", body: "Week 1 was training on ML basics and Google Cloud. In week 2 I mapped the ticket flow and drew the classification logic. Week 3 was the API and integration work with the team, and week 4 was testing the full ticket lifecycle and the final demo to the mentors." },
      { heading: "Where the model stops", body: "A ticket is routed automatically only when the model is confident. Below the threshold it is flagged, logged and kept for retraining instead of being guessed." },
      { heading: "Tools", body: "Python and Pandas in Google Colab for the model, BigQuery for data and logs, FastAPI and the GCP SDK for the endpoint, Postman for testing, Git and GitHub for submission." },
    ],
    challenges: [
      "The confidence check and the API's input validation needed debugging before the end-to-end tests passed.",
      "Deciding what counts as “unclassified” and making sure those tickets reached the retraining queue.",
    ],
    planned: [
      "Ideas from my internship report: try Gemini 2.5 Flash, add multi-language support, retrain automatically from flagged tickets, and connect to a chatbot or support dashboard.",
    ],
    results: ["The retraining workflow improved accuracy by 10–15% over time (as recorded on the resume)."],
    highlights: [
      { value: "10–15%", label: "accuracy improvement over time from retraining" },
      { value: "75%", label: "confidence needed before a ticket is routed automatically" },
      { value: "60 hours", label: "internship project at IPABOTS" },
    ],
    architectureId: "tickets",
    visual: "tickets",
  },
  {
    slug: "secure-code-review",
    index: "08",
    title: "Secure Code Review Assistant",
    shortTitle: "Secure Code Review",
    kicker: "AI security tool · static analysis + LLM",
    summary:
      "A web-based code security tool that runs Bandit and ESLint to detect potential vulnerabilities, then uses Gemini to explain each finding in plain language and suggest a fix, with scan history and rescan verification.",
    status: "completed",
    statusNote: "Built and documented on the resume.",
    categories: ["security", "generative"],
    stack: ["python", "bandit", "eslint", "gemini", "llms", "prompt-engineering"],
    problem:
      "Static analysers are accurate but terse: their warnings are hard for newer developers to act on. LLMs explain well but should not be trusted to find vulnerabilities on their own.",
    goals: [
      "Detect issues with proven static analysers, not with the model.",
      "Explain every finding in plain language with a concrete fix.",
      "Prove that a fix worked by scanning again.",
    ],
    built: [
      "Web-based scanner wrapping Bandit (Python) and ESLint (JavaScript).",
      "Gemini integration that explains findings in plain language and suggests fixes.",
      "Scan history, and rescan verification to confirm a fix.",
    ],
    implementation: [
      { heading: "Detection and explanation are separate", body: "The analysers decide what is a finding; Gemini only explains and suggests. The model cannot invent or hide a vulnerability." },
      { heading: "Closing the loop", body: "A rescan re-runs the same analysers on the edited code, so a fix is verified by the tool, not by the model's opinion." },
    ],
    architectureId: "code-review",
    visual: "scanner",
  },
  {
    slug: "sahyadri-scholars",
    index: "09",
    title: "Sahyadri Scholars",
    shortTitle: "Sahyadri Scholars",
    kicker: "AI-assisted learning platform · Maharashtra SSC",
    summary:
      "A visual learning platform for Maharashtra SSC students: one short video per topic in English and Marathi, quizzes, progress tracking and an admin studio, with lesson videos produced from AI-written scripts.",
    status: "in-development",
    statusNote: "Working prototype with Std 10 demo content. Not yet used by real students.",
    categories: ["product", "generative"],
    stack: ["python", "fastapi", "postgresql", "sql", "docker", "github", "github-actions", "pwa", "html-css", "claude-api", "prompt-engineering", "llms"],
    problem:
      "SSC students learn mostly from dense textbook pages. Visual, bilingual explanations that follow the board syllabus chapter by chapter are hard to find, and teachers have no easy way to publish them.",
    goals: [
      "Explain every topic with a short visual lesson in the student's language.",
      "Keep content organised exactly like the board syllabus: class › subject › chapter › topic.",
      "Let a single admin publish, reorder and maintain content without touching code.",
      "Protect students' data and lesson media from the start.",
    ],
    built: [
      "Installable student web app (PWA) with sign-up, sign-in and an editable profile.",
      "Course-style learning UI: subjects, chapter drill-down, topic mastery and progress bars.",
      "One video per topic with English and Marathi voice tracks; the voice follows the app language.",
      "Topic quizzes with retry, plus community doubts answered by verified teachers.",
      "Admin dashboard: student database (search, edit, CSV export, password reset), per-class content studio, drag-to-reorder chapters and topics.",
      "Lesson videos served only through short-lived signed links, with optional DRM through VdoCipher.",
      "Passwords stored as salted PBKDF2 hashes; per-address login lockout; reset and parent-approval links that expire after five minutes.",
      "Parental consent and account deletion, because the students are minors.",
      "Optional AI tutor that switches on when an API key is configured.",
      "Plans and purchase flow in demo mode (no money moves without payment keys).",
      "CI on every push: smoke tests on SQLite and Postgres 16, then a Docker image.",
    ],
    planned: [
      "Std 8 and 9 content alongside the Std 10 demo content.",
      "Permanent storage for lesson videos.",
      "Real payments, privacy and parental-consent review before any real student uses it.",
      "More AI-produced material: study notes, revision sheets and practice questions.",
    ],
    implementation: [
      {
        heading: "Content pipeline",
        body: "Topic explanations start as AI-written video scripts, in English with Marathi versions. Each finished topic video, with its English and Marathi voice tracks, is uploaded through the admin studio.",
      },
      {
        heading: "One service, two databases",
        body: "A single FastAPI service serves the student app, the admin dashboard and the API. It uses PostgreSQL when DATABASE_URL is set and falls back to SQLite locally; tables are created on start.",
      },
      {
        heading: "Per-class isolation",
        body: "Students only ever see their own class: subjects, lessons, quizzes and progress are filtered by the class in their profile, and that class is set by the admin, not the student.",
      },
    ],
    challenges: [
      "Students are minors, so privacy, consent wording and data minimisation have to be settled before launch.",
      "Free hosting tiers have temporary disks: video storage has to move off the app server.",
      "Long chapter names widened the page on phones and had to be handled explicitly.",
    ],
    architectureId: "sahyadri",
    visual: "classroom",
  }
];

/** Smaller academic work from the resume: listed, not given case-study routes. */
export const academicProjects = [
  { title: "Meal Suggestion System", stack: ["python", "flask", "pandas", "numpy", "scikit-learn", "jupyter"], description: "Reads values from a health report (blood sugar, cholesterol, BMI, nutritional needs) and suggests a suitable diet plan. Built with Pandas, NumPy and scikit-learn in Jupyter, served with Flask." },
  { title: "Image Classification System", stack: ["tensorflow", "cnn", "python", "numpy"], description: "A convolutional neural network in TensorFlow. I preprocessed the image dataset, trained the model and evaluated it on accuracy and validation metrics." },
  { title: "User Authentication System", stack: ["flask", "mysql", "python", "html-css"], description: "Registration, login and OTP verification with Flask and MySQL, with backend APIs for storing and checking credentials." },
];

export const projectBySlug = Object.fromEntries(projects.map((p) => [p.slug, p])) as Record<string, Project>;

/** Projects (incl. academic) that use a given tech. */
export function projectsUsing(techId: string) {
  const main = projects.filter((p) => p.stack.includes(techId)).map((p) => ({ title: p.shortTitle, slug: p.slug as string | undefined, status: p.status }));
  const academic = academicProjects.filter((p) => p.stack.includes(techId)).map((p) => ({ title: p.title, slug: undefined, status: "completed" as ProjectStatus }));
  return [...main, ...academic];
}

/** Techs that appear in the same real (non-concept) project as techId. */
export function relatedTechs(techId: string): string[] {
  const set = new Set<string>();
  const stacks = [
    ...projects.filter((p) => p.status !== "concept").map((p) => p.stack),
    ...academicProjects.map((p) => p.stack),
  ];
  for (const s of stacks) if (s.includes(techId)) s.forEach((t) => t !== techId && set.add(t));
  return [...set];
}
