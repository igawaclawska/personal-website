# 7. Header capsule and navbar

- Status: Accepted
- Date: 2026-12-25

## Context

The header is a floating capsule over the page that changes surface on scroll and holds the navbar, a call to action and, below 1024px, a menu. It must not re-render the page on scroll, flicker at the threshold, or lose contrast over dark sections.

## Decisions

### `src/shared/components/Button.module.css`

- The navbar Button variant is restyled by a :global([data-scrolled="true"]) selector set by Header.tsx, so it turns from an outlined button into a small primary without a drop shadow on scroll without any React re-render.

### `src/shared/components/Button.tsx`

- Button's "navbar" variant looks like the secondary button at the top of the page and becomes a small primary once Header.tsx sets data-scrolled, driven purely by CSS.

### `src/shared/components/Header.module.css`

- The header capsule in Header.module.css changes only background colour, shadow and backdrop blur between its states so it never moves or resizes, and transitions backdrop-filter together with the colour because toggling the blur in one frame looks like a jump.
- Only the header capsule itself uses backdrop-filter in Header.module.css; nothing nested inside it blurs, because nested backdrop filters are slow and render badly in Safari.
- The glass header turns solid white wherever its text could lose contrast or the blur can't render: over sections marked data-header-theme="dark", in browsers without backdrop-filter, and with prefers-reduced-transparency.

### `src/shared/components/Header.tsx`

- Header.tsx uses two thresholds: the capsule turns scrolled past 8px but only returns to transparent at 2px or less, so trackpad jitter around one threshold can't make it flicker.
- The gap between Header.tsx's SCROLLED_AFTER_PX (8) and TOP_AT_PX (2) is intentional hysteresis against trackpad wobble.
- Header.tsx writes its scroll state to data-scrolled and data-over-dark attributes on the header element instead of React state, so scrolling never re-renders the page; CSS (including Button's navbar variant) reads those attributes.

### `src/shared/components/Navbar.module.css`

- The compact menu in Navbar.module.css fades and lifts towards the menu button when closing, and Navbar.tsx sets the hidden attribute only after that CSS transition has finished, reading its duration from the computed style.
- Navbar.module.css uses @starting-style for the open menu because the panel is display: none (hidden) until it opens, so the opening transition needs an explicit closed-looking start state.
- Below 480px Navbar.module.css hides the "Let's connect" button because the brand, button and menu button don't fit in one row; Contact remains reachable from the compact menu.

### `src/shared/components/Navbar.tsx`

- Navbar.tsx derives the menu's hide delay from the element's computed transition-duration (longestTransitionMs) instead of hard-coding it, so it follows the duration tokens and is 0 when reduced motion sets them to 0.
- Navbar.tsx keeps a separate menuHidden state so the menu panel leaves the accessibility tree (hidden) only after its closing animation has finished, rather than the moment menuOpen turns false.

### `src/shared/components/SlidingCap.module.css`

- SlidingCap.module.css transitions only opacity while the cap is hidden, so it fades in at its target and never slides in from or out to its last position; useSlidingCap forces a layout before showing it for the same reason.

### `src/shared/components/SlidingCap.tsx`

- SlidingCap is the peach pill behind the active item of a group; every item it slides under must sit above it with z-index: var(--z-raised), as Navbar's section links and TimelineFilters' buttons do.

### `src/shared/hooks/useSlidingCap.ts`

- useSlidingCap positions a SlidingCap from the active item's offsetLeft, offsetTop, offsetWidth and offsetHeight, so the cap and its items must share the same positioned parent; the cap fades out when no item is active.
- useSlidingCap forces a reflow (getBoundingClientRect) after positioning a hidden cap, so the position is committed before it becomes visible and it fades in at its target instead of sliding there.

## Consequences

Keep scroll state in data attributes, not React state, and keep the capsule's size fixed between states. Items under a SlidingCap must share its offset parent and sit above it.
