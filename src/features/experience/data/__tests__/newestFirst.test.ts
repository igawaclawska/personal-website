import type { TimelineEntry } from "../../types";
import { newestFirst } from "../newestFirst";

const entry = (title: string, datetime: TimelineEntry["datetime"], current = false): TimelineEntry => ({
  title,
  organisation: "Organisation",
  dates: datetime,
  datetime,
  kind: "work",
  current,
});

describe("newestFirst", () => {
  it("puts current entries first, then newest first, with a year-only entry above months of the same year", () => {
    const shuffled = [
      entry("Talk in February", "2025-02"),
      entry("Role from 2023", "2023"),
      entry("Current role from 2021", "2021", true),
      entry("Talk in October", "2025-10"),
      entry("Role from 2024", "2024"),
      entry("Role from 2025", "2025"),
    ];

    expect([...shuffled].sort(newestFirst).map(({ title }) => title)).toEqual([
      "Current role from 2021",
      "Role from 2025",
      "Talk in October",
      "Talk in February",
      "Role from 2024",
      "Role from 2023",
    ]);
  });
});
