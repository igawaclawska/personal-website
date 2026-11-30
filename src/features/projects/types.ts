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
  /** "contain" shows artwork whole; defaults to "cover" to fill the frame. */
  readonly imageFit?: "cover" | "contain";
  readonly video?: ProjectVideo;
};

/** Internal projects have a case-study page at /:slug, and may also be live; external ones link out. */
export type Project =
  | (ProjectBase & { readonly kind: "internal"; readonly slug: string; readonly liveUrl?: string })
  | (ProjectBase & { readonly kind: "external"; readonly url: string });

export type ProjectContentItem = {
  readonly id: number;
  readonly imgSrc: string;
  readonly alt: string;
  readonly description: string;
}

export type ProjectSide = {
  readonly title: string;
  readonly content: readonly ProjectContentItem[];
}

export type ProjectSection = {
  readonly id: number;
  readonly title: string;
  readonly before: ProjectSide;
  readonly after: ProjectSide;
}

export type ProjectDetail = {
  readonly slug: string;
  readonly sections: readonly ProjectSection[];
}
