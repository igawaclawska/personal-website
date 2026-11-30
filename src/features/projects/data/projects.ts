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
      "As a member of the Owner team, I contributed to developing and maintaining the Awaze Owner App, a cross-platform application for rental property owners. My work included implementing responsive client-side features aligned with design specifications, creating reusable components, shaping the frontend architecture (Clean Architecture), integrating Node.js APIs, and using Firebase Remote Config for feature updates. I also worked on performance improvements and helped identify and handle edge cases to keep the user experience reliable and consistent.",
    summary:
      "A cross-platform app for rental property owners, where I built responsive features and reusable components as a member of the Owner team.",
    details: [
      "Implemented responsive client-side features aligned with the design specifications.",
      "Helped shape the frontend architecture (Clean Architecture) and integrated Node.js APIs.",
      "Used Firebase Remote Config to roll out feature updates.",
      "Worked on performance, and identified and handled edge cases to keep the experience reliable and consistent.",
    ],
    technologies: [
      "Flutter",
      "TypeScript",
      "Next.js",
      "Node.js",
      "Firebase",
      "Clean Architecture",
      "JavaScript",
      "Dart",
    ],
    imageSrc: "awaze-owner-app.webp",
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
      "Contributed to\u00A0the front\u2011end development of\u00A0the\u00A0Zeeguu language learning platform, with a\u00A0focus on\u00A0accessibility enhancements, responsive UI components, intuitive onboarding flows, and overall user interface improvements. Optimized front\u2011end performance while refining a\u00A0mobile\u2011first, component\u2011based architecture to\u00A0enhance scalability, visual consistency, and user\u00A0experience.",
    summary:
      "A language learning platform, where I worked on the front end with a focus on accessibility, onboarding and responsive UI components.",
    details: [
      "Designed intuitive onboarding flows and improved the overall user interface.",
      "Refined a mobile\u2011first, component\u2011based architecture for scalability, visual consistency and user experience.",
      "Optimized front\u2011end performance.",
    ],
    technologies: [
      "React",
      "JavaScript",
      "CSS",
      "Styled Components",
      "HTML",
    ],
    imageSrc: "zeeguu-mockup.png",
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
      "A full redesign of the Opeepl.com website and its subpages, with a clean, mobile\u2011friendly layout aligned with the brand's style guide.",
    details: [
      "Designed modular Figma mockups that fit the Squarespace templates, for faster content updates and easier maintenance.",
      "Created static and animated visual assets, including illustrations and animations, to improve visual storytelling and strengthen the brand's presence.",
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
    imageAlt:
      "A laptop showing the Opeepl home page: the headline Get closer with introductory text on the left and a circle of people's portraits on the right.",
  },
];
