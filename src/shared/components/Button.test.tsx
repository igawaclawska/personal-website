import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Button from "./Button";

describe("Button", () => {
  it("is a link with href or to, a button otherwise, and keeps the arrow out of its name", () => {
    render(
      <MemoryRouter>
        <Button variant="primary" href="#contact" arrow="→">
          Let's connect
        </Button>
        <Button variant="text" to="/zeeguu" arrow="↗">
          Read the case study
        </Button>
        <Button variant="secondary">Show more</Button>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Let's connect" })).toHaveAttribute("href", "#contact");
    expect(screen.getByRole("link", { name: "Read the case study" })).toHaveAttribute("href", "/zeeguu");
    expect(screen.getByRole("button", { name: "Show more" })).toHaveAttribute("type", "button");
  });

  it("when disabled, stays focusable but neither navigates nor runs its click handler", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Button variant="text" to="/zeeguu" disabled>
                  Read the case study
                </Button>
                <Button variant="primary" disabled onClick={onClick}>
                  Send
                </Button>
              </>
            }
          />
          <Route path="/zeeguu" element={<p>Case study</p>} />
        </Routes>
      </MemoryRouter>
    );
    const link = screen.getByRole("link", { name: "Read the case study" });
    const button = screen.getByRole("button", { name: "Send" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");

    await user.click(link);
    await user.click(button);
    expect(screen.queryByText("Case study")).not.toBeInTheDocument();
    expect(onClick).not.toHaveBeenCalled();

    // aria-disabled rather than the disabled attribute, so keyboard users can still reach it.
    expect(button).not.toBeDisabled();
  });
});
