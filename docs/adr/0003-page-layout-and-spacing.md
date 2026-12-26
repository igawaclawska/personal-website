# 3. Page layout and spacing

- Status: Accepted
- Date: 2026-12-25

## Context

Every landing page and case study section shares one content width and one vertical rhythm. Gaps used to double up when two neighbouring sections both added space, and anchor jumps landed on padding instead of headings.

## Decisions

### `src/features/contact/components/ContactBand.module.css`

- ContactBand's .wrapper uses display: flow-root so the band's margin-top (the whole gap above it) stays inside the wrapper instead of collapsing through it into the page flow.
- The contact band sits inside the page .container (not full bleed) and is raised with z-index: var(--z-raised) above the footer's dark background, which starts behind it (Footer underBand). Its margin-top: var(--space-section) is the whole gap above it, so the section before it (SkillsSection) adds no bottom spacing.

### `src/features/experience/components/ExperienceLogos.module.css`

- ExperienceLogos' .section has margin-block: 0 because each vertical gap on the landing page has one owner: the hero's padding-bottom (--hero-actions-to-next) is the gap above the logo strip and the next section's padding-top is the gap below.

### `src/features/projects/components/CaseStudy.module.css`

- Sections own only the space above them (`padding-top: var(--space-section)`), on the home page and in CaseStudy.module.css alike, so spacing between sections never doubles up and the last section's following content controls its own gap.

### `src/features/projects/components/SelectedWork.module.css`

- SelectedWork.module.css sets `scroll-margin-top: calc(var(--header-offset) - var(--space-section))` because the section's top padding is the gap above it; a navbar jump to #work should land on the heading, not on that gap.

### `src/features/skills/components/SkillsSection.module.css`

- From 641px up, .groupName's padding-top is the tag's block padding plus its border (`--tag-padding-block` + `--border-width`), so the group name lines up with the text in the first row of tags.

### `src/index.css`

- .container is the single page width for every section's content (backgrounds and glows may go full bleed); it uses box-sizing: border-box so its max-width of --content-max-width (1200px) includes the --page-gutter padding, leaving at most 1120px of content.
- src/index.css includes Josh Comeau's Custom CSS Reset (https://www.joshwcomeau.com/css/custom-css-reset/) as the global baseline: border-box sizing, no default margins, block media, inherited form fonts, overflow-wrap, text-wrap pretty/balance and an isolated #root stacking context.

### `src/pages/LandingPage.module.css`

- In LandingPage.module.css each hero gap is set exactly once: the hero's padding-block gives the gaps above and below (--hero-top and --hero-actions-to-next), and each element after the availability pill has only a top margin from its own --hero-*-to-* token; no element sets a bottom margin.

### `src/shared/components/AsideSection.module.css`

- On desktop AsideSection's intro (the Experience and Skills headings) is sticky in the left column, but from 1001px wide with max-height: 700px it becomes position: static, because at large text sizes or on short screens a sticky block taller than the viewport would leave part of it unreachable.
- AsideSection has no bottom margin or padding: its top padding is the gap above it, and for SkillsSection, the last section, the contact band's margin-top: var(--space-section) is the whole gap between the last skills row and the band; each vertical gap on the landing page has one owner.

### `src/shared/components/SectionHeading.module.css`

- SectionHeading's gap below it (`--section-heading-gap`) is space before the content that follows, so `.sectionHeading:last-child` drops it: a section that has only a heading, such as What I bring, adds nothing before the next section's padding, and adding content after the heading needs no CSS change. A caller that changes the heading's bottom margin needs a selector stronger than one class, such as `.split > .splitHeading` in CaseStudy.module.css.

### `src/shared/styles/tokens.css`

- Each section owns only the space above it (padding-top or margin-top with --space-section, never bottom spacing), so gaps between sections never add up.
- `--space-section`: the space between major sections, including before the contact band.
- `--space-group`: the gap between items of one section, such as project rows.
- --content-width (70rem, 1120px) is the widest content box for text, cards and grids.
- --content-max-width (75rem, 1200px) is the .container's max width: the content plus its --page-gutter padding.
- --nav-max-width is --content-width plus 2.5rem so the navbar capsule sits 20px outside the content edge on each side (1160px).
- --case-wide-max-width (85rem, 1360px) is the one exception to the page width: the case study hero image is wider than the content.
- --sticky-top (110px) is the top offset of AsideSection's sticky heading column (Experience and Skills) so they sit below the floating navbar.
- --header-offset (88px) is the sticky header's height plus its gaps; [id] scroll-margin-top, the landing first-screen height and the JS in useActiveSection.ts and useHeadingScrollAnimation.ts use it so anchors land below the header.

## Consequences

Give a new section only top spacing and put its content in `.container`. When its top padding is the gap above it, also give it the matching `scroll-margin-top`.
