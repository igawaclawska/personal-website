# 6. In-page navigation, scroll spy and scroll restoration

- Status: Accepted
- Date: 2026-12-25

## Context

The site is a single-page app with in-page sections, links from other pages to those sections, and back and forward navigation. Browsers handle each of these differently, and React Router's BrowserRouter restores no scroll position.

## Decisions

### `src/features/contact/components/ContactBand.tsx`

- Header links to Contact and Let's connect scroll to the ContactBand and move focus to its heading, so the heading keeps its id and tabIndex={-1}.

### `src/features/experience/components/ExperienceTimeline.tsx`

- Landing page sections such as ExperienceTimeline (<section id="experience">, rendered by AsideSection with the id ExperienceTimeline passes) carry ids that must match the navbar's SECTIONS in useActiveSection; scrollToSection scrolls to the section and focuses its h2, which SectionHeading renders with tabIndex={-1}.

### `src/index.css`

- h1/h2 with tabindex="-1" receive focus from in-page links so screen readers and the next Tab start there, and `:is(h1, h2)[tabindex="-1"]:focus` hides their outline because they are not controls and Safari matches :focus-visible on them even after a mouse click.

### `src/pages/LandingPage.tsx`

- LandingPage stops its repeated hash re-scroll on wheel, touchmove, keydown and also pointerdown, so a nav link chosen while the page is still loading is not undone by a late re-scroll to the original hash.
- Scroll position on arrival at the landing page has one owner at a time: useScrollRestoration restores the saved position on back/forward and reload (isRestoringScroll), while LandingPage scrolls to the section for every other arrival at "/#id", namely links from other pages and loading that address directly.
- LandingPage handles hash arrivals from links on other pages and from directly loading "/#id"; back/forward and reload arrivals are left to useScrollRestoration.
- When LandingPage owns a hash arrival it scrolls to the section after the first paint and again on document.fonts.ready, on each pending image load and when the projects status changes, because those shift the layout; it stops re-scrolling as soon as the user scrolls, presses a key or clicks.
- LandingPage's hash re-scroll loop ends at the first user scroll, key press or click (USER_SCROLL_EVENTS), so it never fights the user.
- In-page links on the landing page (goToSection) prevent the default jump, replace rather than push the URL hash with history.replaceState so section jumps don't add history entries, and call scrollToSection, which smooth-scrolls and focuses the section heading.

### `src/shared/components/AsideSection.module.css`

- AsideSection (Experience and Skills) sets scroll-margin-top: calc(var(--header-offset) - var(--space-section)) because its top padding is the gap above it, so a navbar jump scrolls the heading, not the empty padding, to just below the sticky header.

### `src/shared/components/Navbar.tsx`

- In-page section jumps in Navbar.tsx update the hash with history.replaceState rather than pushState, so jumping between sections doesn't fill the back button history.
- When a section link is chosen from the mobile menu, Navbar closes the menu first and starts the scroll on the next animation frame, once the layout without the menu is stable.

### `src/shared/components/SectionHeading.tsx`

- Section headings carry tabIndex={-1} because scrollToSection moves focus to the target section's h1 or h2 after an in-page jump, so keyboard and screen reader users land where the page scrolled.

### `src/shared/hooks/useActiveSection.ts`

- The scroll-spy in useActiveSection.ts marks the last present section active when the page is scrolled to the bottom, because a short last section (Contact) may never reach the 45% spy line.
- useActiveSection follows manual scrolling with a scroll-spy on the home page, marks a clicked target immediately and pauses the spy until that scroll ends, and returns "work" (Projects) on every other route because all other routes are case studies.
- useActiveSection locks the scroll-spy (lockedRef) while a clicked link's scroll runs, so the navbar pill doesn't step through the intermediate sections on the way.
- useActiveSection combines an IntersectionObserver (for crossing the spy line) with a passive scroll listener that only reacts when the at-bottom state flips, because reaching the bottom of the page changes no intersection.
- useActiveSection cancels a still-running smooth scroll when the page unmounts, so it cannot carry on on the next page.
- useActiveSection.select marks the clicked section as current immediately, so the nav pill leads and the page follows, and pauses the scroll spy until the scroll reports its end. A later click replaces the running scroll, so the last click wins.

### `src/shared/hooks/useScrollRestoration.ts`

- useScrollRestoration treats the stored scroll positions in sessionStorage as untrusted: it parses them into unknown, keeps only entries with finite numbers in a Map, and falls back to an empty Map on any error, so a bad value can't break page loads in the tab.
- The defensive parse in useScrollRestoration.ts's readPositions exists because sessionStorage is outside the app's control and one corrupt value must not break every page load in the tab.
- useScrollRestoration tracks whether any popstate has fired, because before the first one React Router's POP navigation type only means the page the document loaded with, not a back/forward traversal; restoring then depends on the Navigation Timing type (reload or back_forward).
- useScrollRestoration implements scroll restoration for BrowserRouter, which has no <ScrollRestoration>, and sets history.scrollRestoration = "manual" because Chrome's native restoration jumps to the section when going back to a URL such as "/#work"; pages handle "/#id" arrivals themselves.
- useScrollRestoration ignores sessionStorage write failures (storage full or blocked); the only effect is that the next visit starts at the top, as without restoration.
- Every page calls useScrollRestoration with `ready`, which turns true once its data has loaded (LandingPage: the project list; ProjectPage: the case study). The hook reads the saved position when the route changes and scrolls to it once, when the page is ready, because a page that is still loading is too short to reach the position and the browser would cap it. Images and videos reserve their space with width and height or `aspect-ratio`, so loading them doesn't move the page afterwards. A new page must pass its own `ready` or its back/forward position isn't restored.
- On a reload, useScrollRestoration waits for `document.fonts.ready` when web fonts are still loading, because swapping in Inter rewraps text and changes the page height. In-app back and forward never wait, since the fonts are already loaded.
- A wheel, touch or key scroll before the page is ready cancels the pending restore, so a slow load never pulls the user back.

### `src/shared/utils/scrollToSection.ts`

- scrollPage scales the scroll duration with distance (300ms + 0.25ms per px, clamped between 450ms and 900ms) so short hops stay snappy and long jumps never drag.
- scrollPage animates page scrolls with its own requestAnimationFrame loop instead of scrollTo({ behavior: "smooth" }), whose speed varies by browser and can't be tuned; it re-reads the target every frame so it can move while images load, jumps when reduced motion is on, stops at once on wheel, touch, scroll keys or a scrollbar press, and a new scroll replaces the running one without calling its onEnd.
- scrollToSection lands a section where its scroll-margin-top (the sticky header offset) puts it, matching a native anchor jump, and then moves focus to the section's h1 or h2 without scrolling.

## Consequences

Each arrival has one owner: `useScrollRestoration` for back, forward and reload, and `LandingPage` for hash arrivals. Section ids must match `SECTIONS` in `useActiveSection`, and every in-page jump goes through `scrollToSection` so it lands and focuses the same way.
