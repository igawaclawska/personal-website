import type { CaseStudy, CaseStudyImage } from "../types";

const screens = {
  landingOld: {
    src: "/landing-page-old.png",
    alt: "The old Zeeguu landing page: a large orange elephant logo, the name Zeeguu, the line \"A research project aiming to personalize reading and vocabulary practice in foreign languages\", an orange Log in button and an outlined Become a Betatester! button.",
  },
  landingNew: {
    src: "/landing-page-new.png",
    alt: "The redesigned Zeeguu landing page: the headline \"Learn a language by reading what you love and improve your vocabulary\", a Start Learning button, and the available languages with their flags. Log In and Register links sit in the top bar.",
  },
  registerOld: {
    src: "/register-old.png",
    alt: "The old registration form: one long card with fields for invite code, name, email and password, three language dropdowns, a 17-line privacy notice and the Create Account button at the very bottom.",
  },
  registerStep1: {
    src: "/register-step1-new.png",
    alt: "Registration step 1: three dropdowns to choose the language to learn, the current level and the translation language, and a Next button.",
  },
  registerStep2: {
    src: "/register-step2-new.png",
    alt: "Registration step 2: fields for invite code, name, email and a password of at least 4 characters, a privacy notice checkbox and a Create Account button.",
  },
  installOld: {
    src: "/install-extension-old.png",
    alt: "The old first onboarding step: a dense page titled Welcome to Zeeguu explaining the browser extension's features, with buttons to install it for Chrome or Edge and for Firefox.",
  },
  installedOld: {
    src: "/extension-installed-old.png",
    alt: "The old second onboarding step: \"Extension is installed!\", an instruction to pin it to the toolbar, and a screenshot of a Chrome Web Store page.",
  },
  emptyHomeOld: {
    src: "/empty-homepage-old.png",
    alt: "The old home screen after onboarding: no articles, and a message saying none were found for the chosen language and interests.",
  },
  interests: {
    src: "/select-interests.png",
    alt: "Onboarding step 1: \"What would you like to read about?\" with topic buttons such as Business, Culture & Art, Politics and Sports, some selected, and a Next button.",
  },
  excludeWords: {
    src: "/exclude-words.png",
    alt: "Onboarding step 2: an input to exclude articles and exercises containing particular words or phrases, with the example \"robbery\".",
  },
  installNew: {
    src: "/install-extension-new.png",
    alt: "Onboarding step 3: an illustration of translating and hearing words in an article, a note on which browsers the extension supports, and an Install from Chrome Web Store button.",
  },
  installedNew: {
    src: "/extension-installed-new.png",
    alt: "Onboarding step 4: \"Right-click anywhere on any article's page to access the Zeeguu extension\", with an illustration of the right-click menu and a Go to Zeeguu button.",
  },
  settingsOld: {
    src: "/settings-old.png",
    alt: "The old settings page: one long form with name, email and four language dropdowns, a Save button, and a class change form below.",
  },
  settingsNew: {
    src: "/settings-new.png",
    alt: "The redesigned settings page: options grouped under My Account, Reading Preferences, Exercises and Account Management, each opening its own screen.",
  },
} satisfies Record<string, CaseStudyImage>;

