import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Navbar from "./Navbar";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
      <p>Outside the nav</p>
    </MemoryRouter>
  );

const getMenu = () => {
  const menu = document.getElementById("site-menu");
  if (!menu) throw new Error("menu panel is missing");
  return menu;
};

const sectionLinks = () =>
  within(screen.getByRole("navigation", { name: "Main" })).getAllByRole("list")[0];

describe("Navbar", () => {
  it("marks Projects as current on a case-study page and links sections back to the home page", () => {
    renderAt("/zeeguu");
    const links = within(sectionLinks());
    expect(links.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "true");
    expect(links.getByRole("link", { name: "Contact" })).not.toHaveAttribute("aria-current");
    expect(links.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/#contact");
  });

  it("opens GitHub in a new tab, from the bar and from the menu", () => {
    renderAt("/");
    const github = screen.getAllByRole("link", { name: /GitHub.*\(opens in a new tab\)/, hidden: true });
    expect(github).toHaveLength(2);
    for (const link of github) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("uses plain hash links on the home page", () => {
    renderAt("/");
    expect(within(sectionLinks()).getByRole("link", { name: "Projects" })).toHaveAttribute("href", "#work");
  });

  it("on the home page, a section link marks itself current, replaces the URL hash and focuses the section heading", async () => {
    const user = userEvent.setup();
    window.scrollTo = jest.fn();
    render(
      <MemoryRouter>
        <Navbar />
        <section id="work">
          <h2 tabIndex={-1}>Selected Work</h2>
        </section>
        <footer id="contact" />
      </MemoryRouter>
    );
    const historyLength = window.history.length;
    const work = within(sectionLinks()).getByRole("link", { name: "Projects" });
    expect(work).not.toHaveAttribute("aria-current");

    await user.click(work);
    expect(work).toHaveAttribute("aria-current", "true");
    expect(window.location.hash).toBe("#work");
    expect(window.history.length).toBe(historyLength);
    expect(screen.getByRole("heading", { name: "Selected Work" })).toHaveFocus();
  });

  it("opens the menu with focus on its first link, and Escape closes it and returns focus", async () => {
    const user = userEvent.setup();
    renderAt("/");
    const button = screen.getByRole("button", { name: "Menu" });
    const menu = getMenu();
    expect(button).toHaveAttribute("aria-controls", "site-menu");
    expect(menu).not.toBeVisible();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(menu).toBeVisible();
    expect(within(menu).getByRole("link", { name: "Projects" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(menu).not.toBeVisible();
    expect(button).toHaveFocus();
  });

  it("closes the menu on a click outside it and after choosing a link", async () => {
    const user = userEvent.setup();
    renderAt("/");
    const button = screen.getByRole("button", { name: "Menu" });
    const menu = getMenu();

    await user.click(button);
    await user.click(screen.getByText("Outside the nav"));
    expect(menu).not.toBeVisible();

    await user.click(button);
    await user.click(within(menu).getByRole("link", { name: "Projects" }));
    expect(menu).not.toBeVisible();
  });
});
