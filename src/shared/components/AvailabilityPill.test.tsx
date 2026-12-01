import { render, screen } from "@testing-library/react";
import AvailabilityPill from "./AvailabilityPill";

const LONG = "Open to software engineering roles · Greater Copenhagen";
const SHORT = "Open to engineering roles · Copenhagen";

describe("AvailabilityPill", () => {
  it("gives screen readers only the long text, so the meaning never depends on screen width", () => {
    const { container } = render(<AvailabilityPill text={LONG} shortText={SHORT} />);
    expect(screen.getByText(LONG)).not.toHaveAttribute("aria-hidden");
    expect(screen.getByText(SHORT)).toHaveAttribute("aria-hidden", "true");
    // Everything except the long text, the dot included, is hidden from assistive technology.
    const exposed = [...container.querySelectorAll("p > *")].filter((child) => !child.hasAttribute("aria-hidden"));
    expect(exposed.map((child) => child.textContent)).toEqual([LONG]);
  });
});
