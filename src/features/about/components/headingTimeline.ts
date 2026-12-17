import { easeInOutCubic } from "../../../shared/utils/scrollToSection";

const MAX_SCALE = 1.75;
const PHRASE_RISE_PX = 18;
const TEXT_RISE_PX = 14;

// Timeline in pin progress: 0 when the pin starts, 1 when it releases.
// The first phrase starts before the pin, so the reader never scrolls into an empty screen.
export const TIMELINE_START = -0.24;
const PHRASE_STAGGER = 0.16;
const PHRASE_LENGTH = 0.3;
const SHRINK_START = 0.4;
const SHRINK_END = 0.8;
const TEXT_START = 0.64;
const TEXT_END = 0.88;
// In shrink progress: by the swap, the heading is small enough for its static lines to fit the container, and a
// phrase leaving its start line is gone before the paragraph below fades in.
const LINE_SWAP = 0.6;
const LINE_SWAP_FADE = 0.3;

/** A phrase's place in the static heading, in pixels from the h2's top-left corner. */
export type PhraseBox = { left: number; top: number; width: number; height: number };

export type Offset = { x: number; y: number };

export type HeadingFrame = {
  phrases: { opacity: number; x: number; y: number }[];
  scale: number;
  textOpacity: number;
  textRise: number;
};

const eased = (from: number, to: number, progress: number) =>
  easeInOutCubic(Math.min(1, Math.max(0, (progress - from) / (to - from))));

/** The start scale: up to MAX_SCALE, as long as the longest phrase alone still fits the container. */
export const startScaleFor = (containerWidth: number, phrases: PhraseBox[]) =>
  Math.max(1, Math.min(MAX_SCALE, containerWidth / Math.max(...phrases.map((phrase) => phrase.width))));

/**
 * How far each phrase moves at the start from its place in the static heading, in unscaled pixels: the phrases
 * wrap into `width` as text at the start scale would, so a heading that fits on one line still starts as large,
 * wrapped lines. Where the static heading already wraps the same way, every offset is 0.
 */
export function wrappedOffsets(phrases: PhraseBox[], fontSize: number, width: number): Offset[] {
  const [first, second] = phrases;
  // The space between phrases, measured where the first two share a line; otherwise about a word space.
  const space = second && second.top === first.top ? second.left - first.left - first.width : fontSize / 4;

  let x = 0;
  let line = 0;
  return phrases.map((phrase) => {
    if (x > 0 && x + phrase.width > width) {
      x = 0;
      line += 1;
    }
    const offset = { x: x - phrase.left, y: line * phrase.height - phrase.top };
    x += phrase.width + space;
    return offset;
  });
}

// A phrase that changes lines fades out on its start line and back in on its static line: sliding across would
// cross the other phrases and, while the heading is still large, run past the container.
function lineSwapOpacity(atStart: boolean, shrink: number) {
  return atStart
    ? 1 - eased(LINE_SWAP - LINE_SWAP_FADE, LINE_SWAP, shrink)
    : eased(LINE_SWAP, LINE_SWAP + LINE_SWAP_FADE, shrink);
}

/** The heading's state at `progress`: phrases fade in and rise, the h2 shrinks, then the kicker and intro fade in. */
export function headingFrame(progress: number, startScale: number, offsets: Offset[]): HeadingFrame {
  const shrink = eased(SHRINK_START, SHRINK_END, progress);
  const text = eased(TEXT_START, TEXT_END, progress);

  return {
    phrases: offsets.map(({ x, y }, index) => {
      const start = TIMELINE_START + index * PHRASE_STAGGER;
      const shown = eased(start, start + PHRASE_LENGTH, progress);
      const moves = x !== 0 || y !== 0;
      const atStart = moves && shrink < LINE_SWAP;
      return {
        opacity: moves ? shown * lineSwapOpacity(atStart, shrink) : shown,
        x: atStart ? x : 0,
        y: (atStart ? y : 0) + PHRASE_RISE_PX * (1 - shown),
      };
    }),
    scale: startScale + (1 - startScale) * shrink,
    textOpacity: text,
    textRise: TEXT_RISE_PX * (1 - text),
  };
}
