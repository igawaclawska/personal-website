/** An optional muted demo clip shown in place of the image; the image becomes its poster. */
export type ProjectVideo = {
  readonly src: string;
  readonly durationSeconds: number;
  readonly label: string;
};

type ProjectBase = {
  readonly id: number;
  /** Full title, used on the case-study page. */
  readonly title: string;
  /** Short name for the home page card, such as "Zeeguu". */
  readonly name: string;
  readonly role: string;
  readonly organisation: string;
  readonly description: string;
  /** One sentence for the home page: what the product is and what I did. */
  readonly summary: string;
  /** Behind "Show details"; leave empty when there is not enough to say. */
  readonly details: readonly string[];
  /** Ordered by relevance: the home page shows the first five. */
  readonly technologies: readonly string[];
  readonly imageSrc: string;
  /** Describes what the image shows, such as the product's screen. */
  readonly imageAlt: string;
  /** The colour behind the image, from the project backdrop tokens. Without it, the plain surface colour. */
  readonly backdrop?: "awaze" | "zeeguu" | "opeepl";
  /** "contain" shows artwork whole; defaults to "cover" to fill the frame. */
  readonly imageFit?: "cover" | "contain";
  readonly video?: ProjectVideo;
};

/** Internal projects have a case-study page at /:slug, and may also be live; external ones link out. */
export type Project =
  | (ProjectBase & { readonly kind: "internal"; readonly slug: string; readonly liveUrl?: string })
  | (ProjectBase & { readonly kind: "external"; readonly url: string });

/** Where the product itself lives: the external link, or a case study's live site if it has one. */
export const productUrl = (project: Project): string | undefined =>
  project.kind === "internal" ? project.liveUrl : project.url;

export type CaseStudyImage = {
  readonly src: string;
  /** What the screen shows, for screen readers and as the larger view's label. */
  readonly alt: string;
};

export type CaseStudyThumbnail = CaseStudyImage & { readonly desktopOnly?: boolean };

/** Kicker, title and an optional line under the title, as SectionHeading shows them. */
export type CaseStudyHeading = {
  readonly kicker: string;
  readonly title: string;
  readonly intro?: string;
};

export type FlowStep = { readonly text: string; readonly slow?: boolean };

/** The picture beside each "What I did" step. */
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
  /** A link down to the redesign section. */
  | { readonly kind: "jump"; readonly label: string };

export type CaseStudyStep = {
  readonly title: string;
  readonly text: string;
  readonly visual: StepVisual;
};

/** One redesigned flow. A missing before or after image leaves the other one full width. */
export type RedesignChapter = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly before?: CaseStudyImage;
  readonly after?: CaseStudyImage;
  readonly changes: readonly { readonly problem: string; readonly change: string }[];
  readonly note?: string;
  /** Every screen of the flow, as small thumbnails. */
  readonly steps?: { readonly before: readonly CaseStudyThumbnail[]; readonly after: readonly CaseStudyThumbnail[] };
};

export type TestResult = {
  readonly label: string;
  readonly tone: "before" | "after";
  readonly title: string;
  readonly text: string;
};

export type CaseStudy = {
  /** The browser tab title. The hero lede doubles as the meta description. */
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
  /** The card after the last section: the next case study, or back to all projects. */
  readonly more: { readonly kicker: string; readonly title: string; readonly subline: string; readonly to: string };
};

export type ProjectDetail = CaseStudy & { readonly slug: string };
