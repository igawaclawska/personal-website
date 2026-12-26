# Architecture

How this site is built and why. `AGENTS.md` lists the rules to follow when changing the code; this file explains the reasoning behind them.

## Context

- A personal portfolio with a handful of projects and one author. Content changes a few times a year.
- No server, no user accounts and no user data. Everything the site shows is known at build time.
- Goals, in order: low cost and simple operation, code that is easy to change, and code that reads well to reviewers.

## Architecture style

In the terms of *Fundamentals of Software Architecture* (Richards & Ford):

- **Monolith.** The whole site is one deployment unit: a static bundle built by Vite.
- **Domain partitioning (modular monolith).** Below the app shell, code is grouped by feature (`features/projects/`) rather than by technical type, so a change to one feature stays in one folder.
- **Layered inside each feature.** Each feature has presentation, business, persistence and data layers that only call downward.

Distributed styles such as microservices, event-driven or space-based architecture solve problems this site does not have: independent scaling, many teams, or runtime servers. As the book's first law says, everything is a trade-off. Here simplicity, cost and ease of deployment all favour a layered monolith.

## Structure

```text
src/
  main.tsx      Entry point
  app/          App shell: router, ErrorBoundary, global CSS
  pages/        LandingPage, ProjectPage
  features/
    hero/
      components/     HeroIllustration, heroScene, keycapsModel, heroBackdrop
        __tests__/    Illustration fallbacks, media-query changes and poster retirement
    projects/
      types.ts
      hooks/          useProjects, useProjectPage
      services/       getProjectPage
      repositories/   types.ts (interface), staticProjectRepository.ts, index.ts
      data/           projects.ts, projectDetails.ts, zeeguuCaseStudy.ts
      components/     SelectedWork, ProjectRow, ProjectMedia
      testing/        makeProject (test data factory)
    experience/
      types.ts
      data/           experience.ts (the cards under the hero), timeline.ts (the Experience section)
      components/     ExperienceLogos, ExperienceCard, ExperienceTimeline, TimelineFilters
    skills/
      types.ts
      data/           skills.ts (tag groups)
      components/     SkillsSection
    about/
      components/     AboutSection ("What I bring"), useHeadingScrollAnimation and headingTimeline (the heading's scroll animation)
    contact/
      components/     ContactBand (the band above the footer)
  shared/
    components/   Button (every pill button and text link with an arrow), Heading, SectionHeading, AsideSection (the sticky-heading layout of Experience and Skills), AvailabilityPill, SlidingCap, PillLabel, Section, Navbar, Footer, Header, Main, icons
    hooks/        useAsync, useScrollRestoration (back/forward for BrowserRouter), usePressFeedback (keyboard and touch press state), useReveal, useDemoVideo, useSlidingCap, useCursorParallax, useMediaQuery
    styles/       tokens.css (design tokens)
    utils/        getAssetUrl, scrollToSection, profileLinks (GitHub and LinkedIn URLs)
  assets/       Card images and the profile photo
public/         Case-study images, link-preview.jpg (og:image), robots.txt, favicon
```

Dependencies point one way: **app → pages → features → shared**. `shared/` never imports from a feature or a page.

## Layers

| Book layer | Folder | Responsibility |
| --- | --- | --- |
| Presentation | `pages/`, `features/*/components/`, `shared/components/` | Render UI and keep UI state, such as which image is open in the lightbox |
| Business | `features/*/hooks/`, `features/*/services/` | Turn async data into loading, success, not-found and error states; apply rules |
| Persistence | `features/*/repositories/` | Define how data is read (`ProjectRepository`) and choose the implementation |
| Data | `features/*/data/` | The content itself |

### Open and closed layers

The service layer is **open**: hooks may skip it and call the repository directly. A service exists only when it holds a rule. `getProjects` used to return `repo.getAll()` unchanged, so every request passed through a layer that did nothing, which the book calls the **architecture sinkhole** anti-pattern. It was removed, and `useProjects` now reads the repository directly. `getProjectPage` stays because it validates the slug and combines a project with its case study.

### Layers of isolation

Hooks and services depend on the `ProjectRepository` interface, not on where data comes from. `repositories/index.ts` is the only place that picks the implementation:

```ts
export { staticProjectRepository as projectRepository } from "./staticProjectRepository";
```

