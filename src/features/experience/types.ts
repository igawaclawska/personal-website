export type Experience = {
  organisation: string;
  role: string;
};

export type TimelineKind = "work" | "teaching" | "talk" | "education";

export type TimelineEntry = {
  title: string;
  organisation: string;
  dates: string;
  datetime: string;
  kind: TimelineKind;
  current?: boolean;
};
