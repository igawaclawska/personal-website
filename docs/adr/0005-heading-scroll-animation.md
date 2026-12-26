# 5. What I bring heading scroll animation

- Status: Accepted
- Date: 2026-12-25

## Context

The What I bring heading pins and plays a scroll-linked animation on screens 761px and wider without reduced motion. The animation reads layout from the static heading and must never leave the heading hidden or break anchor jumps to #about.

## Decisions

### `src/features/about/components/AboutSection.module.css`

- AboutSection.module.css sets `text-wrap: wrap` on the What I bring h2, overriding SectionHeading's `text-wrap: balance`, because the title's phrases are `white-space: nowrap` and must break only between phrases; balancing would move those breaks and change the static layout the scroll animation measures.
- The What I bring heading animation in AboutSection.module.css is driven only by custom properties that useHeadingScrollAnimation writes, and it animates only transform and opacity so scrolling never triggers layout. Without the `.enabled` class the stage and sticky wrappers have no effect, so narrow screens, reduced motion and no-JS keep the static heading.
- In AboutSection.module.css the animated h2 gets `position: relative` so it is the offsetParent of its phrase spans; useHeadingScrollAnimation reads the phrases' offsetLeft/offsetTop and headingTimeline's PhraseBox therefore measures from the h2's top-left corner.
- The heading phrases in AboutSection.module.css become `display: inline-block` while animated because CSS transforms do not apply to inline boxes; inline-block (not block or flex) keeps the `{" "}` text spaces between the phrase spans in AboutSection.tsx.

### `src/features/about/components/AboutSection.tsx`

- AboutSection passes `reveal={!enabled}` to SectionHeading, so the generic scroll reveal (useReveal) is off while the scroll animation runs: the animation fades the heading's phrases and intro itself, and the reveal would hide the heading a second time.

### `src/features/about/components/headingTimeline.ts`

- The constants in headingTimeline.ts (TIMELINE_START, PHRASE_STAGGER, SHRINK_START, TEXT_START…) are positions in pin progress, where 0 is when the heading pins and 1 when it releases; LINE_SWAP and LINE_SWAP_FADE are instead fractions of the shrink.
- headingTimeline.ts starts the first phrase before the pin (`TIMELINE_START = -0.24`) so the reader never scrolls into an empty, pinned screen; useHeadingScrollAnimation clamps progress to that negative start.
- In headingTimeline.ts the line swap happens at 60% of the shrink (`LINE_SWAP = 0.6`), when the heading is small enough for its static lines to fit the container, and the swap fade (`LINE_SWAP_FADE = 0.3`) finishes before the intro paragraph fades in.
- headingTimeline.ts `PhraseBox` is in pixels relative to the h2's top-left corner (offsetLeft/offsetTop), which only holds because AboutSection.module.css makes the animated h2 `position: relative`.
- headingTimeline.ts `wrappedOffsets` re-wraps the phrases into the width that text at the start scale would have, so even a heading that fits on one static line starts the animation as large, wrapped lines; when the static heading already wraps the same way, every offset is 0.
- In headingTimeline.ts (`lineSwapOpacity`) a phrase that changes lines between the start layout and the static heading fades out on its start line and back in on its static line instead of sliding, because sliding would cross the other phrases and, while the heading is still large, run past the container.

### `src/features/about/components/useHeadingScrollAnimation.ts`

- useHeadingScrollAnimation.ts disables the pinned animation when the heading is already on screen at the top of the page (useOnScreenAtTop), because in a tall window the animation would keep the heading hidden until the first scroll and leave a blank band.
- useHeadingScrollAnimation.ts uses useLayoutEffect, not useEffect, so the tall pinned stage exists before the first paint and before hash scrolls and scroll restoration position the page, since the stage height moves every section below What I bring.
- While the What I bring animation runs, useHeadingScrollAnimation gives #about a negative scroll-margin-top so anchor jumps (scrollToSection and a native #about) land past the pinned run, with the heading where a jump to the static section would put it. On short screens the pin releases above that spot, so jumps land where it releases.

## Consequences

Change the timeline only through `headingTimeline.ts` and keep the CSS animating only transform and opacity. Anything that changes the heading's markup or styles has to keep `position: relative` on the h2 and inline-block phrases while animated.