Moving content to an API or a CMS means writing a new implementation and changing this one line. Pages, hooks and services stay the same.

## Request flow: opening `/zeeguu`

1. The router in `app/App.tsx` matches `/:slug` and renders `ProjectPage`.
2. `ProjectPage` calls `useProjectPage("zeeguu")`, which runs the request through `useAsync`.
3. `getProjectPage` rejects an empty slug, then asks the repository for the project and its case study in parallel. It returns `null` when either is missing.
4. `staticProjectRepository` finds the internal project with that slug in `data/projects.ts` and its case study in `data/projectDetails.ts`.
5. `ProjectPage` renders nothing while loading, "Project not found" for not-found or error, and the case study on success.

## Data model

```ts
type Project =
  | (ProjectBase & { kind: "internal"; slug: string })
  | (ProjectBase & { kind: "external"; url: string });
```

- **Internal** projects have a case-study page at `/:slug`. **External** projects link to another site and open in a new tab.
- A discriminated union makes invalid data unrepresentable: an internal project without a slug, or an external one without a URL, fails the build. The earlier shape (`slug?`, `link`, `isLinkExternal`) allowed both.
- Project cards are TypeScript rather than JSON because a JSON import has to be cast to the type, and a cast hides exactly the mistakes the union catches.
- A case study (`ProjectDetail`) is a list of sections, each with a "before" and an "after" side of images and captions.

## How the rules are enforced

The book calls automated checks of architectural properties **fitness functions**. Here they are:

- **Import direction:** an ESLint `no-restricted-imports` rule fails on shared → features, shared → pages, features → pages and pages → app.
- **Data shape:** TypeScript strict mode checks the project data against the union.
- **Behaviour:** Jest tests cover hooks, services and pages, with the repository mocked.
- **CI build job:** frozen install, `pnpm audit --audit-level high`, lint, tests and build. A deploy runs only after it passes.

## Build and deployment

- **Build:** `vite build` produces `dist/`. The `production` and `staging` modes read `.env.production` and `.env.staging`, which set the robots meta tag (`index, follow` versus `noindex, nofollow`).
- **Hosting:** Firebase Hosting with two projects, staging and production. Every path is rewritten to `index.html` so client-side routes work on reload.
- **DNS and TLS:** Cloudflare sits in front of both sites. `www` redirects to the apex domain.
- **CI/CD:** one GitHub Actions workflow per environment, each with a `build` job and a `deploy` job. Deploys run only from `development` (staging) and `main` (production), authenticate with OIDC through a GitHub Environment, and use a pinned `firebase-tools` version. No long-lived credentials exist.
- **Branch flow:** feature branch → pull request to `development` → staging → pull request to `main` → production.

## Decisions and rejected alternatives

- **Strict Clean Architecture** (DTOs, mappers, use-case classes, a DI container, `Result` types, branded IDs): rejected. With one feature and static data they add files without adding safety. The repository interface keeps the one boundary that matters.
- **Design tokens named by role:** colours, type, spacing, radii and shadows are CSS custom properties in `shared/styles/tokens.css`, named for what they do (`--color-surface`, `--space-5`) rather than their value. Each colour token has one job, listed in [ADR 0002](docs/adr/0002-design-tokens.md): for example `--color-link` for link text and `--color-accent` only for decoration, large text and icons. A redesign changes values in that one file instead of in every CSS Module.
- **Desktop hero illustration:** `HeroIllustration` dynamically imports the three.js scene only from 1001px, with WebGL2 available and save-data and reduced motion disabled. Otherwise desktop keeps the bundled poster; at 1000px and below the illustration is omitted. Enabling reduced motion at runtime disposes the scene and restores the poster. The scene, model and backdrop are presentation code, so they stay together in `features/hero/components/` without services or repositories.
- **Global state library** (Redux, Zustand): rejected. There is no client state shared between pages.
- **Server-side rendering or static generation:** not now. If search ranking or link previews become a priority, prerender the routes as a separate decision.
- **CMS or database:** not now. Content changes rarely and has one editor. The repository layer keeps this a one-file change later.
- **A separate repository per data type:** merged into one `ProjectRepository`, because projects and case studies share the same key, the slug.

## Regenerating the hero poster

`src/assets/hero-illustration.webp` captures the scene at rest before the intro starts. Recapture it after changing the key layout, materials, legends, lighting, camera or backdrop. CSS applies the same sizing and edge mask to the poster and canvas; do not bake that mask into the image.

