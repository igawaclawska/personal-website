import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ExperienceTimeline from "../ExperienceTimeline";

// The timeline is the section's last list; the filters come first.
const timelineItems = () => {
  const lists = within(screen.getByRole("region", { name: "Where I've worked" })).getAllByRole("list");
  return within(lists[lists.length - 1]).getAllByRole("listitem");
};

describe("ExperienceTimeline", () => {
  it("lists every entry newest first, with the current role marked for screen readers", () => {
    render(<ExperienceTimeline />);
    const items = timelineItems();
    expect(items).toHaveLength(9);
    expect(items[0]).toHaveTextContent("Frontend Development Teacher (current)");
    expect(items[0]).toHaveTextContent("2024 – now");
    expect(items[8]).toHaveTextContent("BA in Journalism and Mass Communication");
    expect(items.filter((item) => item.textContent?.includes("(current)"))).toHaveLength(1);
  });

  it("filters by kind, counts Teaching as work, and announces how many entries are shown", async () => {
    const user = userEvent.setup();
    render(<ExperienceTimeline />);
    const filters = within(screen.getByRole("list", { name: "Show" }));
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    await user.click(filters.getByRole("button", { name: "Work and teaching" }));
    expect(filters.getByRole("button", { name: "Work and teaching" })).toHaveAttribute("aria-pressed", "true");
    expect(filters.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
    const shown = timelineItems();
    const expected = ["Frontend Development Teacher", "Software Engineer", "Frontend Developer", "Teaching Assistant", "UX/UI Designer"];
    expect(shown).toHaveLength(expected.length);
    expected.forEach((title, index) => expect(shown[index]).toHaveTextContent(title));
    expect(status).toHaveTextContent("5 entries shown");
    expect(filters.getByRole("button", { name: "Work and teaching" })).toHaveFocus();

    await user.click(filters.getByRole("button", { name: "Talks" }));
    expect(timelineItems()).toHaveLength(2);
    expect(status).toHaveTextContent("2 entries shown");

    await user.click(filters.getByRole("button", { name: "All" }));
    expect(timelineItems()).toHaveLength(9);
    expect(status).toBeEmptyDOMElement();
  });

  it("shows every entry without filters or a live region when showFilters is false", () => {
    render(<ExperienceTimeline showFilters={false} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(timelineItems()).toHaveLength(9);
  });
});
