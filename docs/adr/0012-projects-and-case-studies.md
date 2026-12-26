# 12. Project cards and case studies

- Status: Accepted
- Date: 2026-12-25

## Context

Project cards on the home page and the case study pages share media, tags and a before/after layout. Their markup order and grid tricks serve keyboard order and wrapping text.

## Decisions

### `src/features/projects/components/CaseStudyHero.module.css`

- CaseStudyHero.module.css places the hero glow in the same centred `--case-wide-max-width` box as the hero image, so on very wide screens the blobs stay near the content instead of following the window edges.

### `src/features/projects/components/CaseStudy.tsx`

- Case study section headings use SectionHeading's `size="case"` (a gap under the kicker and a smaller title narrowed to 22ch), defined in SectionHeading.module.css, rather than CaseStudy.module.css restyling SectionHeading's paragraph and h2 from outside.

### `src/features/projects/components/ProjectRow.tsx`

- ProjectRow.tsx shows at most `MAX_TAGS = 5` technologies per card, because more crowds the card; this relies on each project's `technologies` in data/projects.ts being ordered by relevance.

### `src/features/projects/components/RedesignChapter.module.css`

- RedesignChapter.module.css lays out before, arrow and after in a three-column grid with `display: contents` items; the arrow is rendered at the start of the second item, so a chapter with only one image has no arrow and that image takes the full width.
- In RedesignChapter.module.css the ✕/✓ icon in each problems-and-changes cell is absolutely positioned and the text is indented, so wrapped lines align under the first line of text rather than under the icon.

### `src/features/projects/components/SelectedWork.module.css`

- SelectedWork.module.css spaces project rows with a plain `gap` because each row's box already spans its visible image and card: the bleed and overlap offsets are margins inside the row, and the scroll parallax uses `translate`, deliberately left out of layout.

### `src/features/projects/types.ts`

- A case study has no separate meta-description field: ProjectPage.tsx uses `pageTitle` for the browser tab and `hero.lede` as the meta description, so a lede in data/zeeguuCaseStudy.ts must also read well as a search snippet.

## Consequences

Keep each project's technologies ordered by relevance, since cards show only the first five. A case study's `hero.lede` doubles as its meta description.
