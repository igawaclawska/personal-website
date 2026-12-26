export type Experience = {
  organisation: string;
  role: string;
};

export type TimelineKind = "work" | "teaching" | "talk" | "education";

type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

type Year = `${"19" | "20"}${Digit}${Digit}`;

type Month = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12";

type YearOrYearMonth = Year | `${Year}-${Month}`;

export type TimelineEntry = {
  title: string;
  organisation: string;
  dates: string;
  datetime: YearOrYearMonth;
  kind: TimelineKind;
  current?: boolean;
};
