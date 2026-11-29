import type { SkillGroup } from "../types";

const named = (...names: string[]) => names.map((name) => ({ name }));

export const skillGroups: readonly SkillGroup[] = [
  {
    name: "Frontend",
    skills: named("React", "Next.js", "TypeScript", "JavaScript", "Semantic HTML", "CSS", "Responsive UI", "WCAG"),
  },
  { name: "Backend and data", skills: named("Node.js", "Express.js", "REST APIs", "Supabase", "PostgreSQL", "Postman") },
  {
    name: "AI-assisted development",
    skills: named("Claude Code", "GitHub Copilot", "ChatGPT", "Agentic coding workflows"),
  },
  { name: "Tooling", skills: named("Git", "GitHub", "GitHub Actions", "Vite", "ESLint", "GA4", "Contentful") },
  {
    name: "Practices",
    skills: named("Code review", "Clean Code", "Clean Architecture", "Unit and widget testing", "Agile"),
  },
  { name: "Design", skills: named("Figma", "UX/UI design", "Design systems") },
  { name: "Learning now", skills: named("Python", "FastAPI", "LLM API integration") },
];