1. Run `pnpm dev` and open its served page in Chromium, not `index.html` from disk. Set DevTools device emulation to a 1440 × 900 viewport and DPR 2, and scroll to the top. Keep WebGL2 enabled. The reference stage is 627 CSS pixels, yielding a 1254 × 1254 image at DPR 2.
2. Run this in the DevTools console. It waits for Inter, creates a temporary scene using the production renderer, captures inside its first-frame callback before WebGL clears the drawing buffer, then disposes it after that frame. The PNG includes the white backdrop required for glass transmission.

```js
await (async () => {
  await document.fonts.load('600 40px "Inter"');
  const { createHeroScene } = await import("/src/features/hero/components/heroScene.ts");
  const stage = document.createElement("div");
  stage.style.cssText = "position:fixed;top:0;left:0;width:627px;height:627px;pointer-events:none";
  document.body.append(stage);
  const png = await new Promise((resolve) => {
    const scene = createHeroScene({
      stage,
      column: stage,
      onFirstFrame: () => {
        resolve(stage.querySelector("canvas").toDataURL("image/png"));
        queueMicrotask(() => {
          scene.dispose();
          stage.remove();
        });
      },
    });
  });
  const download = document.createElement("a");
  download.download = "hero-poster.png";
  download.href = png;
  download.click();
})();
```

3. Move the downloaded PNG to `.amp/in/orb-backup/hero-poster.png`. With ImageMagick, convert its white matte to smooth alpha and encode losslessly. This preserves its appearance over the white page without making the live WebGL backdrop transparent; lowering alpha quality causes blocky glows.

```sh
magick .amp/in/orb-backup/hero-poster.png \
  -alpha on -channel A -fx '1-min(r,min(g,b))' +channel \
  -channel RGB -fx 'a==0?0:(u-(1-a))/a' +channel \
  -define webp:lossless=true -define webp:alpha-quality=100 \
  .amp/in/orb-backup/hero-poster.webp
```

4. Inspect the candidate over white and dark backgrounds for halos and compare its framing with the live scene. Once it matches, copy it to `src/assets/hero-illustration.webp`, then check the loading crossfade and reduced-motion fallback at desktop widths.

## Regenerating the link preview image

`public/link-preview.jpg` is the `og:image` that LinkedIn (including the profile's Featured section), Slack and X show when someone shares the site. It repeats the hero copy, so update it when the hero changes, together with `og:title`, `og:description` and `og:image:alt` in `index.html`.

1. Lay it out as a 1200 × 630 HTML page using the site's tokens: white background with the peach, mint and sun glows; on the left, the 72px navbar portrait and the name at 34px semibold, the headline at 82px bold on two lines with "intuitive" in `--color-link`, and "Software engineer · UX/UI background" at 34px semibold; on the right, `src/assets/hero-illustration.webp` 400px wide with `mix-blend-mode: multiply` and a radial mask that fades its edges. Keep text inside the centre 1000 × 500, because LinkedIn crops the edges, and leave out the domain, which LinkedIn prints under the card.
2. Capture it in Chromium at a 1200 × 630 viewport and DPR 1, once Inter has loaded. Check it again at 300px wide, the size of a Featured card: the headline and the line under it must stay readable.
3. Encode it as a JPEG with no metadata: `magick capture.png -strip -quality 85 -sampling-factor 4:2:0 public/link-preview.jpg`. Avoid WebP, which some link-preview crawlers can't read.

Until production deploys a new path, Firebase's catch-all rewrite serves `index.html` there with status 200, and Cloudflare and LinkedIn can cache that. So share a new image only once `main` has deployed, then refresh the home page in LinkedIn's Post Inspector. Staging builds advertise the production image URL, like `og:url`.

## Known gaps and planned work

- **Content structure:** project data and case studies live in different files joined by slug. Planned: one file per project, with the case study part of the internal variant (`refactor/project-content`).
- **Images:** images are the bulk of every page load (about 1.8 MB on the landing page and up to 3.7 MB on a case study). Planned: import images instead of naming them in strings, convert them to modern formats at display size, and lazy-load them (`perf/images`).
- **CI triggers:** push and pull request events do not start the workflows in this repository, so CI is started manually until GitHub fixes it.
