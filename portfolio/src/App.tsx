import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Career, Footer, Hero, Nav, Notes, Projects, Skills } from "./components";
import { ContentProvider } from "./content-state";
import { WritingIndex, WritingPost } from "./writing";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      document.querySelector("main")?.scrollTo({ top: 0 });
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const target = document.getElementById(id);
    const scroller = document.querySelector("main");
    if (target instanceof HTMLElement && scroller instanceof HTMLElement) {
      const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      scroller.scrollTo({ top });
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function Home() {
  return (
    <main className="h-full snap-y snap-mandatory overflow-y-auto">
      <Hero />
      <Projects />
      <Skills />
      <Career />
      <Notes />
    </main>
  );
}

export default function App() {
  const location = useLocation();

  const home = location.pathname === "/";

  return (
    <div className="h-dvh overflow-hidden pt-14">
      <ScrollManager />
      <a
        href="/#projects"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-30 focus:bg-accent focus:px-3 focus:py-2 focus:text-bg"
      >
        Skip to projects
      </a>
      <Nav />
      <ContentProvider>
      <div className="h-full overflow-y-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/writing" element={<WritingIndex />} />
          <Route path="/writing/:slug" element={<WritingPost />} />
        </Routes>
        {home ? null : <Footer />}
      </div>
      </ContentProvider>
    </div>
  );
}
