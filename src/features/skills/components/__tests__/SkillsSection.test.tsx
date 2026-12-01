import { render, screen, within } from "@testing-library/react";
import SkillsSection from "../SkillsSection";

describe("SkillsSection", () => {
  it("lists each skill group as a term with its tags as plain labels", () => {
    render(<SkillsSection />);
    const section = screen.getByRole("region", { name: "What I work with" });

    const groups = within(section).getAllByRole("term");
    expect(groups.map((term) => term.textContent)).toEqual([
      "Frontend",
      "Mobile",
      "Backend and data",
      "AI-assisted development",
      "Tooling",
      "Practices",
      "Design",
      "Learning now",
    ]);
    const frontend = within(within(section).getAllByRole("definition")[0]).getAllByRole("listitem");
    expect(frontend.map((tag) => tag.textContent)).toEqual([
      "React",
      "TypeScript",
      "JavaScript",
      "Next.js",
      "React Router",
      "TanStack Router",
      "TanStack Query",
      "Zustand",
      "Semantic HTML",
      "CSS",
      "Styled Components",
      "Responsive UI",
      "WCAG",
    ]);

    // Not interactive yet: nothing in the section is a control or reachable with Tab.
    expect(within(section).queryAllByRole("button")).toHaveLength(0);
    expect(within(section).queryAllByRole("link")).toHaveLength(0);
    expect(section.querySelectorAll("[tabindex]:not([tabindex='-1'])")).toHaveLength(0);
  });
});
