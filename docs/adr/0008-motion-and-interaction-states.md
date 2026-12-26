# 8. Motion and interaction states

- Status: Accepted
- Date: 2026-12-25

## Context

Controls respond to hover, press and focus, content fades up on scroll, and demo videos play on hover. Browsers apply `:active` inconsistently on touch and keyboard, and animated content must stay reachable by assistive technology and find in page.

## Decisions

### `src/features/experience/components/TimelineFilters.module.css`

- Pressed styles match both :active (pointer) and [data-pressed], which the global usePressFeedback hook sets during keyboard and touch presses, because :active alone does not cover keyboard activation and is unreliable on touch.

### `src/features/projects/components/ProjectMedia.module.css`

- Press styles come after hover styles in the same stylesheet (e.g. ProjectMedia.module.css `.playButton`) so a press wins over hover, and they match both `:active` and `[data-pressed]`, which usePressFeedback sets for keyboard and touch presses that `:active` misses.

### `src/features/projects/components/ProjectRow.module.css`

- Press styles come after hover styles in the same stylesheet (e.g. ProjectMedia.module.css `.playButton`) so a press wins over hover, and they match both `:active` and `[data-pressed]`, which usePressFeedback sets for keyboard and touch presses that `:active` misses.

### `src/index.css`

- scroll-reveal content is hidden only while html has .reveal-on, which useReveal adds when JavaScript runs, motion is allowed and something below the fold is waiting; hiding uses opacity and translate only so layout, screen readers, selection and find-in-page are unaffected. The transition is on [data-reveal="in"] rather than under .reveal-on, because useReveal removes .reveal-on as soon as the last element is revealed and that element must still fade.

### `src/shared/components/Button.module.css`

- In Button.module.css each variant only sets --button-* custom properties and shared state rules apply them; outlines are inset box-shadows rather than borders so no state changes the layout, and usePressFeedback sets [data-pressed] for touch and keyboard presses, capped at 150ms.
- Buttons with onDark use --color-on-band as their focus ring colour in Button.module.css, because the page's default dark focus colour would vanish on the dark contact band and project cards.
- The text Button variant draws its underline as an absolutely positioned ::after border across the whole link instead of text-decoration, so the line stays continuous under the arrow while the arrow nudges; it sits at the bottom of the text's line box, about 4px under the baseline.
- Hover styles across the shared components (Button, Navbar, Footer) are wrapped in @media (hover: hover), because on touch devices a tap otherwise leaves the hover state stuck.
- The navbar Button variant uses the longer --duration-state (300ms) only for its outlined-to-filled scroll switch; the hover rule in Button.module.css resets the duration to --duration-hover so hover stays as quick as on other buttons.
- Pressed styles in Button.module.css and Navbar.module.css use :active:not(:focus-visible) or [data-pressed], because native keyboard :active can last longer than the 150ms press cap; usePressFeedback's marker owns keyboard press feedback.
- The pressed-state rule in Button.module.css must stay after the hover rule so a press wins over hover; the pressed tone comes in over --duration-press and fades out over --duration-hover.

### `src/shared/components/Navbar.module.css`

- Navbar section links transition only colour, not font-weight, because animating the weight would change the text width during the transition; PillLabel reserves the semibold width separately.

### `src/shared/components/PillLabel.module.css`

- PillLabel stacks the visible label and an invisible semibold copy in one grid cell (inline-grid, grid-area: 1 / 1), so the label is always as wide as its semibold version and neighbouring items don't move when it becomes active.

### `src/shared/components/PillLabel.tsx`

- PillLabel renders an invisible, aria-hidden semibold copy of its text to reserve the active width, so switching a navbar or filter item to semibold doesn't move neighbouring items.

### `src/shared/hooks/useCursorParallax.ts`

- useCursorParallax only sets --cursor-x/--cursor-y (from -0.5 to 0.5, once per animation frame) and data-cursor on the element; children turn them into offsets and the easing back to 0 in CSS, and touch devices and reduced-motion users get no parallax.

### `src/shared/hooks/useDemoVideo.ts`

- useDemoVideo sets a demo clip's src only once it comes within one viewport of the screen, pauses it whenever it leaves the screen, and plays it on mouse hover only when reduced motion and Save-Data are off; the play button works regardless.
- useDemoVideo swallows rejections from video.play(), because a rejection only means the browser refused playback (for example before any user interaction) and there is nothing to recover.
- In useDemoVideo, moving the mouse away only pauses a clip that hover started; a clip started with the play button keeps playing.

### `src/shared/hooks/usePressFeedback.ts`

- usePressFeedback caps keyboard press feedback at 150ms (PRESS_LIMIT_MS), so holding Enter or Space can't leave a control looking squished after it has activated.
- usePressFeedback marks touched buttons and links with data-pressed because browsers vary in when they apply :active on touch, so press styling can't rely on :active alone.
- usePressFeedback registers a document-level touchstart listener partly because iOS Safari only applies native :active styles when a touch listener is present.

### `src/shared/hooks/useReveal.ts`

- useReveal shares one module-level IntersectionObserver and one set of focusin/hashchange listeners for the whole page, attached only while some element is still waiting to reveal, instead of one observer per element.
- useReveal ends in one of two states: "in", which index.css animates, and "shown", which has no transition or animation, so focus and jumps reveal an element fully at once.
- revealAboveFold in useReveal.ts immediately shows everything at or above the reveal line, including elements still fading in, and runs after every programmatic scroll and hashchange so a jump never lands on a half-faded section.
- useReveal's observer also reveals an element (instantly) when it reports not intersecting with its bottom above the viewport, because an instant scroll can carry an element past the viewport without it ever intersecting.
- useReveal takes an `enabled` argument instead of being called conditionally, because hooks must run on every render; with `enabled` false it marks nothing and observes nothing, and turning it off removes a pending "waiting" state. SectionHeading passes its `reveal` prop through it.
- useReveal keeps content visible unless JavaScript runs, motion is allowed and the element starts below the reveal line, and hides only with opacity, so screen readers, selection and find in page still reach unrevealed content.

## Consequences

Write pressed styles after hover styles and match both `:active` and `[data-pressed]`. Hide revealed content only with opacity, and keep durations on the tokens so reduced motion turns them off.
