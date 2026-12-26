# 9. Accessibility workarounds

- Status: Accepted
- Date: 2026-12-25

## Context

The site targets WCAG AA and works with VoiceOver, keyboard and Windows forced colours. Some of the markup looks redundant, such as `role="list"` on lists or `aria-disabled` instead of `disabled`, but it fixes a known gap in a browser or screen reader.

## Decisions

### `src/features/experience/components/ExperienceCard.tsx`

- ExperienceCard renders a visually hidden ', ' span between the organisation and role spans so screen readers announce 'Awaze, Software Engineer' rather than running the two names together, since the visual separation comes only from CSS layout.

### `src/features/experience/components/ExperienceLogos.tsx`

- Lists styled with list-style: none (ExperienceLogos' <ul className={styles.grid}>) carry an explicit role="list", because Safari drops list semantics from unbulleted lists and VoiceOver would stop announcing them as lists.

### `src/features/experience/components/ExperienceTimeline.tsx`

- The experience timeline <ol> has an explicit role="list" because Safari drops list semantics from lists styled with list-style: none.

### `src/features/experience/components/TimelineFilters.tsx`

- The timeline filter <ul aria-label="Show"> has an explicit role="list" because Safari drops list semantics from lists styled with list-style: none.

### `src/features/projects/components/CaseStudyHero.tsx`

- Unstyled lists (`list-style: none`) such as the tags in CaseStudyHero.tsx and ProjectRow.tsx and the diagram rows in StepVisual.tsx carry an explicit `role="list"`, because Safari/VoiceOver drops list semantics from lists without bullets.

### `src/features/projects/components/ProjectRow.module.css`

- On the dark project cards ProjectRow.module.css uses `--color-link-on-dark` for the focus ring instead of the page's `--color-focus`, which is too dark to see against the card.
- On phones (≤860px) ProjectRow.module.css makes the Show details button span the full row (`display: flex; width: 100%`) so the whole row is the tap target.

### `src/features/projects/components/ProjectRow.tsx`

- ProjectRow.tsx puts the text card before ProjectMedia in the DOM so keyboard users reach the details toggle and links before the video button; the CSS grid areas still show the image first on phones.
- Unstyled lists (`list-style: none`) such as the tags in CaseStudyHero.tsx and ProjectRow.tsx and the diagram rows in StepVisual.tsx carry an explicit `role="list"`, because Safari/VoiceOver drops list semantics from lists without bullets.

### `src/features/skills/components/SkillsSection.tsx`

- Each skills tag <ul> has an explicit role="list" because Safari drops list semantics from lists styled with list-style: none.

### `src/shared/components/Button.module.css`

- Because box-shadows disappear in forced colours mode, Button.module.css gives pill buttons a real ButtonText border, ButtonFace background and Highlight focus outline under @media (forced-colors: active).

### `src/shared/components/Button.test.tsx`

- Button marks disabled controls with aria-disabled and cancels their click instead of using the disabled attribute, so keyboard and screen reader users can still reach and hear them.

### `src/shared/components/Button.tsx`

- Button implements disabled by setting aria-disabled and an onClick that calls preventDefault, rather than the disabled attribute, so disabled links and buttons remain focusable.

### `src/shared/components/Footer.module.css`

- Footer links get 12px block padding for a touch target of at least 44px and an equal negative block margin so the larger hit area adds no visible space to the footer.

### `src/shared/components/Footer.tsx`

- Footer.tsx sets role="list" on its unstyled <ul> because Safari (VoiceOver) drops list semantics from lists with list-style: none (https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html); removing the seemingly redundant role loses the list announcement.

### `src/shared/components/Header.module.css`

- In forced colours mode the scrolled header capsule gets a CanvasText outline, not a border, because its box-shadow disappears there and an outline doesn't change the capsule's size.

### `src/shared/components/SectionHeading.tsx`

- SectionHeading puts its id on the h2 because each section's aria-labelledby points to it, giving the section its accessible name.
- SectionHeading renders the kicker as a paragraph rather than a heading so the document outline stays h1 → section h2 → card h3.

### `src/shared/styles/tokens.css`

- --btn-text-pad-y (12px) pads text-link buttons vertically so that, with --line-height-control, they have a 44px tall hit area; Button.module.css also uses it to place the underline.

## Consequences

Keep the explicit roles and focus rules listed here when you restyle these components. A new unstyled list needs `role="list"`, and a new dark surface needs its own focus ring colour.
