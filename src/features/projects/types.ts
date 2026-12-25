export type ProjectVideo = {
  readonly src: string;
  readonly durationSeconds: number;
  readonly label: string;
};

type ProjectBase = {
  readonly id: number;
  readonly title: string;
  readonly name: string;
  readonly role: string;
  readonly organisation: string;
  readonly description: string;
  readonly summary: string;
  readonly details: readonly string[];
  readonly technologies: readonly string[];
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly backdrop?: "awaze" | "zeeguu" | "opeepl";
  readonly imageFit?: "cover" | "contain";
  readonly video?: ProjectVideo;
};

export type Project =
  | (ProjectBase & { readonly kind: "internal"; readonly slug: string; readonly liveUrl?: string })
  | (ProjectBase & { readonly kind: "external"; readonly url: string });

export const productUrl = (project: Project): string | undefined =>
  project.kind === "internal" ? project.liveUrl : project.url;

export type CaseStudyImage = {
  readonly src: string;
  readonly alt: string;
};

export type CaseStudyThumbnail = CaseStudyImage & { readonly desktopOnly?: boolean };

export type CaseStudyHeading = {
  readonly kicker: string;
  readonly title: string;
  readonly intro?: string;
};

export type FlowStep = { readonly text: string; readonly slow?: boolean };

export type StepVisual =
  | {
      readonly kind: "diagram";
      readonly source: string;
      readonly sourceNote: string;
      readonly hooks: readonly string[];
      readonly screens: readonly string[];
      readonly caption: string;
    }
  | { readonly kind: "flow"; readonly before: readonly FlowStep[]; readonly after: readonly FlowStep[] }
  | { readonly kind: "jump"; readonly label: string };

export type CaseStudyStep = {
  readonly title: string;
  readonly text: string;
  readonly visual: StepVisual;
};

export type RedesignChapter = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly before?: CaseStudyImage;
  readonly after?: CaseStudyImage;
  readonly changes: readonly { readonly problem: string; readonly change: string }[];
  readonly note?: string;
  readonly steps?: { readonly before: readonly CaseStudyThumbnail[]; readonly after: readonly CaseStudyThumbnail[] };
};

export type TestResult = {
  readonly label: string;
  readonly tone: "before" | "after";
  readonly title: string;
  readonly text: string;
};

export type CaseStudy = {
  readonly pageTitle: string;
  readonly hero: {
    readonly kicker: string;
    readonly title: string;
    readonly lede: string;
    readonly facts: readonly { readonly term: string; readonly value: string }[];
    readonly tags: readonly string[];
    readonly image: CaseStudyImage;
  };
  readonly glance: CaseStudyHeading & {
    readonly cards: readonly { readonly title: string; readonly text: string; readonly highlighted?: boolean }[];
  };
  readonly startingPoint: CaseStudyHeading & { readonly paragraphs: readonly string[] };
  readonly approach: CaseStudyHeading & { readonly steps: readonly CaseStudyStep[] };
  readonly redesign: CaseStudyHeading & { readonly chapters: readonly RedesignChapter[] };
  readonly testing: CaseStudyHeading & { readonly results: readonly TestResult[] };
  readonly more: { readonly kicker: string; readonly title: string; readonly subline: string; readonly to: string };
};

export type ProjectDetail = CaseStudy & { readonly slug: string };
