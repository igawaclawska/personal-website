import type { Project } from "../types";

export const projects: readonly Project[] = [
  {
    id: 1,
    kind: "external",
    url: "https://apps.apple.com/dk/app/awaze/id1603067183",
    title: "Awaze - Owner App",
    name: "Awaze Owner App",
    role: "Software Engineer",
    organisation: "Awaze",
    description:
      "As a member of the Owner team, I contributed to the Awaze Owner App, a Flutter app for holiday rental property owners on iOS, Android and the web, with a supporting Next.js micro\u2011frontend. I built features across the data, domain, state and UI layers following Clean Architecture, helped take the app from mobile to the web with reusable responsive components, and integrated REST APIs behind a facilitator in front of two backends, catching mismatches between them before they reached production.",
    summary:
      "A Flutter app for holiday rental owners on iOS, Android and the web, where I built features across all frontend layers as a member of the Owner team.",
    details: [
      "Contributed to taking the mobile\u2011first app to the web, with responsive components, grids and a reusable layout wrapper that the team adopted.",
      "Built features across the data, domain, state and UI layers, following Clean Architecture and Domain Driven Design patterns.",
      "Integrated REST APIs through a facilitator in front of two backends, and traced mismatches between them to their root cause before they reached production.",
      "Wrote unit and widget tests with Flutter Test and Mocktail; one caught a country calling code format mismatch before release.",
      "Built features behind Firebase Remote Config feature flags, and implemented GA4 event tracking in the Next.js micro\u2011frontend.",
    ],
    technologies: [
      "Flutter",
      "Dart",
      "TypeScript",
      "Next.js",
      "Clean Architecture",
      "Firebase Remote Config",
      "Mocktail",
      "GA4",
    ],
    imageSrc: "awaze-owner-app.webp",
    backdrop: "awaze",
    imageAlt:
      "Four Awaze Owner App screens showing guest booking details, a yearly booking overview, an owner booking calendar and upcoming bookings on green backgrounds.",
    imageFit: "contain",
  },
  {
    id: 2,
    kind: "internal",
    slug: "zeeguu",
    liveUrl: "https://zeeguu.org/",
    title: "ITU - Zeeguu",
    name: "Zeeguu",
    role: "Frontend Developer",
    organisation: "ITU",
    description:
      "As Frontend Developer at the IT University of Copenhagen, I worked on Zeeguu, a language learning platform built as a React single\u2011page application. I redesigned the landing page and onboarding to help new users discover features and personalise their learning, and ran qualitative user testing with 12 participants in total before and after the redesign. I also refactored the front end with reusable components, custom hooks and Context API state, which made the settings page load noticeably faster.",
    summary:
      "A language learning platform, where I redesigned the onboarding, tested it with users and refactored the React front end.",
    details: [
      "Redesigned the landing page and onboarding for feature discovery and personalisation, and tested it with 12 participants in total across rounds before and after. New users then understood what the app did and how to start.",
      "Refactored the front end with reusable components, custom hooks and global state in the Context API; the settings page loaded noticeably faster.",
      "Redesigned and built responsive UI components for selected flows, prototyping them in Figma first.",
    ],
    technologies: [
      "React",
      "JavaScript",
      "React Router",
      "Styled Components",
      "Figma",
      "HTML",
      "CSS",
    ],
    imageSrc: "zeeguu-mockup.png",
    backdrop: "zeeguu",
    imageAlt:
      "A laptop showing the Zeeguu home page: a headline about learning a language by reading, an orange Start Learning button and a choice of languages with flags.",
  },
  {
    id: 3,
    kind: "external",
    url: "https://www.opeepl.com/",
    title: "Opeepl - Website\u00A0Design",
    name: "Opeepl.com redesign",
    role: "UX/UI Designer",
    organisation: "Opeepl",
    description:
      "Contributed to the full redesign of the Opeepl.com website with its subpages, focusing on\u00A0creating a clean, mobile\u2011friendly\u00A0UI layout aligned with the brand's visual style guide. Designed and delivered modular Figma mockups optimized for\u00A0seamless integration with the Squarespace templates, allowing faster content updates and easier maintenance. Created static and animated visual assets, including illustrations and animations, to\u00A0improve visual storytelling and strengthen brand\u00A0presence.",
    summary:
      "A redesign of the Opeepl.com website and its subpages, with a clean, mobile\u2011friendly layout aligned with the brand's style guide.",
    details: [
      "Designed modular Figma mockups that fit the Squarespace templates, for faster content updates and easier maintenance.",
      "Created static and animated visual assets, including illustrations and animations, to strengthen the brand's visual storytelling.",
    ],
    technologies: [
      "Figma",
      "UX/UI",
      "Prototyping",
      "Motion Design",
      "Adobe After Effects",
      "Graphic Design",
      "Adobe Illustrator",
    ],
    imageSrc: "opeepl-mockup.png",
    backdrop: "opeepl",
    imageAlt:
      "A laptop showing the Opeepl home page: the headline Get closer with introductory text on the left and a circle of people's portraits on the right.",
  },
];