export const zeeguuCaseStudy: CaseStudy = {
  pageTitle: "Zeeguu case study · Iga Waclawska",
  hero: {
    kicker: "Case study · Research project",
    title: "Zeeguu: a faster app, and an onboarding people understand",
    lede: "A language learning platform from the IT University of Copenhagen. I refactored the React frontend, made the settings page load noticeably faster, and redesigned the landing page, registration, onboarding and settings, then tested it with 12 people.",
    facts: [
      { term: "Role", value: "Frontend Developer" },
      { term: "Where", value: "IT University of Copenhagen" },
      { term: "Timeline", value: "Apr 2024 – May 2025" },
      { term: "Project", value: "Villum-funded research" },
    ],
    tags: ["React", "JavaScript", "Styled Components", "CSS", "Context API", "Figma", "User testing"],
    image: screens.landingNew,
  },
  glance: {
    kicker: "At a glance",
    title: "Three things changed",
    cards: [
      {
        title: "Cleaner React architecture",
        text: "Reusable components and custom hooks, with global state moved to the Context API.",
      },
      {
        title: "A faster settings page",
        text: "It refetches data only after a successful update, instead of on every load.",
      },
      {
        title: "Onboarding that makes sense",
        text: "Tested with 12 people. Testers of the redesign understood what the app did and how to get started.",
        highlighted: true,
      },
    ],
  },
  startingPoint: {
    kicker: "The starting point",
    title: "Two problems: one in the code, one on the screen",
    paragraphs: [
      "Zeeguu is a language learning platform built as a Villum-funded research project at the IT University of Copenhagen. I joined to work on its React frontend.",
      "Under the hood, I wanted the app to be easier to build on: shared logic and state that every new feature could reuse. On the surface, new visitors had a harder problem. In testing, people who tried the old landing page and onboarding were unclear on what the app did and how to get started.",
    ],
  },
  approach: {
    kicker: "What I did",
    title: "From the architecture to the first screen",
    steps: [
      {
        title: "Refactored the app into reusable pieces",
        text: "I split the React app into reusable components and custom hooks, and moved global state to the Context API, so features read shared data from one place instead of passing it around.",
        visual: {
          kind: "diagram",
          source: "Context API",
          sourceNote: "global state",
          hooks: ["useSettings()", "useUser()", "useLanguage()"],
          screens: ["Settings", "Onboarding", "Reader"],
          caption: "Simplified. Hook and screen names are illustrative.",
        },
      },
      {
        title: "Made the settings page faster",
        text: "The settings page used to refetch its data every time it loaded. I changed it to refetch only after a successful update. As a result, the page loaded noticeably faster.",
        visual: {
          kind: "flow",
          before: [{ text: "Open settings" }, { text: "Fetch data, every time", slow: true }, { text: "Show page" }],
          after: [{ text: "Open settings" }, { text: "Show data already loaded" }, { text: "Save → refetch once it succeeds" }],
        },
      },
      {
        title: "Redesigned four key flows",
        text: "In Figma, I redesigned the landing page, registration, onboarding and settings, focusing on the two questions new visitors had: what the app does, and how to get started.",
        visual: { kind: "jump", label: "Before → After · See all four flows below ↓" },
      },
    ],
  },
  redesign: {
    kicker: "The redesign",
    title: "Four flows, what was wrong and what I changed",
    intro: "Each flow shows its key screen before and after, then the problems I fixed.",
    chapters: [
      {
        id: "landing",
        title: "Landing page",
        summary: "1 screen → 1 screen",
        before: screens.landingOld,
        after: screens.landingNew,
        changes: [
          {
            problem: "The value proposition was ambiguous.",
            change: "A clear value proposition shows what learners gain.",
          },
          {
            problem: "A prominent \"Log in\" button next to a quieter, unclearly worded sign-up led newcomers to log in first.",
            change: "The registration button is more prominent, with short, clear wording.",
          },
        ],
        note: "Also new: the list of available languages gives an honest overview of what you can learn.",
      },
      {
        id: "registration",
        title: "Registration",
        summary: "1 long form → 2 focused steps",
        before: screens.registerOld,
        after: screens.registerStep2,
        changes: [
          {
            problem: "Too many options at once, and the \"Create account\" button was hard to find on small laptops and phones.",
            change: "Split into two focused steps: choose your languages, then create your account.",
          },
          {
            problem: "Unclear labels on inputs and dropdowns caused confusion.",
            change: "Clearer, friendlier labels and instructions, such as the required password length.",
          },
          {
            problem: "Inconsistent styling hurt the experience.",
            change: "Inputs and dropdowns share one visual style across both steps.",
          },
        ],
        steps: { before: [screens.registerOld], after: [screens.registerStep1, screens.registerStep2] },
      },
      {
        id: "onboarding",
        title: "Onboarding",
        summary: "3 steps → 4 steps (2 on mobile)",
        before: screens.installOld,
        after: screens.interests,
        changes: [
          {
            problem: "The extension step also showed on mobile and unsupported browsers, which confused people.",
            change: "Extension steps appear on desktop only, with a button to the right store for your browser.",
          },
          {
            problem: "Too much information at once, and a busy animation distracted from the message.",
            change: "Short, focused steps, and a simple explanation of activating the extension with a right-click.",
          },
          {
            problem: "With no personalisation, the home screen looked empty, as if something was broken.",
            change: "People pick their interests and exclude keywords, so content is personal from the first visit.",
          },
        ],
        steps: {
          before: [screens.installOld, screens.installedOld, screens.emptyHomeOld],
          after: [
            screens.interests,
            screens.excludeWords,
            { ...screens.installNew, desktopOnly: true },
            { ...screens.installedNew, desktopOnly: true },
          ],
        },
      },
      {
        id: "settings",
        title: "Settings",
        summary: "1 crowded page → grouped screens",
        before: screens.settingsOld,
        after: screens.settingsNew,
        changes: [
          {
            problem: "Options weren't grouped by theme, so navigation was hard.",
            change: "Options are grouped by theme, each on its own screen.",
          },
          { problem: "Components looked inconsistent and the page felt cluttered.", change: "Less visual clutter." },
          { problem: "The layout made it hard to add new options.", change: "Room to add more options later." },
        ],
      },
    ],
  },
  testing: {
    kicker: "User testing",
    title: "12 people, old version vs redesign",
    intro: "I ran qualitative user testing with 12 participants in total, split between the old and the new versions.",
    results: [
      {
        label: "Old version",
        tone: "before",
        title: "Unclear",
        text: "Testers were unclear on what the app did and how to get started.",
      },
      {
        label: "Redesign",
        tone: "after",
        title: "Understood",
        text: "Testers understood both what the app did and how to get started.",
      },
    ],
  },
  more: { kicker: "More work", title: "See all projects", subline: "Awaze · Opeepl · Zeeguu", to: "/#work" },
};
