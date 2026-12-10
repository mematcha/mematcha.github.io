import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Architecture, Experience, Footer, Hero, Nav, Projects, Skills, Writing } from "./components";
import { WritingIndex, WritingPost } from "./writing";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const scroll = () => document.getElementById(id)?.scrollIntoView();
    scroll();
    const timer = window.setTimeout(scroll, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

function Home() {
  return (
    <main>
      <Hero />
      <Projects />
      <Architecture />
      <Skills />
      <Experience />
      <Writing />
    </main>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <a
        href="/#projects"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-30 focus:bg-accent focus:px-3 focus:py-2 focus:text-bg"
      >
        Skip to projects
      </a>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/writing" element={<WritingIndex />} />
        <Route path="/writing/:slug" element={<WritingPost />} />
      </Routes>
      <Footer />
    </>
  );
}
