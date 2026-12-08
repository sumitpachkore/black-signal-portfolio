import type { SkillCategory, Tech } from "@/types";

/* Descriptions describe how each tool is actually used in Sumit's work,
   not generic marketing copy. No proficiency percentages, by design. */

export const skillCategories: SkillCategory[] = [
  { id: "generative", code: "GA", label: "Generative AI", blurb: "Language models as dependable components, not chat toys." },
  { id: "agentic", code: "AG", label: "Agentic AI", blurb: "Models that plan, call tools and hand off to humans." },
  { id: "automation", code: "AU", label: "Automation", blurb: "Workflows that run on schedule and report back." },
  { id: "programming", code: "PR", label: "Programming", blurb: "The languages underneath everything else." },
  { id: "ml", code: "ML", label: "Machine Learning", blurb: "Training, validating and routing on confidence." },
  { id: "backend", code: "BE", label: "Backend", blurb: "APIs, auth and data that products stand on." },
  { id: "cloud", code: "CD", label: "Cloud & Development", blurb: "Where models train and code ships from." },
  { id: "analytics", code: "AN", label: "Analytics", blurb: "Turning tables into decisions." },
];

export const techs: Tech[] = [
  // Generative AI
  { id: "openai", name: "OpenAI", category: "generative", description: "LLM provider behind the summarisation and risk-classification chains in the Market Intelligence workflow." },
  { id: "gemini", name: "Gemini", category: "generative", description: "Explains security findings in plain language and suggests fixes in the Secure Code Review Assistant; also used in n8n chains." },
  { id: "prompt-engineering", name: "Prompt Engineering", category: "generative", description: "Role-based prompts, explicit rules and fixed JSON output formats, practised daily during the Genipix AI internship." },
  { id: "llms", name: "LLMs", category: "generative", description: "Large language models used as reasoning, summarising and classifying steps inside larger systems." },
  { id: "structured-outputs", name: "Structured Outputs", category: "generative", description: "Output parsers and n8n's Information Extractor force model answers into validated JSON that downstream steps can trust." },

  // Agentic AI
  { id: "ai-agents", name: "AI Agents", category: "agentic", description: "LLM agents connected to external APIs and tools so they can gather data and act on it." },
  { id: "tool-calling", name: "Tool Calling", category: "agentic", description: "Letting a model choose and invoke APIs (search, news, mail, sheets) as steps in a task." },
  { id: "agentic-workflows", name: "Agentic Workflows", category: "agentic", description: "Multi-agent pipelines with routing, approval gates and logging, as built for Market Intelligence." },

  // Automation
  { id: "n8n", name: "n8n", category: "automation", description: "Workflow engine used to orchestrate the scheduled, multi-agent Market Intelligence pipeline." },
  { id: "rest-apis", name: "REST APIs", category: "automation", description: "SerpAPI and NewsAPI provide live competitor news and search signals to the agents." },
  { id: "gmail", name: "Gmail Integration", category: "automation", description: "Human-in-the-loop approval step and Medium/High risk email alerts." },
  { id: "sheets", name: "Google Sheets Integration", category: "automation", description: "Run log for every workflow execution, so results stay auditable." },

  // Programming
  { id: "python", name: "Python", category: "programming", description: "Primary language: ML pipelines, Flask and FastAPI backends, data preparation." },
  { id: "c", name: "C", category: "programming", description: "Systems fundamentals from coursework: memory, pointers, data structures." },
  { id: "sql", name: "SQL", category: "programming", description: "Relational queries for application data in MySQL-, PostgreSQL- and SQLite-backed apps." },

  // Machine learning
  { id: "tensorflow", name: "TensorFlow", category: "ml", description: "Built and evaluated a CNN image classifier on accuracy and validation metrics." },
  { id: "scikit-learn", name: "Scikit-learn", category: "ml", description: "Feature engineering, validation and classification in the IPABOTS ticket-routing pipeline." },
  { id: "cnn", name: "CNN", category: "ml", description: "Convolutional networks for the academic image-classification system." },
  { id: "nlp", name: "NLP", category: "ml", description: "Text preprocessing and intent/keyword classification for support tickets." },
  { id: "pandas", name: "Pandas", category: "ml", description: "Cleaning and shaping ticket and tabular datasets before training." },
  { id: "numpy", name: "NumPy", category: "ml", description: "Numerical arrays under the ML and image-processing work." },
  { id: "vertex-ai", name: "Vertex AI", category: "ml", description: "Google Cloud's ML platform used to train and serve the ticket classifier." },

  // Backend
  { id: "flask", name: "Flask", category: "backend", description: "Backend for the user-authentication system (registration, login, OTP) and the meal-suggestion app." },
  { id: "mysql", name: "MySQL", category: "backend", description: "Database behind the Flask authentication system's user records." },
  { id: "fastapi", name: "FastAPI", category: "backend", description: "Single-service backend of Sahyadri Scholars: accounts, progress, content admin and signed media links." },
  { id: "postgresql", name: "PostgreSQL", category: "backend", description: "Production database option for Sahyadri Scholars (SQLite locally), covered by CI on Postgres 16." },

  // Cloud & development
  { id: "gcp", name: "GCP", category: "cloud", description: "Google Cloud Storage and Vertex AI host the ticket-classification data and model." },
  { id: "aws", name: "AWS", category: "cloud", description: "AWS Foundations certification: core services, IAM and the shared-responsibility model." },
  { id: "docker", name: "Docker", category: "cloud", description: "Sahyadri Scholars ships as a container image built by CI on every push." },
  { id: "git", name: "Git", category: "cloud", description: "Version control on every project, with small, descriptive commits." },
  { id: "github", name: "GitHub", category: "cloud", description: "Hosting plus GitHub Actions CI (smoke tests on SQLite and Postgres)." },
  { id: "vscode", name: "VS Code", category: "cloud", description: "Day-to-day editor." },
  { id: "jupyter", name: "Jupyter", category: "cloud", description: "Exploration, model experiments and evaluation notebooks." },
  { id: "bandit", name: "Bandit", category: "cloud", description: "Static analyser for Python security issues inside the Secure Code Review Assistant." },
  { id: "eslint", name: "ESLint", category: "cloud", description: "JavaScript static analysis feeding the same security review pipeline." },

  // Analytics
  { id: "power-bi", name: "Power BI", category: "analytics", description: "Interactive dashboards for exploring business data." },
  { id: "tableau", name: "Tableau", category: "analytics", description: "Visual analytics and storytelling with data." },
  { id: "excel", name: "Excel", category: "analytics", description: "Quick analysis, pivots and data cleaning." },
];

export const techById = Object.fromEntries(techs.map((t) => [t.id, t])) as Record<string, Tech>;

export function techName(id: string): string {
  return techById[id]?.name ?? id;
}
