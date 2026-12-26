import { act, render, screen, within } from "@testing-library/react";
import AboutSection from "../AboutSection";

const ANIMATION_QUERY = "(min-width: 761px) and (prefers-reduced-motion: no-preference)";

const createMediaQuery = (media: string, matches: boolean) =>
  Object.assign(new EventTarget(), { media, matches, onchange: null });

const originalMatchMedia = window.matchMedia;
let animationQuery: ReturnType<typeof createMediaQuery>;

beforeEach(() => {
  animationQuery = createMediaQuery(ANIMATION_QUERY, true);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => (query === ANIMATION_QUERY ? animationQuery : createMediaQuery(query, false)),
  });
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  Reflect.deleteProperty(window, "IntersectionObserver");
  jest.restoreAllMocks();
});

const placeElementsAt = (top: number) =>
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 0, 0));

const renderSection = () => {
  render(<AboutSection />);
  return screen.getByRole("region", { name: "Think it through, build it, get it to users" });
};

const styledElements = (section: HTMLElement) =>
  [section, ...section.querySelectorAll("[style]")].filter((element) => element.getAttribute("style"));

describe("AboutSection", () => {
  it("while animated, moves the #about anchor past the pinned heading, and leaves no styles once the animation turns off", () => {
    placeElementsAt(window.innerHeight + 200);
    const section = renderSection();
    expect(parseFloat(section.style.getPropertyValue("scroll-margin-top"))).toBeLessThan(0);

    act(() => {
      animationQuery.matches = false;
      animationQuery.dispatchEvent(new Event("change"));
    });
    expect(styledElements(section)).toEqual([]);
  });

  it("leaves the heading to the scroll animation instead of also fading it in with the scroll reveal", () => {
    const observe = jest.fn();
    Object.defineProperty(window, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: jest.fn(() => ({ observe, unobserve: jest.fn(), disconnect: jest.fn() })),
    });
    placeElementsAt(window.innerHeight + 200);
    const section = renderSection();
    const heading = within(section).getByRole("heading", { level: 2 }).closest("header");
    expect(heading).not.toHaveAttribute("data-reveal");
    expect(observe).not.toHaveBeenCalled();

    act(() => {
      animationQuery.matches = false;
      animationQuery.dispatchEvent(new Event("change"));
    });
    expect(heading).toHaveAttribute("data-reveal", "waiting");
    expect(observe).toHaveBeenCalledWith(heading);
  });

  it("stays static when the heading is already on screen at the top of the page", () => {
    placeElementsAt(window.innerHeight - 200);
    const section = renderSection();
    expect(styledElements(section)).toEqual([]);
  });

  it("stays static on narrow screens and with reduced motion", () => {
    animationQuery.matches = false;
    const section = renderSection();
    expect(styledElements(section)).toEqual([]);
  });
});
