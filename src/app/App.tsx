import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import ProjectPage from "../pages/ProjectPage";
import ErrorBoundary from "./ErrorBoundary";
import { usePressFeedback } from "../shared/hooks/usePressFeedback";
import { useScrollRestoration } from "../shared/hooks/useScrollRestoration";
import "./App.css";

// A component, because the hook needs the router's location.
function ScrollRestoration() {
  useScrollRestoration();
  return null;
}

function App() {
  usePressFeedback();

  return (
    <Router>
      <ScrollRestoration />
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/:slug" element={<ProjectPage />} />
        </Routes>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
