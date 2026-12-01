import type { SkillGroup } from "../types";

const named = (...names: string[]) => names.map((name) => ({ name }));

export const skillGroups: readonly SkillGroup[] = [
  {
    name: "Frontend",
    skills: named(
      "React",
      "TypeScript",
      "JavaScript",
      "Next.js",
      "React Router",
      "TanStack Router",
      "TanStack Query",
      "Zustand",
      "Semantic HTML",
      "CSS",
      "Styled Components",
      "Responsive UI",
      "WCAG",
    ),
  },
  { name: "Mobile", skills: named("Flutter", "Dart", "React Native", "Expo") },
  {
    name: "Backend and data",
    skills: named("Node.js", "Express.js", "REST APIs", "Supabase", "PostgreSQL", "Docker"),
  },
  {
    name: "AI-assisted development",
    skills: named("Claude Code", "GitHub Copilot", "ChatGPT", "Agentic coding workflows"),
  },
  {
    name: "Tooling",
    skills: named(
      "Git",
      "GitHub",
      "GitHub Actions",
      "Vite",
      "ESLint",
      "Firebase Remote Config",
      "GA4",
      "Contentful",
      "BrowserStack",
    ),
  },
  {
    name: "Practices",
    skills: named(
      "Code review",
      "Clean Code",
      "Clean Architecture",
      "Domain Driven Design",
      "Unit and widget testing",
      "i18n",
      "Agile",
    ),
  },
  { name: "Design", skills: named("Figma", "UX/UI design", "Design systems", "User research") },
  { name: "Learning now", skills: named("Python", "FastAPI", "LLM API integration", "Storybook", "Playwright") },
];
