# 2. Design tokens are chosen by role

- Status: Accepted
- Date: 2026-12-25

## Context

The site styles everything through custom properties in `src/shared/styles/tokens.css`, so a redesign changes values in one file. Several tokens share a value but have different jobs, such as the AA link colour and the decorative accent, and picking the wrong one breaks contrast or drifts when one of them changes.

## Decisions

### `src/shared/styles/tokens.css`

- Components use custom properties instead of raw values, but breakpoints cannot be custom properties because var() does not work in media queries, so the breakpoints in use (400, 480, 520, 576, 640, 760, 768, 860, 992, 1000, 1024, 1200px) are listed there for reuse. The navbar switches to the compact menu button below 1024px, and the full-height hero also requires orientation: landscape so tall portrait windows keep its natural height.
- `--color-surface-translucent`: the glass navbar capsule (Header.module.css); its 0.86 alpha must not be lowered because navbar text sits on it.
- `--color-accent`: decoration, large text and icons only; it does not meet AA for body text, so text uses --color-link or --color-text-accent.
- `--color-accent-strong`: the outline of the active/highlighted peach pill (SlidingCap, highlighted case study cards).
- `--color-accent-soft`: the fill of the active/highlighted peach pill.
- `--color-on-accent-soft`: text on the active pill and other --color-accent-soft fills.
- `--color-link`: link text; it meets AA contrast on white.
- `--color-text-accent`: accent text that is not a link, such as step numbers and highlighted words; it aliases --color-link so it meets AA on white.
- `--color-primary`: the main button.
- `--color-success`: the "open to work" availability dot and the >_ prompt on the contact band.
- `--color-success-ring`: the soft ring around the "open to work" dot.
- `--color-surface-glass`: the quiet secondary and navbar button background over the hero.
- `--color-surface-glass-subtle`: the compact menu button over the hero.
- `--color-press-tint`: the pressed state of quiet controls such as the menu button.
- `--color-glow-peach`: the soft decorative glows (with mint and sun) behind the experience cards and the case study hero.
- `--color-card-rim`: the white experience-card border and logo-heading lines; it is visible only against the glow, so removing the glow requires a new colour.
- `--color-role`: secondary text on experience cards; it is 5:1 on white and must stay at or above 4.5:1.
- `--color-surface-frosted`: the video bar glass over project images; its alpha must not be lowered because the bar's text sits on it.
- `--color-media-control`: the round play and zoom buttons over images.
- `--color-surface-capsule`: the timeline filter capsule glass; a 0.5 alpha is acceptable only because its text sits over the white page.
- `--color-timeline-dot`: decorative marks such as the timeline dot outline and diagram arrows; it is too light for meaningful text or controls.
- `--color-tag-before`: the "Before" pill background; its text uses --color-text-muted.
- `--color-tag-after`: the "After" pill and the ✓ change icon background.
- `--color-problem`: the ✕ problem icon and the slow step background.
- `--color-on-problem`: the ✕ icon glyph on --color-problem.
- `--color-on-desktop-only`: the desktop-only chip text and the dashed outline on desktop-only thumbnails.
- `--color-band`: the contact band background; it aliases --color-primary, and the white primary button on the band uses it as its text colour.
- `--color-band-line`: decorative line art (circles) on the contact band; it is too low-contrast for anything meaningful.
- `--color-band-line-strong`: the browser drawing on the contact band.
- `--color-band-edge`: the 1px ring around the contact band.
- `--color-band-button-hover`: the hovered white primary button on the contact band.
- `--color-band-ring`: the outline of the secondary button on the contact band.
- `--color-band-button-pressed`: the pressed white primary button on the contact band.
- The dark project text cards in src/features/projects/components/ProjectRow.module.css use solid backgrounds (--color-card-dark, --color-card-dark-compact in tokens.css) without backdrop-filter, because with backdrop-filter the cards were seen to flash black on load in Safari and Chrome.
- `--color-card-dark-compact`: the dark project text card at 1000px and below; --color-card-dark replaces it from 1001px.
- `--color-on-dark`: the title and details button on dark project cards.
- `--color-on-dark-body`: the summary and details text on dark project cards.
- `--color-on-dark-muted`: the meta line on dark project cards.
- `--color-link-on-dark`: peach link text and the focus ring on dark surfaces.
- `--border-width`: static containers such as cards and labels; interactive elements use --ring-width.
- `--ring-width`: interactive elements such as buttons, tabs and chips; static containers use --border-width.
- `--focus-ring-offset-button`: the focus ring offset of pill buttons.
- `--underline-width`: text link underlines.
- `--rule-width`: decorative lines such as the heading rules beside the logo strip.
- `--font-size-3xs`: chips and small number badges.
- `--font-size-2xs`: badges and small labels.
- `--font-size-display`: the hero headline.
- `--font-size-kicker`: the kicker, the label above a section title.
- `--font-size-intro`: the paragraph under a section title.
- `--line-height-display`: display headlines such as the hero and case study headline.
- `--line-height-intro`: the hero paragraph and case study lede.
- `--line-height-card-title`: small card headings (case study cards); project card titles use --line-height-subtitle.
- `--line-height-subtitle`: project card titles.
- `--line-height-snug`: short titles that may wrap.
- `--line-height-control`: links and buttons.
- `--line-height-compact`: small secondary text.
- `--line-height-pill`: the availability status pill.
- `--letter-spacing-label`: small uppercase labels.
- `--letter-spacing-number`: step numbers such as 01.
- `--space-tag-padding`: small status tags such as Before, After and Old version.
- `--space-tile-gap`: the gap between small cards.
- `--space-tile-padding`: the padding inside small cards.
- `--case-step-gap`: the gap between the text and the visual in a case study step.
- `--case-facts-gap`: the gap between the case study hero facts.
- `--case-split-gap`: the gap between the heading column and the text column in a case study split.
- `--case-chapter-padding`: the space from a chapter's top rule to its heading.
- `--case-pair-gap`: the gap between the before image, the arrow and the after image.
- `--kicker-gap`: the gap between a case study kicker and its title.
- `--radius-md`: chips.
- `--radius-xl`: cards.
- `--radius-2xl`: the compact menu panel.
- `--radius-media`: project images and screenshots.
- `--radius-card`: project text cards.
- `--radius-card-compact`: project text cards on phones.
- `--radius-thumb`: the redesign step thumbnails.
- `--radius-strip`: the "All steps" thumbnail box.
- `--radius-pill`: buttons, tabs and tags.
- `--radius-full`: circles only; 50% turns non-square elements into ellipses, so pills use --radius-pill.
- `--gradient-card-rim-dark`: the 1px highlight ring on the dark project cards (masked down to a ring in ProjectRow.module.css).
- `--mask-opaque`: a mask layer that keeps everything (used to cut gradient rims down to a 1px ring); its #000 colour is never shown.
- `--mask-fade-edges`: fading a square, the hero illustration stage, into the page on every side.
- `--btn-height`: large buttons in the hero and the contact band.
- `--btn-height-sm`: the navbar button.
- `--nudge-arrow`: the hover nudge of the → and ↓ arrows.
- `--nudge-arrow-diagonal`: the hover nudge of the ↗ arrow, applied on each axis.
- `--opacity-pressed`: pressed text-only controls.
- `--duration-color`: text and background colour transitions.
- `--duration-menu`: opening the compact menu panel and icon; closing uses the shorter --duration-fast.
- `--duration-surface`: the navbar surface and shadow change on scroll.
- `--duration-pill-slide`: the sliding highlight pill's position.
- `--duration-pill-size`: the sliding highlight pill's width.
- `--duration-pill-fade`: the sliding highlight pill's opacity.
- `--duration-lift`: the card hover lift.
- `--duration-toggle`: chevrons and other small state flips.
- `--duration-press`: the press tone change coming in; it fades out over --duration-hover.
- `--duration-squish`: the press shape (scale) change coming in.
- `--duration-hover`: hover colour, ring, underline and arrow nudge.
- `--duration-state`: the navbar call to action switching from outlined to filled.
- `--duration-spring`: pressed controls springing back.
- `--duration-crossfade`: the hero illustration crossfade from poster to live canvas.
- `--reveal-row-distance`: the rise of Selected work rows (useReveal's "row" variant).
- `--reveal-swap-distance`: the rise of timeline rows after a filter change.
- `--z-media-badge`: badges over a project image.
- `--z-media-control`: the video bar over a project image.
- `--z-project-card`: the project card over the image it overlaps.
- `--work-bleed-max`: the furthest project images may reach past the content edge on desktop.
- `--work-bleed-edge-min`: the smallest gap left between bleeding project images and the edge of the page.
- `--work-card-overlap`: how far a project card covers its image on desktop.
- `--work-card-overlap-compact`: how far the project card covers the bottom of its image at 860px and below (32px, 28px at 640px and below); ProjectRow's negative card margin and the video bar's lift above the card (plus --space-3) both read it, so they cannot drift apart.
- `--work-media-inset`: the space around project artwork shown in full (data-fit="contain"): 12%, 8% at 860px and below, --space-8 from 1001px.
- `--work-parallax`: how far project images drift while scrolling, each way.
- `--work-parallax-mobile`: project image parallax on phones; it stays small because the card overlaps the image by only --work-card-overlap-compact there.
- `--section-heading-gap`: the gap between a section heading block and its content.
- `--aside-width`: AsideSection's sticky heading column, used by Experience and Skills; 408px is chosen so the timeline filters fit on one line.

## Consequences

Pick a token by the job listed here, not by its value. When a design needs a value with no token, add one named by its role and list it here. Breakpoints stay raw numbers in media queries, so reuse the list in the first decision.
