import type { TimelineItem } from "@/types";

/* Sources, all Sumit's own documents:
   - SumitPachkore_RESUME.pdf (Nov 2026) and earlier CV versions
   - IPABOTS internship report, daily logbook and completion certificate (Jun – Jul 2025)
   - IBM / Coursera Generative AI Fundamentals certificate (30 Sep 2026)
   - TalentSprint "AI Infinity" Tech Track lecture notes (2025)
   - CampusX notebooks (database theory Feb 2023, Python May 2024)
   - ssc-platform repository history (Dec 2026)
   Nothing here is invented: if a detail isn't in one of these, it isn't on the site. */

export const timeline: TimelineItem[] = [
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
    tech: ["python", "sql", "vertex-ai", "gcp", "bigquery", "colab", "fastapi", "postman", "pandas", "scikit-learn", "git", "github", "drawio"],
    projects: ["ticket-classification"],
    links: [{ label: "Internship certificate (PDF)", href: "/certificates/ipabots-internship-certificate.pdf" }],
  },
  {
    id: "btech",
    period: "2023 – 2027 (expected)",
    kind: "education",
    current: true,
    title: "B.Tech, Computer Science & Engineering (AI & Analytics)",
    org: "MIT Art, Design and Technology University, Pune",
    summary: "CGPA 7.80. Coursework includes Machine Learning, Computational Thinking and Cybersecurity Fundamentals.",
    responsibilities: [
      "Meal Suggestion System: recommends diet plans from health-report values such as blood sugar, cholesterol and BMI (Python, Pandas, NumPy, scikit-learn, Flask).",
      "Image Classification System: a TensorFlow CNN, with image preprocessing and evaluation on accuracy and validation metrics.",
      "User Authentication System: registration, login and OTP verification with Flask and MySQL.",
      "Second-year summer internship at IPABOTS (above).",
    ],
    tech: ["python", "c", "sql", "tensorflow", "cnn", "flask", "mysql", "jupyter", "html-css"],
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
    id: "certs",
    period: "During B.Tech",
    kind: "certification",
    title: "Other certifications",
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
];
