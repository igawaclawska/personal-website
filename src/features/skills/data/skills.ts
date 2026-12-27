import type { SkillGroup } from "../types";

export const skillGroups: readonly SkillGroup[] = [
  {
    name: "Frontend",
    skills: [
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
    ],
  },
  { name: "Mobile", skills: ["Flutter", "Dart", "React Native", "Expo", "Android", "Kotlin", "Java"] },
  {
    name: "Backend and data",
    skills: ["Node.js", "Express.js", "REST APIs", "Supabase", "PostgreSQL", "Docker"],
  },
  {
    name: "AI-assisted development",
    skills: ["Claude Code", "GitHub Copilot", "ChatGPT", "Agentic coding workflows"],
  },
  {
    name: "Tooling",
    skills: [
      "Git",
      "GitHub",
      "GitHub Actions",
      "Vite",
      "ESLint",
      "Firebase Remote Config",
      "GA4",
      "Contentful",
      "BrowserStack",
    ],
  },
  {
    name: "Practices",
    skills: [
      "Code review",
      "Clean Code",
      "Clean Architecture",
      "Domain Driven Design",
      "Unit and widget testing",
      "i18n",
      "Agile",
    ],
  },
  { name: "Design", skills: ["Figma", "UX/UI design", "Design systems", "User research"] },
  { name: "Learning now", skills: ["Python", "FastAPI", "Spring Boot", "LLM API integration", "Storybook", "Playwright"] },
];
