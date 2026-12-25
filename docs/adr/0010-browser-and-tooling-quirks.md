# 10. Browser, CSS and tooling quirks

- Status: Accepted
- Date: 2026-12-25

## Context

Some CSS and setup choices look wrong or redundant out of context: `isolation: isolate`, `overflow-x: clip`, zero-specificity selectors, `root: document` on observers. Each one avoids a specific browser behaviour or tooling limit.

## Decisions

### `jest.fileStub.cjs`

- jest.fileStub.cjs exports the string 'test-file-stub' as the module for image imports in Jest, because Jest cannot load image files; components under test receive that string as their image path.

### `src/features/projects/components/CaseStudyHero.module.css`

- CaseStudyHero.module.css sets `isolation: isolate` on `.hero` to create a stacking context, so the glow blobs behind the hero text stay behind the hero and not behind the whole page.

### `src/features/projects/components/ProjectMedia.module.css`

- ProjectMedia.module.css sets `isolation: isolate` on `.media` so the badge and video bar z-indexes are local to the image and cannot rise above the ProjectRow text card that overlaps it.

### `src/features/projects/components/ProjectRow.module.css`

- ProjectRow.module.css gives the project card a solid background with no backdrop-filter, because with backdrop-filter the cards were observed to flash black on load in Safari and Chrome.
- ProjectRow.module.css animates the Show details panel by transitioning `grid-template-rows` from 0fr to 1fr with a `min-height: 0; overflow: hidden` child, which opens it to its content's height without measuring in JavaScript.

### `src/features/projects/components/SelectedWork.module.css`

- SelectedWork.module.css makes the section an inline-size container so `--work-bleed` is measured with `100cqi`, which excludes a classic scrollbar unlike `100vw`, and uses `overflow-x: clip` rather than `hidden` so images can bleed past the content edge without creating a scroll container that would break sticky positioning.

### `src/shared/components/Main.module.css`

- Main.module.css sets overflow-x: clip on <main> so decorative glows that spill past the viewport edge never add horizontal scroll; clip rather than hidden avoids creating a scroll container.

### `src/shared/components/Navbar.module.css`

- Navbar.module.css wraps its generic focus-visible rule in :where(.nav a, .nav button) so it has zero specificity and Button's own focus ring (e.g. onDark colours) still applies inside the navbar.
- Navbar.module.css hides the connect Button with .actions .connect so its specificity beats Button.module.css's display: inline-flex regardless of module load order; removing the .actions qualifier makes the button reappear.

### `src/shared/hooks/useActiveSection.ts`

- IntersectionObservers that rely on rootMargin (useActiveSection, Header, useDemoVideo) pass root: document explicitly, because with the implicit root an observer inside a cross-origin iframe, such as a preview panel, measures against the top-level window and ignores rootMargin. useReveal still uses the implicit root.
- Without root: document, useActiveSection's spy line never registers when the site runs inside a cross-origin iframe, because rootMargin is ignored there.

## Consequences

Before removing one of these, check the behaviour it guards against in the browsers the site supports. A new IntersectionObserver with a rootMargin needs `root: document`.
