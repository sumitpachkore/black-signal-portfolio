import type { JourneyPhase, TimelineItem } from "@/types";

/* Sources, all Sumit's own documents:
   - SumitPachkore_RESUME.pdf (Nov 2026) and earlier CV versions
   - IPABOTS internship report, daily logbook and completion certificate (Jun – Jul 2025)
   - IBM / Coursera Generative AI Fundamentals certificate (30 Sep 2026)
   - TalentSprint "AI Infinity" Tech Track lecture notes (2025)
   - CampusX notebooks (database theory Feb 2023, Python May 2024)
   - ssc-platform repository history (Dec 2026)
   Nothing here is invented: if a detail isn't in one of these, it isn't on the site. */

/* Oldest first: the section reads as a journey, stage by stage. */
export const timeline: TimelineItem[] = [
  {
    id: "btech-start",
    period: "2023",
    kind: "education",
    title: "Started B.Tech, Computer Science & Engineering (AI & Analytics)",
    org: "MIT Art, Design and Technology University, Pune",
    summary: "Joined MIT ADT University, specialising in AI & Analytics. Coursework includes Machine Learning, Computational Thinking and Cybersecurity Fundamentals.",
    tech: ["python", "c", "sql"],
  },
  {
    id: "self-study",
    period: "2023 – 2024",
    kind: "learning",
    title: "Self-study: databases, Python and data science",
    org: "CampusX notebooks",
    summary: "Worked through CampusX material alongside college: database theory from February 2023, and Python fundamentals for data science from May 2024.",
    tech: ["python", "sql", "jupyter"],
  },
  {
    id: "college-projects",
    period: "During B.Tech",
    kind: "project",
    title: "First projects: ML models and web apps",
    org: "College coursework",
    summary: "Three projects where I first put Python, machine learning and a web backend together.",
    responsibilities: [
      "Meal Suggestion System: recommends diet plans from health-report values such as blood sugar, cholesterol and BMI (Python, Pandas, NumPy, scikit-learn, Flask).",
      "Image Classification System: a TensorFlow CNN, with image preprocessing and evaluation on accuracy and validation metrics.",
      "User Authentication System: registration, login and OTP verification with Flask and MySQL.",
    ],
    tech: ["python", "pandas", "numpy", "scikit-learn", "tensorflow", "cnn", "flask", "mysql", "jupyter", "html-css"],
  },
  {
    id: "data-tools",
    period: "During B.Tech",
    kind: "learning",
    title: "Data analysis and dashboards",
    org: "Excel · Power BI · Tableau",
    summary: "Learned to clean and summarise data in spreadsheets and to build interactive dashboards, alongside the analytics side of my degree.",
    tech: ["excel", "power-bi", "tableau"],
  },
  {
    id: "certs",
    period: "During B.Tech",
    kind: "certification",
    title: "Certifications: AWS and Coursera",
    org: "Coursera · AWS",
    summary: "Computational Thinking and Cybersecurity Fundamentals (Coursera); AWS Foundations (AWS).",
    tech: ["aws"],
  },
  {
    id: "hackathons",
    period: "During B.Tech",
    kind: "achievement",
    title: "Hackathons",
    org: "AI and technology hackathons",
    summary: "Took part in AI and technology hackathons.",
  },
  {
    id: "ipabots",
    period: "10 Jun – 10 Jul 2025",
    kind: "experience",
    title: "Machine Learning Intern",
    org: "IPABOTS Solutions, Pune",
    summary:
      "A 60-hour, project-based summer internship (two credits in my second year). I worked on a support-ticket classifier on Google Cloud Vertex AI with a small intern team, under an industry mentor.",
    responsibilities: [
      "Week 1: training on ML fundamentals and Google Cloud (BigQuery, Cloud Storage, Vertex AI), plus Git and GitHub.",
      "Week 2: studied the ticket flow and drew the classification logic in Draw.io. Tickets the model couldn't classify confidently were flagged as “BE tickets” for retraining.",
      "Week 3: built and tested a FastAPI endpoint that passes tickets to the model on Vertex AI (Python, GCP SDK, Postman), and worked through edge cases with the team.",
      "Week 4: tested the full ticket lifecycle, demonstrated it to the mentors, and submitted the code and documentation.",
    ],
    contributions: [
      "Initial Python classification script, then data preprocessing with Pandas in Colab.",
      "The confidence-threshold check and the retraining queue for low-confidence tickets, with logs in BigQuery.",
      "Debugged the confidence check and API input validation.",
      "Retraining on flagged tickets improved accuracy by 10–15% over time (as recorded on my resume).",
    ],
    lessons: [
      "From my mentor's feedback: connect classroom theory to real problems, and don't let AI tools replace your own reasoning.",
      "The certificate notes I was “consistent and hardworking” during the internship.",
    ],
    tech: ["python", "sql", "nlp", "vertex-ai", "gcp", "bigquery", "colab", "fastapi", "postman", "pandas", "scikit-learn", "git", "github", "vscode", "drawio"],
    projects: ["ticket-classification"],
    links: [{ label: "Internship certificate (PDF)", href: "/certificates/ipabots-internship-certificate.pdf" }],
  },
  {
    id: "ai-infinity",
    period: "2025",
    kind: "learning",
    title: "AI Infinity, Tech Track",
    org: "TalentSprint",
    summary: "A lecture series on AI literacy, generative AI and agentic AI, plus job-readiness topics.",
    responsibilities: [
      "AI literacy: how a trained model differs from rule-based software.",
      "Generative AI: ten lectures, starting with prompting and model selection.",
      "Agentic AI: eight lectures on what an agent is, tools and multi-step tasks.",
      "Job-readiness topics: how the internet and APIs work, JSON and HTTP error codes, SQL, cloud, operating systems, networking, SDLC, and API testing with Postman.",
    ],
    tech: ["prompt-engineering", "ai-agents", "sql", "postman"],
  },
  {
    id: "genipix",
    period: "Jul 2026 – Dec 2026",
    kind: "experience",
    current: true,
    title: "Intern, prompt engineering & AI automation",
    org: "Genipix AI",
    summary: "Prompt engineering, AI workflow automation and digital marketing.",
    responsibilities: [
      "Writing prompts for LLMs with a defined role, explicit rules and a fixed JSON output format.",
      "Connecting LLM agents to external APIs and tools to automate workflows.",
      "Learning how AI is used in digital marketing and market research.",
    ],
    tech: ["prompt-engineering", "llms", "structured-outputs", "ai-agents", "rest-apis"],
  },
  {
    id: "ibm-genai",
    period: "Sep 2026",
    kind: "certification",
    title: "Generative AI Fundamentals Specialization",
    org: "IBM · Coursera",
    summary:
      "Five-course specialization, completed 30 Sep 2026. Covered prompt engineering, foundation models such as GPT, DALL-E and IBM Granite, and platforms like IBM watsonx and Hugging Face.",
    responsibilities: [
      "Generative AI: introduction and applications.",
      "Prompt engineering basics.",
      "Foundation models and platforms.",
      "Impact, considerations and ethical issues.",
      "Business transformation and career growth.",
    ],
    tech: ["prompt-engineering", "llms"],
  },
  {
    id: "market-intelligence",
    period: "2026",
    kind: "project",
    title: "Built: Real-Time Market Intelligence Platform",
    org: "Project · n8n",
    summary:
      "A scheduled multi-agent n8n workflow that gathers the last 24 hours of competitor news, summarises it with LLM chains, classifies risk and asks a person to approve by email before any alert goes out.",
    tech: ["n8n", "openai", "gemini", "structured-outputs", "ai-agents", "agentic-workflows", "tool-calling", "rest-apis", "gmail", "sheets"],
    projects: ["market-intelligence"],
  },
  {
    id: "secure-code-review",
    period: "2026",
    kind: "project",
    title: "Built: Secure Code Review Assistant",
    org: "Project · Python",
    summary:
      "Runs Bandit and ESLint to find likely vulnerabilities, then uses Gemini to explain each one in plain language and suggest a fix, with scan history and a rescan to check the fix.",
    tech: ["python", "bandit", "eslint", "gemini", "prompt-engineering"],
    projects: ["secure-code-review"],
  },
  {
    id: "sahyadri",
    period: "2026 – now",
    kind: "project",
    current: true,
    title: "Building Sahyadri Scholars",
    org: "Personal project · FastAPI",
    summary:
      "A learning platform for Maharashtra SSC students: bilingual video lessons, quizzes, progress tracking and an admin studio. 37 commits so far, most recent in December 2026.",
    responsibilities: [
      "One FastAPI service for the student app, admin dashboard and API; PostgreSQL in production, SQLite locally.",
      "Accounts with salted PBKDF2 password hashes, per-address login lockout and short-lived reset links.",
      "Parental consent and account deletion, since the users are minors.",
      "Lesson videos served through short-lived signed links, with optional DRM through VdoCipher.",
      "CI on every push: smoke tests on SQLite and Postgres 16, then a Docker image.",
    ],
    tech: ["python", "fastapi", "postgresql", "sql", "docker", "github-actions", "pwa", "claude-api"],
    projects: ["sahyadri-scholars"],
  },
  {
    id: "bi-analyst",
    period: "Dec 2026",
    kind: "project",
    title: "Built: AI Business Intelligence Analyst",
    org: "Project · FastAPI + Gemini",
    summary:
      "Plain-English questions about sales data, answered with a chart and key numbers. Gemini writes the SQL, a parser checks every query is read-only before it runs, and owners can upload their own sales CSV.",
    responsibilities: [
      "Read-only SQL check with the sqlglot parser, plus a read-only database connection as a second safeguard.",
      "Key numbers computed in Python from the result rows; the AI only writes a labelled summary.",
      "CSV import that handles ₹ amounts, Indian commas, day-first dates and totals rows, with a column check by the owner.",
      "Rule-based fallback, scheduled HTML reports and 47 tests.",
    ],
    tech: ["python", "fastapi", "sql", "gemini", "llms", "prompt-engineering", "structured-outputs", "html-css", "github"],
    projects: ["business-intelligence"],
    links: [{ label: "Code on GitHub", href: "https://github.com/sumitpachkore/ai-bi-analyst" }],
  },
  {
    id: "document-intelligence",
    period: "Dec 2026",
    kind: "project",
    title: "Built: Intelligent Document Processing",
    org: "Project · FastAPI + Gemini",
    summary:
      "Invoices in as PDFs, scans or photos; checked fields out. Gemini reads the document and fills in the fields, fixed rules check every value, and anything doubtful waits for a person.",
    responsibilities: [
      "Text from PDFs directly, and from scans and photos through Gemini; field extraction as JSON with a rule-based fallback.",
      "Every value checked against the document's own text, so a misread or invented value is flagged.",
      "Twelve rule checks for arithmetic, GST, GSTIN check characters and dates, each explained in plain words.",
      "A review queue with approval and CSV export, and 54 tests.",
    ],
    tech: ["python", "fastapi", "gemini", "llms", "structured-outputs", "prompt-engineering", "nlp", "html-css", "github"],
    projects: ["document-intelligence"],
    links: [{ label: "Code on GitHub", href: "https://github.com/sumitpachkore/document-intelligence" }],
  },
  {
    id: "film-director",
    period: "Dec 2026",
    kind: "project",
    title: "Built: AI Film Director",
    org: "Project · FastAPI + Gemini",
    summary:
      "A screenplay in; a stripboard, production bible, storyboard and shot prompts out. Gemini proposes descriptions and shots, fixed code builds consistent prompts and checks continuity, and a director approves each scene.",
    responsibilities: [
      "A screenplay parser for Fountain and plain text, with PDF and Final Draft import.",
      "AI breakdown checked against the script, so the model can't add characters, locations or props.",
      "Image and video prompts built by code from one description per character, so every shot matches.",
      "Seven continuity checks, scene approval, production-pack exports and 53 tests.",
    ],
    tech: ["python", "fastapi", "gemini", "llms", "structured-outputs", "prompt-engineering", "html-css", "github"],
    projects: ["ai-film-director"],
    links: [{ label: "Code on GitHub", href: "https://github.com/sumitpachkore/ai-film-director" }],
  },
  {
    id: "business-agent",
    period: "Dec 2026",
    kind: "project",
    title: "Built: Autonomous Business Agent",
    org: "Project · FastAPI + Gemini tool calling",
    summary:
      "An AI agent that works through a small business's inbox: Gemini looks things up and proposes orders, payments, meetings, tasks and replies; fixed code checks every proposal, and a person approves anything outgoing.",
    responsibilities: [
      "A Gemini function-calling loop with lookup and action tools, and a rule-based fallback.",
      "Code-enforced checks: prices, recipients, payment amounts, free slots, invented figures and dates.",
      "Fraud checks for lookalike senders, bank-detail changes and instructions aimed at the AI.",
      "Approval with edits, undo for routine actions, an activity log and 44 tests.",
    ],
    tech: ["python", "fastapi", "gemini", "llms", "ai-agents", "tool-calling", "agentic-workflows", "html-css", "github"],
    projects: ["business-agent"],
    links: [{ label: "Code on GitHub", href: "https://github.com/sumitpachkore/ai-business-agent" }],
  },
  {
    id: "traffic-monitoring",
    period: "Dec 2026",
    kind: "project",
    title: "Built: Intelligent Traffic Monitoring (Lanewatch)",
    org: "Project · computer vision on the CPU",
    summary:
      "Vehicle counts by direction and type, junction turning movements and congestion per stretch of road, from recorded clips or live camera streams, with accuracy checked against a hand count in CI.",
    responsibilities: [
      "YOLOX-s detection in ONNX Runtime with my own decoding, tiling and suppression.",
      "A tracker written from scratch, a counting line, junction gates and calibration-free congestion levels.",
      "Live RTSP/HTTP cameras that never fall behind, with reconnects and address checks.",
      "A slit-scan hand-count tool and scorer: 11 of 11 on the sample clip, re-checked by GitHub Actions; 33 tests.",
    ],
    tech: ["python", "object-detection", "object-tracking", "onnx-runtime", "opencv", "fastapi", "docker", "github-actions", "github"],
    projects: ["traffic-monitoring"],
    links: [{ label: "Code on GitHub", href: "https://github.com/sumitpachkore/ai-traffic-monitor" }],
  },
  {
    id: "final-year",
    period: "2026 – 2027",
    kind: "education",
    current: true,
    title: "Final year, B.Tech CSE (AI & Analytics)",
    org: "MIT Art, Design and Technology University, Pune",
    summary: "Finishing my degree, graduating in 2027. CGPA 7.80 so far.",
  },
];

/* One continuous timeline, marked at three points: where it started, how it moved forward, and where it is now. */
export const phases: JourneyPhase[] = [
  { id: "start", code: "01", label: "Where I started", years: "2023 – 2024", note: "Learning to code, first ML models and web apps.", first: "btech-start" },
  { id: "forward", code: "02", label: "How I moved forward", years: "2025", note: "First industry work: an ML internship on Google Cloud.", first: "ipabots" },
  { id: "now", code: "03", label: "Where I am now", years: "2026 – now", note: "Language models, agents and my own products.", first: "genipix" },
];

/* Where the journey goes next. */
export const nextStep = { years: "2027", title: "Graduate, B.Tech CSE (AI & Analytics)" };
