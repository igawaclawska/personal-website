import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProjectPage from "../ProjectPage";
import { makeProject, makeProjectDetail } from "../../features/projects/testing/makeProject";

const mockProject = makeProject();
let mockDetail = makeProjectDetail();

jest.mock("../../features/projects/hooks/useProjectPage", () => ({
  useProjectPage: (slug: string) =>
    slug === "zeeguu"
      ? { status: "success", data: { project: mockProject, detail: mockDetail } }
      : { status: "not-found" },
}));

const renderAtRoute = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/:slug" element={<ProjectPage />} />
      </Routes>
    </MemoryRouter>
  );

describe("ProjectPage", () => {
  afterEach(() => {
    mockDetail = makeProjectDetail();
  });

  it("renders the case study headline and links back to all work", async () => {
    renderAtRoute("/zeeguu");
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { level: 1, name: "Zeeguu: a faster app, and an onboarding people understand" })
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /All work/ })).toHaveAttribute("href", "/#work");
    expect(screen.getByRole("link", { name: /See all projects/ })).toHaveAttribute("href", "/#work");
  });

  it("gives each redesigned flow a table of problems and changes", async () => {
    renderAtRoute("/zeeguu");
    const chapter = await screen.findByRole("article", { name: "Registration" });
    const table = within(chapter).getByRole("table", { name: "Registration: problems and changes" });
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(within(chapter).getByText("Before", { selector: "figcaption" })).toBeInTheDocument();
    expect(within(chapter).getByText("After", { selector: "figcaption" })).toBeInTheDocument();
  });

  it("shows a missing before image's partner alone, without a placeholder", async () => {
    const { redesign } = makeProjectDetail();
    const [landing, ...rest] = redesign.chapters;
    mockDetail = makeProjectDetail({ redesign: { ...redesign, chapters: [{ ...landing, before: undefined }, ...rest] } });
    renderAtRoute("/zeeguu");
    const chapter = await screen.findByRole("article", { name: "Landing page" });
    expect(within(chapter).queryByText("Before", { selector: "figcaption" })).not.toBeInTheDocument();
    expect(within(chapter).getByText("After", { selector: "figcaption" })).toBeInTheDocument();
  });

  it("opens an All steps thumbnail larger", async () => {
    const user = userEvent.setup();
    renderAtRoute("/zeeguu");
    const chapter = await screen.findByRole("article", { name: "Registration" });
    const steps = within(chapter).getByRole("list", { name: "After: all steps" });
    const [first] = within(steps).getAllByRole("button", { name: /^View larger: / });
    const alt = within(first).getByRole("img").getAttribute("alt") ?? "";

    await user.click(first);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("img", { name: alt })).toBeInTheDocument();
  });

  it("shows not found for an unknown slug", async () => {
    renderAtRoute("/unknown-project");
    await waitFor(() => {
      expect(screen.getByText(/Project not found/i)).toBeInTheDocument();
    });
  });
});
