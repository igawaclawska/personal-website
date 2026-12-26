import type { TimelineEntry } from "../types";

const startYear = (entry: TimelineEntry) => entry.datetime.slice(0, 4);

export const newestFirst = (a: TimelineEntry, b: TimelineEntry) =>
  Number(Boolean(b.current)) - Number(Boolean(a.current)) ||
  startYear(b).localeCompare(startYear(a)) ||
  a.datetime.length - b.datetime.length ||
  b.datetime.localeCompare(a.datetime);
