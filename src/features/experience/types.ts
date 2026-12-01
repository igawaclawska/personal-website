/** A place Iga worked, studied or spoke at, shown as a card under the hero. */
export type Experience = {
  organisation: string;
  role: string;
};

/** What a timeline entry is; the filters group Work with Teaching. */
export type TimelineKind = "work" | "teaching" | "talk" | "education";

/** A row on the experience timeline. */
export type TimelineEntry = {
  title: string;
  organisation: string;
  /** As shown, such as "2024 – now" or "Oct 2025". */
  dates: string;
  /** The start, for <time datetime>: a year or a year and month, such as "2025-10". */
  datetime: string;
  kind: TimelineKind;
  /** A role Iga still holds: a filled dot, and "(current)" for screen readers. */
  current?: boolean;
};
