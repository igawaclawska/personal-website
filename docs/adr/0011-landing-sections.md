# 11. Landing page sections

- Status: Accepted
- Date: 2026-12-25

## Context

The landing page sections share decoration and layering: soft glows behind the logo strip, a contact band that overlaps the footer, an availability pill, and a filterable timeline. Each relies on stacking and spacing rules in a neighbouring component.

## Decisions

### `src/features/contact/components/ContactBand.module.css`

- ContactBand's .band uses overflow: clip, not overflow: hidden, because hidden creates a scroll container and the decoration's scroll-driven view() timeline would then track the band rather than the page scroll.
- In ContactBand.module.css, .band[data-cursor] .shape sets transition: none so the shapes follow the cursor immediately while it moves; the var(--duration-slow) eased transition only animates their return to rest after the pointer leaves.
- The contact band's scroll parallax (@keyframes bandDeco on .decoration, driven by animation-timeline: view()) animates the individual translate property, not transform, so it adds to the cursor-parallax transform on the shapes instead of overriding it.

### `src/features/experience/components/ExperienceLogos.module.css`

- Sections that host the shared Glow component, such as ExperienceLogos' .section, set position: relative and isolation: isolate so the glow's z-index: -1 layer paints behind the section's own content and not behind the page background.
- The ExperienceLogos heading lines (and the card borders) use the near-white --color-card-rim, which is only visible against the Glow behind the section; if the glow is removed, those lines and borders need a different colour.
- In ExperienceLogos.module.css the peach and mint glow blobs are centred about one sixth in from each side (left: 17% and 83%) rather than near the middle, so the outermost logo cards also sit on colour.
- On phones the ExperienceLogos glow is a single box with a negative inset and three radial gradients, masked with intersecting linear gradients on both axes so the colour fades out at the box edges instead of ending in a straight line.

### `src/features/experience/components/ExperienceTimeline.module.css`

- Experience timeline rows fade up only after a filter change, all at once without a stagger (.timeline[data-animate] .entry), and never on scroll or on first render; the animation is skipped with prefers-reduced-motion.

### `src/features/experience/components/ExperienceTimeline.tsx`

- ExperienceTimeline counts filter changes in state and uses the count as the timeline <ol>'s key, so each change remounts the rows and replays their CSS fade; data-animate is set only when the count is above 0, so nothing animates on the first render.

### `src/features/experience/components/TimelineFilters.module.css`

- The timeline filter buttons transition only colour (and scale for press feedback), never font-weight, because an animated weight change would change the label's width mid-transition and jostle the capsule and its sliding pill.
- Below 640px the timeline filter capsule uses --radius-card instead of --radius-pill, because the buttons wrap onto two lines there and a full pill radius would pinch the taller capsule.

### `src/features/experience/types.ts`

- TimelineKind keeps 'teaching' separate from 'work' so each row's label reads 'Teaching', while the ExperienceTimeline FILTERS group both under 'Work and teaching'.

### `src/features/skills/components/SkillsSection.tsx`

- Skill tags are plain labels: they don't link or filter, and nothing in the list is focusable. A skill is therefore a plain string in `SkillGroup.skills`; give it an object type only when a second field, such as related projects, comes with a feature that uses it.

### `src/shared/components/AsideSection.tsx`

- Experience and Skills both render through AsideSection, which owns the section element, its aria-labelledby heading and the two-column desktop layout, so their heading columns and content columns line up by construction; each feature passes the section id the navbar targets, ExperienceTimeline adds its filters after the heading (`afterHeading`) and lays out its intro with `introClassName`.

### `src/shared/components/AvailabilityPill.module.css`

- AvailabilityPill.module.css makes .availability a block-level flex box with width: max-content, so no inline line box adds space under it, and leaves its placement (centred or at the start) and outer spacing to the layout that contains it.
- AvailabilityPill.module.css gives .availability less padding on the left (10px) than on the right (14px) on purpose, because the status dot already gives the left side visual weight.
- The availability dot in AvailabilityPill.module.css is static by design with no pulse animation, and its ring is a box-shadow rather than a border or padding so it never changes the pill's size.
- At 520px and below, AvailabilityPill shows the short text on one line and hides the long text with the sr-only clip technique rather than display: none, so screen readers always read the long text.

### `src/shared/components/AvailabilityPill.tsx`

- AvailabilityPill's text prop is the one screen readers read at every width and is visible above 520px; shortText is aria-hidden and only shown on narrow screens.
- AvailabilityPill takes a separate shortText so the pill never wraps on narrow screens; the short copy is visual only.
- AvailabilityPill renders a static status label as a <p>, deliberately not a link or focusable control.

### `src/shared/components/Footer.module.css`

- Footer.module.css paints the footer's dark background on a ::before layer behind the content instead of on the footer itself, so on pages with the contact band (home and case studies) the background can start behind the band.
- With underBand, Footer.module.css pulls the footer background up by clamp(-200px, -14vw, -120px) behind the contact band; ContactBand.module.css's z-index: var(--z-raised) keeps the band floating above it, so the two values must change together.

### `src/shared/components/Glow.module.css`

- Glow.module.css draws the glow blobs as radial gradients with stops spaced by --falloff (70px) instead of filter: blur(70px), because Safari has been seen to briefly paint a blurred element as a square around the section; the stops approximate the blur exactly horizontally and slightly short vertically on wide blobs.

### `src/shared/components/Glow.tsx`

- Glow takes peach, mint and sun as class names from the caller's CSS module that position and size each blob, so each section places its glow in its own CSS (including responsive variants) rather than through numeric props.
- Glow is absolutely positioned with z-index: -1, so its parent must have position: relative and isolation: isolate; otherwise the glow sits behind the page instead of behind the section's content.
- Glow's parent needs isolation: isolate so the glow's z-index: -1 stacks behind that section's content and not behind the whole page.

## Consequences

A section that hosts `Glow` needs `position: relative` and `isolation: isolate`. Changing the contact band's height or margin means checking the footer's `underBand` pull-up.
