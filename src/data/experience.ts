import type { TimelineItem } from "@/types";

/* Source: SumitPachkore_RESUME.pdf (Nov 2026) and the IBM / Coursera certificate (30 Sep 2026).
   "lessons" are short reflections drawn from the documented work — review and edit them in your own words. */

export const timeline: TimelineItem[] = [
  {
    id: "genipix",
    period: "Jul 2026 – Dec 2026",
    kind: "experience",
    title: "Intern",
    org: "Genipix AI",
    summary: "Prompt engineering, AI workflow automation and digital marketing.",
    responsibilities: [
      "Prompt engineering for LLMs: role-based prompts, explicit rules and fixed JSON output formats.",
      "AI workflow automation, connecting LLM agents with external APIs and tools.",
      "Digital marketing fundamentals and how AI supports marketing and market research.",
    ],
    lessons: [
      "A fixed JSON output format turns a model's answer into something the next step can rely on.",
    ],
    tech: ["prompt-engineering", "llms", "structured-outputs", "ai-agents", "rest-apis"],
  },
  {
    id: "ibm-genai",
    period: "Sep 2026",
    kind: "certification",
    title: "Generative AI Fundamentals Specialization",
    org: "IBM · Coursera",
    summary: "Five-course specialization completed on 30 Sep 2026.",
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
    id: "ipabots",
    period: "Jun 2025 – Jul 2025",
    kind: "experience",
    title: "Ticket Classification using Vertex AI",
    org: "IPABOTS · Internship project",
    summary: "End-to-end ML pipeline that classifies support tickets and auto-routes them by keywords and intent.",
    responsibilities: [
      "Built the end-to-end ML pipeline to classify and auto-route support tickets.",
      "Applied preprocessing, feature engineering and validation.",
    ],
    contributions: [
      "Keyword overrides and confidence-score filtering.",
      "Retraining workflow flagging predictions below 75% confidence, improving accuracy by 10–15% over time.",
    ],
    lessons: [
      "Deciding what the model should not decide (low-confidence cases) mattered as much as the model itself.",
    ],
    tech: ["python", "vertex-ai", "gcp", "scikit-learn", "nlp", "pandas"],
    projects: ["ticket-classification"],
  },
  {
    id: "btech",
    period: "2023 – 2027 (expected)",
    kind: "education",
    title: "B.Tech, Computer Science & Engineering (AI & Analytics)",
    org: "MIT Art, Design and Technology University, Pune",
    summary: "CGPA 7.80. Relevant coursework: Machine Learning, Computational Thinking, Cybersecurity Fundamentals.",
    responsibilities: [
      "Machine Learning, Computational Thinking and Cybersecurity Fundamentals coursework.",
      "Academic projects: Meal Suggestion System, Image Classification System (TensorFlow CNN), User Authentication System (Flask + MySQL, OTP).",
    ],
    tech: ["python", "c", "sql", "tensorflow", "cnn", "flask", "mysql", "jupyter"],
  },
  {
    id: "certs",
    period: "Coursework years",
    kind: "certification",
    title: "Certifications",
    org: "Coursera · AWS",
    summary: "Computational Thinking and Cybersecurity Fundamentals (Coursera); AWS Foundations (AWS).",
    responsibilities: ["Computational Thinking (Coursera).", "Cybersecurity Fundamentals (Coursera).", "AWS Foundations (AWS)."],
    tech: ["aws"],
  },
  {
    id: "hackathons",
    period: "During B.Tech",
    kind: "achievement",
    title: "Hackathons",
    org: "AI and technology hackathons",
    summary: "Participated in AI and technology hackathons.",
  },
];
