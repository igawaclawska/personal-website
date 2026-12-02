import { act, render, screen, waitFor } from "@testing-library/react";
import HeroIllustration from "../HeroIllustration";

jest.mock("../heroScene", () => ({
  createHeroScene: ({ stage, onFirstFrame }: { stage: HTMLElement; onFirstFrame: () => void }) => {
    const canvas = globalThis.document.createElement("canvas");
    stage.append(canvas);
    onFirstFrame();
    return { dispose: () => canvas.remove() };
  },
}));

const createMediaQuery = (media: string, matches: boolean) =>
  Object.assign(new EventTarget(), {
    media,
    matches,
    onchange: null,
  });

const setMatches = (query: ReturnType<typeof createMediaQuery>, matches: boolean) => {
  act(() => {
    query.matches = matches;
    query.dispatchEvent(new Event("change"));
  });
};

const originalMatchMedia = window.matchMedia;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalGetAnimations = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "getAnimations");
const originalConnection = Object.getOwnPropertyDescriptor(navigator, "connection");

let widthQuery: ReturnType<typeof createMediaQuery>;
let motionQuery: ReturnType<typeof createMediaQuery>;
let animations: { finished: Promise<void> }[];

beforeEach(() => {
  widthQuery = createMediaQuery("(min-width: 1001px)", true);
  motionQuery = createMediaQuery("(prefers-reduced-motion: reduce)", false);
  animations = [];
  Object.defineProperty(navigator, "connection", { configurable: true, value: undefined });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => {
      if (query === widthQuery.media) return widthQuery;
      if (query === motionQuery.media) return motionQuery;
      throw new Error(`Unexpected media query: ${query}`);
    },
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    writable: true,
    value: () => ({ getExtension: () => null }),
  });
  Object.defineProperty(HTMLElement.prototype, "getAnimations", {
    configurable: true,
    value: () => animations,
  });
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  if (originalGetAnimations) {
    Object.defineProperty(HTMLElement.prototype, "getAnimations", originalGetAnimations);
  } else {
    Reflect.deleteProperty(HTMLElement.prototype, "getAnimations");
  }
  if (originalConnection) {
    Object.defineProperty(navigator, "connection", originalConnection);
  } else {
    Reflect.deleteProperty(navigator, "connection");
  }
});

describe("HeroIllustration", () => {
  it("renders nothing when narrow and keeps a single canvas across breakpoint changes", async () => {
    widthQuery.matches = false;
    const { container } = render(<HeroIllustration />);
    expect(container).toBeEmptyDOMElement();

    setMatches(widthQuery, true);
    await waitFor(() => expect(container.querySelectorAll("canvas")).toHaveLength(1));
    setMatches(widthQuery, false);
    expect(container).toBeEmptyDOMElement();
    setMatches(widthQuery, true);
    await waitFor(() => expect(container.querySelectorAll("canvas")).toHaveLength(1));
  });

  it("shows only the decorative poster when reduced motion is already enabled", () => {
    motionQuery.matches = true;
    const { container } = render(<HeroIllustration />);
    expect(screen.getByAltText("")).toBeInTheDocument();
    expect(container.querySelector("canvas")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("keeps the poster instead of a live scene when saving data", async () => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true } });
    const { container } = await act(async () => render(<HeroIllustration />));

    expect(screen.getByAltText("")).toBeInTheDocument();
    expect(container.querySelector("canvas")).not.toBeInTheDocument();
  });

  it.each([false, "true"])("allows the live scene when saveData is not boolean true (%p)", async (saveData) => {
    Object.defineProperty(navigator, "connection", { value: { saveData } });
    const { container } = render(<HeroIllustration />);

    await waitFor(() => expect(container.querySelector("canvas")).toBeInTheDocument());
    await waitFor(() => expect(screen.queryByAltText("")).not.toBeInTheDocument());
  });

  it("keeps the poster when WebGL2 is unavailable", async () => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { value: () => null });
    const { container } = await act(async () => render(<HeroIllustration />));

    expect(screen.getByAltText("")).toBeInTheDocument();
    expect(container.querySelector("canvas")).not.toBeInTheDocument();
  });

  it("retires the poster after a rendered frame even when no CSS transition runs", async () => {
    const { container } = render(<HeroIllustration />);
    expect(screen.getByAltText("")).toBeInTheDocument();
    await waitFor(() => expect(container.querySelector("canvas")).toBeInTheDocument());
    await waitFor(() => expect(screen.queryByAltText("")).not.toBeInTheDocument());
  });

  it("keeps the poster under the canvas until its fade finishes", async () => {
    let finishFade: () => void = () => undefined;
    animations = [{ finished: new Promise<void>((resolve) => { finishFade = resolve; }) }];
    const { container } = await act(async () => render(<HeroIllustration />));
    expect(container.querySelector("canvas")).toBeInTheDocument();
    expect(screen.getByAltText("")).toBeInTheDocument();

    await act(async () => finishFade());
    await waitFor(() => expect(screen.queryByAltText("")).not.toBeInTheDocument());
  });

  it("switches between the live canvas and poster as the motion preference changes", async () => {
    const { container } = render(<HeroIllustration />);
    await waitFor(() => expect(container.querySelector("canvas")).toBeInTheDocument());
    await waitFor(() => expect(screen.queryByAltText("")).not.toBeInTheDocument());

    setMatches(motionQuery, true);
    expect(screen.getByAltText("")).toBeInTheDocument();
    expect(container.querySelector("canvas")).not.toBeInTheDocument();

    setMatches(motionQuery, false);
    await waitFor(() => expect(container.querySelectorAll("canvas")).toHaveLength(1));
    await waitFor(() => expect(screen.queryByAltText("")).not.toBeInTheDocument());
  });

  it("keeps the fallback if an old fade finishes after reduced motion was enabled", async () => {
    let finishFade: () => void = () => undefined;
    animations = [{ finished: new Promise<void>((resolve) => { finishFade = resolve; }) }];
    const { container } = render(<HeroIllustration />);
    await waitFor(() => expect(container.querySelector("canvas")).toBeInTheDocument());

    setMatches(motionQuery, true);
    await act(async () => finishFade());
    expect(screen.getByAltText("")).toBeInTheDocument();
    expect(container.querySelector("canvas")).not.toBeInTheDocument();
  });
});
