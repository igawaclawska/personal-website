# AGENTS.md

Guidance for coding agents working in this repository. Instructions from the user in a conversation take precedence over this file.

## Project

Iga Waclawska's personal portfolio, live at https://igawaclawska.com. It is a client-side React single-page app built with Vite. There is no backend: content is TypeScript bundled at build time, and Firebase Hosting serves the static `dist/` folder behind Cloudflare.

## Stack

- React 19, TypeScript (strict), React Router 7, Vite 6
- CSS Modules (`*.module.css`); design tokens in `src/shared/styles/tokens.css`; global styles in `src/index.css`
- Jest with Testing Library (`@testing-library/react`, `user-event`, `jest-dom`), run through babel-jest
- pnpm 12, pinned by `packageManager` in `package.json`; Node 24 in CI
- `yet-another-react-lightbox` for image zoom on project pages

## Commands

- `pnpm install --frozen-lockfile`: install exactly what the lockfile says
- `pnpm dev`: dev server
- `pnpm test`: Jest
- `pnpm run lint`: ESLint, including the import-direction rule and the comment ban
- `pnpm run build`: type check and production build; `pnpm run build --mode staging` builds staging, which sets `noindex` in the robots meta tag
- `pnpm audit --audit-level high`: CI fails on high-severity advisories. Two moderate advisories in Jest's dependencies are known and have no fix.

Before reporting a change as done, run lint, tests and the production build. Together they match the CI build job.

## Architecture

`ARCHITECTURE.md` describes the design and the reasons behind it. The rules:

```text
src/
  app/          App shell: router, ErrorBoundary
  pages/        One component per route; composes UI and calls feature hooks
  features/
    projects/
      types.ts        Domain types
      hooks/          React state for pages (useProjects, useProjectPage)
      services/       Only where there is real logic (getProjectPage)
      repositories/   ProjectRepository interface, implementation, index.ts
      data/           Content
      components/     Feature UI (SelectedWork, ProjectRow)
  shared/       Generic components, hooks and utils; knows nothing about features
  assets/       Images imported by the bundle
```

- Imports point one way: app → pages → features → shared. ESLint enforces this with `no-restricted-imports`; when it fails, move the code or the import instead of disabling the rule.
- Inside a feature, calls go hooks → services → repositories → data. Every layer may import `types.ts`.
- A feature whose content is static and needs no loading state, such as `experience` and `skills`, has only `data/` and `components/`, and its components import `data/` directly. Give it hooks and a repository when its data can load or fail.
- Choose the repository implementation only in `repositories/index.ts`. Hooks import `projectRepository` from there, and services depend on the `ProjectRepository` type, never on a concrete implementation.
- Hooks may call the repository directly. Add a service only when it holds a rule, such as validating, combining or sorting; a function that only forwards a call is not a service.
- Pages and components render and keep UI state. Decisions about data live in services or in the types.
- `Project` is a discriminated union on `kind`: `"internal"` with a `slug`, `"external"` with a `url`. Narrow on `kind`, and add fields to the variant that uses them instead of adding optional fields to both.
- A new feature gets its own `features/<name>/` folder with the same shape, containing only the subfolders it needs.

## Content

- Project cards live in `src/features/projects/data/projects.ts`, typed as `Project[]` so TypeScript checks every entry. The home page shows `name`, `role · organisation`, the one-sentence `summary`, the first five `technologies` and, behind "Show details", the `details` bullets (leave `details` empty to hide the button). `description` and `title` belong to the case-study page. An optional `video` replaces the image with a muted demo clip.
- The Experience timeline lives in `src/features/experience/data/timeline.ts`, in any order: `newestFirst` sorts it with current roles on top, then by `datetime`, newest first. A year-only `datetime` goes above year-and-month ones from the same year. Mark a role Iga still holds with `current: true`.
- Case studies live in typed TypeScript files such as `data/zeeguuCaseStudy.ts`, typed as `CaseStudy`, and are registered by slug in `data/projectDetails.ts`. An internal project needs both, or its page shows "Project not found".
- Card images live in `src/assets/` and are referenced by file name through `getAssetUrl`. Case-study images live in `public/` and are referenced by path.

## Code style

- Do not use `any`, `as`, `@ts-ignore` or `eslint-disable` to silence an error; fix the type, or ask. The `eslint-disable` directive in `useAsync.ts` is a known exception.
- Use `type` over `interface`, and plain functions and objects over classes. React error boundaries are the exception, because React requires a class.
- Style with a CSS Module next to the component. Use the tokens in `src/shared/styles/tokens.css` for colours, font sizes and weights, line heights, spacing, radii, shadows, border widths, durations, z-index and the content width, instead of raw values.
- Pick a colour token by the job `docs/adr/0002-design-tokens.md` names for it: `--color-link` for link text (it meets AA contrast), `--color-text-accent` for accent text that isn't a link, `--color-accent` only for decoration, large text and icons, `--color-primary` for the main button, `--color-heading` and `--color-text-muted` for text.
- Use the duration tokens for transitions; `tokens.css` sets them to 0 when the user prefers reduced motion.
- When a design needs a value that has no token, add the token first. Name it by its role (`--color-surface-alt`), not by its value (`--grey-96`).
- Put every section's content in the global `.container` class from `src/index.css` (max 1200px including the `--page-gutter` padding, so content is at most 1120px). Don't give sections their own max-width or side padding; backgrounds and glows may go full bleed. One exception: the case study hero image is wider than the content, up to `--case-wide-max-width` (1360px), with the same `--page-gutter`. The navbar capsule (`--nav-max-width`, `--nav-inset`) sits 20px outside that content edge.
- Breakpoints can't be tokens, because `var()` doesn't work in media queries. Reuse the breakpoints listed in `docs/adr/0002-design-tokens.md`.

