import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import LandingPage from "../LandingPage";
import { makeExternalProject, makeProject } from "../../features/projects/testing/makeProject";
import type { Project } from "../../features/projects/types";

const mockUseProjects = jest.fn();

jest.mock("../../features/projects/hooks/useProjects", () => ({
  useProjects: () => mockUseProjects(),
}));

jest.mock("../../shared/utils/getAssetUrl", () => ({
  getAssetUrl: (fileName: string) => fileName,
}));

const zeeguu = makeProject({
  liveUrl: "https://zeeguu.org/",
  details: ["Designed intuitive onboarding flows."],
  technologies: ["React", "JavaScript", "CSS", "Styled Components", "HTML", "Figma", "Jest"],
});
const opeepl = makeExternalProject();

const withProjects = (data: Project[]) => mockUseProjects.mockReturnValue({ status: "success", data });

beforeEach(() => withProjects([zeeguu, opeepl]));

const renderLandingPage = () =>
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );

describe("LandingPage", () => {
  it("renders the hero heading", () => {
    renderLandingPage();
    expect(
      screen.getByRole("heading", {
        name: /I\sbuild intuitive web & mobile apps/i,
      })
    ).toBeInTheDocument();
  });

  it("lists where Iga worked, studied and spoke, each read as organisation then role", () => {
    renderLandingPage();
    const section = screen.getByRole("region", { name: "Worked, studied and spoke at" });
    const items = within(within(section).getByRole("list")).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Awaze, Software Engineer",
      "IT University of Copenhagen, MSc · Frontend Developer · TA",
      "Opeepl, UX/UI Designer",
      "CopenhagenJS, Speaker, 2 talks",
      "ReDI School, Frontend teacher",
    ]);
  });

  it("renders the What I bring section", () => {
    renderLandingPage();
    expect(screen.getByRole("region", { name: "Think it through. Build it. Get it to users." })).toBeInTheDocument();
  });

  it("renders the Selected work section with an article per project", () => {
    renderLandingPage();
    const section = screen.getByRole("region", { name: "What I've worked on lately" });
    expect(within(section).getByRole("article", { name: "Zeeguu" })).toBeInTheDocument();
    expect(within(section).getByRole("article", { name: "Opeepl.com redesign" })).toBeInTheDocument();
  });

  it("shows at most five technologies, as plain list items", () => {
    renderLandingPage();
    const article = screen.getByRole("article", { name: "Zeeguu" });
    const tags = within(within(article).getByRole("list", { name: "Technologies" })).getAllByRole("listitem");
    expect(tags.map((tag) => tag.textContent)).toEqual(["React", "JavaScript", "CSS", "Styled Components", "HTML"]);
  });

  it("links the case study internally and live sites in a new tab", () => {
    renderLandingPage();
    const caseStudy = screen.getByRole("link", { name: /Read the case study\s?: Zeeguu/ });
    expect(caseStudy).toHaveAttribute("href", "/zeeguu");
    expect(caseStudy).not.toHaveAttribute("target");
    const live = screen.getByRole("link", { name: /Go to product\s?: Zeeguu \(opens in a new tab\)/ });
    expect(live).toHaveAttribute("href", "https://zeeguu.org/");
    expect(live).toHaveAttribute("target", "_blank");
    expect(live).toHaveAttribute("rel", "noopener noreferrer");
    const external = screen.getByRole("link", { name: /Go to product\s?: Opeepl.com redesign \(opens in a new tab\)/ });
    expect(external).toHaveAttribute("href", "https://www.opeepl.com/");
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("toggles a project's details, and has no toggle for a project without details", async () => {
    const user = userEvent.setup();
    renderLandingPage();
    const opeeplArticle = screen.getByRole("article", { name: "Opeepl.com redesign" });
    expect(within(opeeplArticle).queryByRole("button", { name: /details/ })).not.toBeInTheDocument();

    const toggle = within(screen.getByRole("article", { name: "Zeeguu" })).getByRole("button", { name: "Show details" });
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(panel).toHaveAttribute("inert");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveTextContent("Hide details");
    expect(panel).not.toHaveAttribute("inert");
    expect(panel).toHaveTextContent("Designed intuitive onboarding flows.");
  });

  it("ends with a contact band whose links open LinkedIn and GitHub in a new tab", () => {
    renderLandingPage();
    const band = screen.getByRole("region", { name: "Let's build something people can actually use" });
    const connect = within(band).getByRole("link", { name: /Let's connect\s*\(opens in a new tab\)/ });
    expect(connect).toHaveAttribute("href", "https://www.linkedin.com/in/iga-waclawska/");
    expect(connect).toHaveAttribute("target", "_blank");
    expect(connect).toHaveAttribute("rel", "noopener noreferrer");
    expect(within(band).getByRole("link", { name: "GitHub (opens in a new tab)" })).toHaveAttribute(
      "href",
      "https://github.com/igawaclawska"
    );
  });

  it("the footer's Back to top link scrolls up and moves focus to the page heading", async () => {
    const user = userEvent.setup();
    window.scrollTo = jest.fn();
    renderLandingPage();
    const footerNav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(footerNav).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "LinkedIn (opens in a new tab)",
      "GitHub (opens in a new tab)",
      "Back to top",
    ]);

    await user.click(within(footerNav).getByRole("link", { name: "Back to top" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });
});
