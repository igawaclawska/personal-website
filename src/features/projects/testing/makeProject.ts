import { zeeguuCaseStudy } from "../data/zeeguuCaseStudy";
import type { Project, ProjectDetail } from "../types";

type InternalProject = Extract<Project, { kind: "internal" }>;
type ExternalProject = Extract<Project, { kind: "external" }>;

const base = {
  name: "Zeeguu",
  role: "Frontend Developer",
  organisation: "ITU",
  description: "A language learning platform",
  summary: "A language learning platform.",
  details: [],
  technologies: ["React"],
  imageAlt: "The Zeeguu home page",
} as const;

export const makeProject = (overrides: Partial<InternalProject> = {}): InternalProject => ({
  ...base,
  id: 2,
  kind: "internal",
  slug: "zeeguu",
  title: "ITU - Zeeguu",
  imageSrc: "zeeguu-mockup.png",
  ...overrides,
});

export const makeExternalProject = (overrides: Partial<ExternalProject> = {}): ExternalProject => ({
  ...base,
  id: 3,
  kind: "external",
  url: "https://www.opeepl.com/",
  title: "Opeepl - Website Design",
  name: "Opeepl.com redesign",
  role: "UX/UI Designer",
  organisation: "Opeepl",
  imageSrc: "opeepl-mockup.png",
  imageAlt: "The Opeepl home page",
  ...overrides,
});

export const makeProjectDetail = (overrides: Partial<ProjectDetail> = {}): ProjectDetail => ({
  slug: "zeeguu",
  ...zeeguuCaseStudy,
  ...overrides,
});
