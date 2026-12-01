import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePressFeedback } from "../usePressFeedback";

const Controls = () => {
  usePressFeedback();
  return (
    <>
      <button type="button">Save</button>
      <a href="#contact">Contact</a>
      <button type="button" aria-disabled="true">Unavailable</button>
    </>
  );
};

describe("usePressFeedback", () => {
  it("marks a button pressed while Enter or Space is held, and a link only for Enter", async () => {
    const user = userEvent.setup();
    render(<Controls />);
    const button = screen.getByRole("button", { name: "Save" });
    const link = screen.getByRole("link", { name: "Contact" });

    button.focus();
    await user.keyboard("{ >}");
    expect(button).toHaveAttribute("data-pressed", "true");
    await user.keyboard("{/ }");
    expect(button).not.toHaveAttribute("data-pressed");

    link.focus();
    await user.keyboard("{ >}");
    expect(link).not.toHaveAttribute("data-pressed");
    await user.keyboard("{/ }{Enter>}");
    expect(link).toHaveAttribute("data-pressed", "true");

    // Focus moving away while the key is still down releases the press too.
    button.focus();
    expect(link).not.toHaveAttribute("data-pressed");
  });

  it("ends a held press at 150ms without an old timeout ending a new press early", () => {
    jest.useFakeTimers();
    try {
      render(<Controls />);
      const button = screen.getByRole("button", { name: "Save" });
      const link = screen.getByRole("link", { name: "Contact" });

      button.focus();
      fireEvent.keyDown(button, { key: " " });
      jest.advanceTimersByTime(100);
      link.focus();
      fireEvent.keyDown(link, { key: "Enter" });
      jest.advanceTimersByTime(50);
      expect(link).toHaveAttribute("data-pressed", "true");
      jest.advanceTimersByTime(99);
      fireEvent.keyDown(link, { key: "Enter", repeat: true });
      expect(link).toHaveAttribute("data-pressed", "true");
      jest.advanceTimersByTime(1);
      expect(link).not.toHaveAttribute("data-pressed");

      const disabled = screen.getByRole("button", { name: "Unavailable" });
      disabled.focus();
      fireEvent.keyDown(disabled, { key: " " });
      expect(disabled).not.toHaveAttribute("data-pressed");
    } finally {
      jest.useRealTimers();
    }
  });

  it("keeps a touch pressed until release outside the control or cancellation", async () => {
    const user = userEvent.setup();
    render(<Controls />);
    const button = screen.getByRole("button", { name: "Save" });

    await user.pointer({ keys: "[TouchA>]", target: button });
    fireEvent.touchStart(button);
    expect(button).toHaveAttribute("data-pressed", "true");
    await user.pointer({ keys: "[/TouchA]", target: document.body });
    expect(button).not.toHaveAttribute("data-pressed");

    const pointerDown = Object.assign(new Event("pointerdown", { bubbles: true }), {
      pointerId: 42, pointerType: "touch",
    });
    fireEvent(button, pointerDown);
    expect(button).toHaveAttribute("data-pressed", "true");
    fireEvent(document, Object.assign(new Event("pointercancel"), { pointerId: 42 }));
    expect(button).not.toHaveAttribute("data-pressed");

    const disabled = screen.getByRole("button", { name: "Unavailable" });
    await user.pointer({ keys: "[TouchA>]", target: disabled });
    expect(disabled).not.toHaveAttribute("data-pressed");
    await user.pointer("[/TouchA]");
  });
});
