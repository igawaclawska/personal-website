import { NavigationType } from "react-router-dom";

describe("useScrollRestoration", () => {
  afterEach(() => sessionStorage.clear());

  it.each(["null", '"x"', "[1]", "{not json"])("ignores stored scroll positions of %s instead of crashing", async (stored) => {
    sessionStorage.setItem("scroll-positions", stored);
    await jest.isolateModulesAsync(async () => {
      const { isRestoringScroll } = await import("../useScrollRestoration");
      expect(isRestoringScroll("abc123", NavigationType.Pop)).toBe(false);
    });
  });
});
