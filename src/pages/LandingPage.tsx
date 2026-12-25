import { type MouseEvent, useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { useProjects } from "../features/projects/hooks/useProjects";
import { isPlainClick, scrollToSection } from "../shared/utils/scrollToSection";
import { isRestoringScroll } from "../shared/hooks/useScrollRestoration";
import Header from "../shared/components/Header";
import Navbar from "../shared/components/Navbar";
import Main from "../shared/components/Main";
import AboutSection from "../features/about/components/AboutSection";
import SelectedWork from "../features/projects/components/SelectedWork";
import ExperienceLogos from "../features/experience/components/ExperienceLogos";
import ExperienceTimeline from "../features/experience/components/ExperienceTimeline";
import SkillsSection from "../features/skills/components/SkillsSection";
import ContactBand from "../features/contact/components/ContactBand";
import HeroIllustration from "../features/hero/components/HeroIllustration";
import AvailabilityPill from "../shared/components/AvailabilityPill";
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

  // In-page links: a smooth scroll that focuses the section heading, and a replaced (not pushed) URL hash.
  const goToSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const element = document.getElementById(id);
    if (!element || !isPlainClick(event)) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", `#${id}`);
    scrollToSection(element);
  };

  return (
    <>
      <title>Iga Waclawska - Software Engineer</title>
      <Header>
        <Navbar />
      </Header>
      <Main>
        <div className={styles.firstScreen}>
          <section className={`container ${styles.hero}`}>
            <div className={styles.heroText}>
              <AvailabilityPill
                text="Open to software engineering roles · Greater Copenhagen"
                shortText="Open to engineering roles · Copenhagen"
              />
              <h1 className={styles.title} tabIndex={-1}>
                I&nbsp;build <span className={styles.highlight}>intuitive</span>{" "}
                <br />
                web &amp; mobile apps
              </h1>
              <p className={styles.intro}>
                <span className={styles.highlightedText}>Software engineer</span> with a&nbsp;background in UX/UI
                design. I&nbsp;work with TypeScript, React, React Native, and more.
              </p>
              <div className={styles.actions}>
                <Button variant="primary" href="#contact" arrow="→" onClick={(event) => goToSection(event, "contact")}>
                  Let's connect
                </Button>
                <Button variant="secondary" href="#work" arrow="↓" onClick={(event) => goToSection(event, "work")}>
                  See Projects
                </Button>
              </div>
            </div>
            <HeroIllustration />
          </section>
          <ExperienceLogos />
        </div>
        <AboutSection />
        <SelectedWork projects={projectsResult} />
        <ExperienceTimeline />
        <SkillsSection />
        <ContactBand />
      </Main>
      <Footer underBand />
    </>
  );
};

export default LandingPage;
