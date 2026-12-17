import { TIMELINE_START, headingFrame, startScaleFor, wrappedOffsets } from "../headingTimeline";

// A heading on one static line: three phrases 10px apart, 35px tall.
const oneLine = [
  { left: 0, top: 0, width: 240, height: 35 },
  { left: 250, top: 0, width: 100, height: 35 },
  { left: 360, top: 0, width: 200, height: 35 },
];

const progressSteps = Array.from({ length: 501 }, (_, step) => TIMELINE_START + (step / 500) * (1 - TIMELINE_START));

describe("startScaleFor", () => {
  it("scales up until the longest phrase fills the container, between 1 and 1.75", () => {
    expect(startScaleFor(360, oneLine)).toBeCloseTo(1.5);
    expect(startScaleFor(1000, oneLine)).toBe(1.75);
    expect(startScaleFor(200, oneLine)).toBe(1);
  });
});

describe("wrappedOffsets", () => {
  it("moves a phrase that no longer fits onto the next line, using the measured space between phrases", () => {
    expect(wrappedOffsets(oneLine, 32, 400)).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: -360, y: 35 },
    ]);
  });

  it("keeps a phrase that exactly fits on the line", () => {
    expect(wrappedOffsets(oneLine, 32, 560)).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]);
  });

  it("leaves a heading that already wraps the same way in place", () => {
    const wrapped = [oneLine[0], oneLine[1], { left: 0, top: 35, width: 200, height: 35 }];
    expect(wrappedOffsets(wrapped, 32, 400)).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]);
  });

  it("falls back to a quarter of the font size as the space when the first two phrases are on different lines", () => {
    const stacked = [
      { left: 0, top: 0, width: 100, height: 40 },
      { left: 0, top: 40, width: 100, height: 40 },
    ];
    expect(wrappedOffsets(stacked, 40, 500)).toEqual([
      { x: 0, y: 0 },
      { x: 110, y: -40 },
    ]);
  });
});

describe("headingFrame", () => {
  const offsets = wrappedOffsets(oneLine, 32, 400);

  it("starts with everything hidden at the start scale and ends on the static heading", () => {
    const start = headingFrame(TIMELINE_START, 1.75, offsets);
    expect(start.phrases.map((phrase) => phrase.opacity)).toEqual([0, 0, 0]);
    expect(start.scale).toBe(1.75);
    expect(start.textOpacity).toBe(0);

    expect(headingFrame(1, 1.75, offsets)).toEqual({
      phrases: [
        { opacity: 1, x: 0, y: 0 },
        { opacity: 1, x: 0, y: 0 },
        { opacity: 1, x: 0, y: 0 },
      ],
      scale: 1,
      textOpacity: 1,
      textRise: 0,
    });
  });

  it("shows the phrases in reading order", () => {
    const [first, second, third] = headingFrame(0, 1.75, offsets).phrases.map((phrase) => phrase.opacity);
    expect(first).toBeGreaterThan(second);
    expect(second).toBeGreaterThan(third);
  });

  it("only ever shrinks the heading and only ever brings phrases that stay on their line in", () => {
    const frames = progressSteps.map((progress) => headingFrame(progress, 1.75, offsets));
    frames.slice(1).forEach((frame, index) => {
      expect(frame.scale).toBeLessThanOrEqual(frames[index].scale);
      expect(frame.phrases[1].opacity).toBeGreaterThanOrEqual(frames[index].phrases[1].opacity);
    });
  });

  it("moves a phrase between lines only while it is invisible", () => {
    const frames = progressSteps.map((progress) => headingFrame(progress, 1.75, offsets).phrases[2]);
    const swap = frames.findIndex((phrase, index) => index > 0 && phrase.x !== frames[index - 1].x);
    expect(swap).toBeGreaterThan(0);
    expect(frames[swap - 1].x).toBe(-360);
    expect(frames[swap].x).toBe(0);
    expect(frames[swap - 1].opacity).toBeLessThan(0.05);
    expect(frames[swap].opacity).toBeLessThan(0.05);
  });
});
