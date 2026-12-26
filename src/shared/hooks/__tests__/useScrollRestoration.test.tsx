import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, NavigationType, useNavigate } from "react-router-dom";
import { useScrollRestoration } from "../useScrollRestoration";

const Page = ({ ready }: { ready: boolean }) => {
  useScrollRestoration(ready);
  const navigate = useNavigate();
  return (
    <>
      <button onClick={() => navigate("/zeeguu")}>Open case study</button>
      <button onClick={() => navigate(-1)}>Back</button>
    </>
  );
};

const scrollPageTo = (top: number) => {
  Object.defineProperty(window, "scrollY", { value: top, configurable: true });
  window.dispatchEvent(new Event("scroll"));
};

describe("useScrollRestoration", () => {
  afterEach(() => sessionStorage.clear());

  it.each(["null", '"x"', "[1]", "{not json"])("ignores stored scroll positions of %s instead of crashing", async (stored) => {
    sessionStorage.setItem("scroll-positions", stored);
    await jest.isolateModulesAsync(async () => {
      const { isRestoringScroll } = await import("../useScrollRestoration");
      expect(isRestoringScroll("abc123", NavigationType.Pop)).toBe(false);
    });
  });

  it("going back, restores the saved position once the page is ready, not while it is still loading", async () => {
    const user = userEvent.setup();
    window.scrollTo = jest.fn();
    const { rerender } = render(
      <MemoryRouter>
        <Page ready />
      </MemoryRouter>
    );
    scrollPageTo(4200);
    await user.click(screen.getByRole("button", { name: "Open case study" }));
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "instant" });
    scrollPageTo(0);

    rerender(
      <MemoryRouter>
        <Page ready={false} />
      </MemoryRouter>
    );
    jest.mocked(window.scrollTo).mockClear();
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(window.scrollTo).not.toHaveBeenCalled();

    rerender(
      <MemoryRouter>
        <Page ready />
      </MemoryRouter>
    );
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 4200, behavior: "instant" });
  });
});