### Naming

- Files: PascalCase for components (`ProjectRow.tsx`), camelCase for hooks, services, utils and data (`useProjects.ts`, `getProjectPage.ts`, `projects.ts`). Directories are lowercase.
- Hooks are named `use<Thing>`. Services start with a verb (`getProjectPage`).
- Repository types are named `<Entity>Repository`, and implementations `<source><Entity>Repository`, such as `staticProjectRepository` or a later `apiProjectRepository`.

### Components

- One component per file, as a function component with a default export. Hooks and services use named exports.
- Name the props type `Props`. (`Heading` still uses `HeadingProps`.)
- Inside a component, order code as: hooks, derived values, event handlers, then the returned JSX.
- When the same markup appears twice, extract it into a component: into `features/<name>/components/` if it belongs to the feature, otherwise into `shared/components/`.
- Split a component that grows past about 200 lines, and a hook past about 100 lines.

### Comments

- Code has no comments; `pnpm run lint` fails on any comment in TypeScript, JavaScript or CSS except tool directives (`eslint-disable*`, `/// <reference />`).
- Try a clearer name, an extracted function or a narrower type first.
- Record a reason the code cannot show, such as a browser quirk, an ordering requirement or a trade-off, in the ADR for its subject in `docs/adr/` (index in `docs/adr/README.md`). Search that folder for a file name before changing the file, and update the ADR in the same change.
- When a shortcut needs explaining, fix it or file an issue for it instead.
- `eslint-suppressions.json` grandfathers older comments by count per file. When you delete one, run `pnpm exec eslint . --prune-suppressions`. Never add to it with `--suppress-all` or `--suppress-rule`. The `delete-comment` skill in `.agents/skills/` runs a full cleanup.

## Accessibility

- Use semantic elements: `button` for actions, `a` or `Link` for navigation, and headings in order.
- Every interactive element is reachable by keyboard, has a visible focus style and has an accessible name.
- Give images alt text that describes what they show; decorative images get `alt=""`.
- Keep text contrast at 4.5:1 or more. Respect `prefers-reduced-motion` in new animations and smooth scrolling.

## Tests

- Test what the user sees: query by role, label or text, not by test ID or class name.
- Tests never touch the network. Service tests pass an in-memory object that implements `ProjectRepository`; hook and page tests mock the `repositories` module or the hook, as the existing tests do.
- Do not mock React Router or `useAsync`. Render routes inside `MemoryRouter`, and let `useAsync` run.
- When the same test object appears in more than one test file, build it with a factory such as `makeProject(overrides)` instead of copying it, and change only the fields the test is about.
- Hook, service and page tests go in a `__tests__/` folder next to the code. Shared component tests sit next to the component as `Name.test.tsx`.
- A bug fix comes with a test that fails without the fix.

## Security

The site is static, so the risks are in the browser: injected markup, unsafe links and data the app does not control.

- Render content as React text. Do not use `dangerouslySetInnerHTML`, `innerHTML`, `insertAdjacentHTML`, `eval` or `new Function`.
- Every link with `target="_blank"` has `rel="noopener noreferrer"` and a screen-reader hint "(opens in a new tab)".
- `href` and `src` values come from constants in the code or content files: `https:` URLs or same-origin paths, never `javascript:` or a value built from the URL, the hash or storage.
- Treat the URL (hash, params, query) and `sessionStorage`/`localStorage` as untrusted: parse into `unknown`, check the shape before use, and fall back to a default instead of throwing. Use a `Map`, not a plain object, for keys from outside, so `__proto__` or `constructor` can't match a prototype member.
- Do not add third-party scripts, embeds, analytics or new external origins without asking first.
- No secrets in the repository. The site has no backend, so anything in the bundle or in `VITE_*` variables is public.

## Dependencies and supply chain

- `pnpm-workspace.yaml` sets `minimumReleaseAge: 1440`, `trustPolicy: no-downgrade` and an `allowBuilds` list. Keep them. If an install fails because of them, report it instead of loosening them or adding exceptions.
- Use pnpm only. npm or yarn would create a second lockfile.
- Commit `pnpm-lock.yaml` with every dependency change, because CI installs with `--frozen-lockfile`.
- Dependabot opens weekly update pull requests against `development`.

## Branches, CI and deploys

- Branch from `development` and open pull requests into `development`. `development` deploys to staging and `main` to production; `development` reaches `main` through a pull request.
- Name branches `type/short-description`, for example `fix/og-meta-tags` or `refactor/project-content`. Commit messages use the same types as prefixes: `feat:`, `fix:`, `refactor:`, `chore:`, `ci:`, `docs:`.
- Push and pull_request events do not start this repository's workflows (an open GitHub issue). CI runs only when someone starts it manually, so do not wait for pull request checks; run the CI steps locally instead.
- Deploys authenticate to Google Cloud with OIDC (Workload Identity Federation) through the `production` and `staging` GitHub Environments. Never add long-lived tokens or service account keys as secrets.
- Pin every GitHub Action to a full commit SHA, with the version in a comment.
- `firebase.json` sends security headers on every path (`nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`). Keep them, and check a header change on staging before it reaches `main`.

## Ask first

- Committing, pushing or merging, unless the user asked for it in this conversation
- Starting a workflow or a deploy
- Changing `.github/`, `firebase.json`, `.firebaserc`, `.env.*`, `pnpm-workspace.yaml` or the `packageManager` field
- Adding, removing or major-upgrading a dependency
- Adding a top-level folder, a new layer or a new state-management approach
