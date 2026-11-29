import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { useProjects } from "../features/projects/hooks/useProjects";
import { getAssetUrl } from "../shared/utils/getAssetUrl";
import { scrollToSection } from "../shared/utils/scrollToSection";
import { isRestoringScroll } from "../shared/hooks/useScrollRestoration";
import Header from "../shared/components/Header";
import Navbar from "../shared/components/Navbar";
import Main from "../shared/components/Main";
import Section from "../shared/components/Section";
import Heading from "../shared/components/Heading";
import ProjectCard from "../features/projects/components/ProjectCard";
import ExperienceLogos from "../features/experience/components/ExperienceLogos";
import Button from "../shared/components/Button";
import Footer from "../shared/components/Footer";
import styles from "./LandingPage.module.css";

// A click counts too: choosing a nav link while the page is still loading must not be undone by a late re-scroll.
const USER_SCROLL_EVENTS = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

const LandingPage = () => {
  const projectsResult = useProjects();
  const { hash, key } = useLocation();
  const navigationType = useNavigationType();

  // Back/forward and reloads return to the saved position. Other arrivals at "/#id" scroll to the section here:
  // links from other pages, and loading the page at that address.
  const ownsScroll = Boolean(hash) && !isRestoringScroll(key, navigationType);
  const projectsStatus = projectsResult.status;

  useEffect(() => {
    if (!ownsScroll) return;
    let stopped = false;
    const scroll = () => {
      const element = document.getElementById(hash.slice(1));
      if (!stopped && element) scrollToSection(element, { animate: false });
    };
    const stop = () => {
      stopped = true;
    };

    // Scroll after the first paint, then again as fonts, projects and their images shift the layout,
    // until the user scrolls, presses a key or clicks.
    const frame = requestAnimationFrame(scroll);
    document.fonts?.ready.then(scroll);
    const pending = Array.from(document.images).filter((image) => !image.complete);
    for (const image of pending) image.addEventListener("load", scroll, { once: true });
    for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, stop, { passive: true });
    return () => {
      stop();
      cancelAnimationFrame(frame);
      for (const image of pending) image.removeEventListener("load", scroll);
      for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, stop);
    };
  }, [hash, ownsScroll, projectsStatus]);

  const handleScrollToSection = () => {
    const work = document.getElementById("work");
    if (work) scrollToSection(work);
  };

  return (
    <>
      <title>Iga Waclawska - Software Developer</title>
      <Header>
        <Navbar />
      </Header>
      <Main>
        <Section>
          <div className={styles.grid}>
            <div>
              <div>
                <h1 tabIndex={-1}>I develop user-first digital experiences</h1>
              </div>
              <p className={styles.subheadline}>
                I'm a Copenhagen-based
                <span className={styles.highlightedText}>
                  &#32;software developer&#32;
                </span>
                with a&nbsp;background in&nbsp;UX/UI design. I'm dedicated to
                building accessible, intuitive, and high-performing digital
                solutions. I work across web and mobile platforms using modern
                tech stacks such as JavaScript, TypeScript, React, React Native,
                and more.
              </p>

              <div>
                <Button onClick={handleScrollToSection}>See Projects</Button>
              </div>
            </div>
          </div>
        </Section>
        <ExperienceLogos />
        <Section id="work">
          <Heading level={2} tabIndex={-1}>
            Selected Work
          </Heading>
          {projectsResult.status === "loading" && <p>Loading projects…</p>}
          {projectsResult.status === "error" && <p>Could not load projects.</p>}
          {projectsResult.status === "success" &&
            projectsResult.data.map((project) => (
              <ProjectCard
                key={project.id}
                to={
                  project.kind === "internal" ? `/${project.slug}` : project.url
                }
                title={project.title}
                description={project.description}
                technologies={project.technologies}
                imageSrc={getAssetUrl(project.imageSrc)}
                isExternal={project.kind === "external"}
              />
            ))}
        </Section>
      </Main>
      <Footer />
    </>
  );
};

export default LandingPage;
