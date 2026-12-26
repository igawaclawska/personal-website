import { useParams } from "react-router-dom";
import { useProjectPage } from "../features/projects/hooks/useProjectPage";
import CaseStudy from "../features/projects/components/CaseStudy";
import ContactBand from "../features/contact/components/ContactBand";
import Header from "../shared/components/Header";
import Navbar from "../shared/components/Navbar";
import Main from "../shared/components/Main";
import Section from "../shared/components/Section";
import Footer from "../shared/components/Footer";
import { useScrollRestoration } from "../shared/hooks/useScrollRestoration";

const ProjectPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const pageResult = useProjectPage(slug);
  useScrollRestoration(pageResult.status !== "loading");

  if (pageResult.status === "loading") {
    return null;
  }

  if (pageResult.status === "not-found" || pageResult.status === "error") {
    return (
      <>
        <Header>
          <Navbar />
        </Header>
        <Main>
          <Section>
            <p>Project not found.</p>
          </Section>
        </Main>
        <Footer />
      </>
    );
  }

  const { detail } = pageResult.data;

  return (
    <>
      <title>{detail.pageTitle}</title>
      <meta name="description" content={detail.hero.lede} />
      <Header>
        <Navbar />
      </Header>
      <Main>
        <CaseStudy caseStudy={detail} />
        <ContactBand />
      </Main>
      <Footer underBand />
    </>
  );
};

export default ProjectPage;
