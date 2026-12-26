import type { TimelineEntry } from "../types";
import { newestFirst } from "./newestFirst";

const entries: TimelineEntry[] = [
  {
    title: "Frontend Development Teacher",
    organisation: "ReDI School of Digital Integration",
    dates: "2024 – now",
    datetime: "2024",
    kind: "teaching",
    current: true,
  },
  { title: "Software Engineer", organisation: "Awaze, Owner Team", dates: "2025 – 2026", datetime: "2025", kind: "work" },
  {
    title: "Frontend Developer",
    organisation: "IT University of Copenhagen, Zeeguu",
    dates: "2024 – 2025",
    datetime: "2024",
    kind: "work",
  },
  { title: "Accessible Forms in React", organisation: "CopenhagenJS", dates: "Oct 2025", datetime: "2025-10", kind: "talk" },
  {
    title: "Accessibility in React Applications",
    organisation: "CopenhagenJS",
    dates: "Feb 2025",
    datetime: "2025-02",
    kind: "talk",
  },
  {
    title: "Teaching Assistant",
    organisation: "IT University of Copenhagen",
    dates: "2023 – 2025",
    datetime: "2023",
    kind: "work",
  },
  { title: "UX/UI Designer", organisation: "Opeepl ApS", dates: "2021 – 2024", datetime: "2021", kind: "work" },
  {
    title: "MSc in Software Design",
    organisation: "IT University of Copenhagen",
    dates: "2021 – 2024",
    datetime: "2021",
    kind: "education",
  },
  {
    title: "BA in Journalism and Mass Communication",
    organisation: "WWSH",
    dates: "2016 – 2019",
    datetime: "2016",
    kind: "education",
  },
];

export const timeline: readonly TimelineEntry[] = entries.sort(newestFirst);
