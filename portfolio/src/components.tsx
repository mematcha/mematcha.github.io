import { useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Check, ChevronDown, Copy, Mail, Menu, Moon, Search, Sun, X } from "lucide-react";
import { postProjectSearch, SEARCH_TOP_K, type SearchHit } from "./api/search";
import type { Post } from "./api/content";
import { AsciiDonut } from "./AsciiDonut";
import { education, profile, roles, type PipelineNode, type Project } from "./data";
import { useContent } from "./content-state";

const nav = [
  { href: "/#projects", label: "Projects" },
  { href: "/#skills", label: "Stack" },
  { href: "/#experience", label: "Experience" },
  { href: "/#writing", label: "Notes" },
];

function GithubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
      <path d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.8v2.1h.05c.53-1 1.84-2.1 3.79-2.1 4.05 0 4.8 2.67 4.8 6.14V24h-4v-7.7c0-1.84-.03-4.2-2.56-4.2-2.56 0-2.95 2-2.95 4.06V24h-4V8.5z" />
    </svg>
  );
}

const socials = [
  { label: "GitHub", href: profile.links.github, icon: <GithubIcon /> },
  { label: "LinkedIn", href: profile.links.linkedin, icon: <LinkedinIcon /> },
  { label: "Email", href: `mailto:${profile.email}`, icon: <Mail size={16} strokeWidth={1.75} /> },
];

function ScreenDown({ href, label }: { href: string; label: string }) {
  function go(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const target = document.querySelector(href);
    const scroller = document.querySelector("main");
    if (!(target instanceof HTMLElement) || !(scroller instanceof HTMLElement)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.style.scrollSnapType = "none";
    scroller.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    const restore = () => {
      scroller.style.scrollSnapType = "";
      scroller.removeEventListener("scrollend", restore);
    };
    if (reduced) {
      restore();
      return;
    }
    scroller.addEventListener("scrollend", restore);
  }

  return (
    <div className="flex shrink-0 justify-center pt-2 pb-3">
      <a
        href={href}
        aria-label={`Next: ${label}`}
        onClick={go}
        className="group relative inline-flex h-10 w-10 items-center justify-center text-muted hover:text-accent"
      >
        <span className="pointer-events-none absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden="true">
          <span className="down-dot" />
          <span className="down-dot" />
          <span className="down-dot" />
        </span>
        <ChevronDown size={26} strokeWidth={2.75} aria-hidden="true" className="relative -translate-y-0.5" />
      </a>
    </div>
  );
}

function External({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-mono text-[12px] text-muted hover:text-accent"
    >
      {children}
      <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
    </a>
  );
}

export function Pipeline({ nodes }: { nodes: PipelineNode[] }) {
  const wide =
    nodes.length >= 5 ? "xl:grid-cols-5" : nodes.length === 3 ? "md:grid-cols-3" : "xl:grid-cols-4";

  return (
    <>
      <p className="font-mono text-[12px] leading-relaxed text-ink md:hidden">
        {nodes.map((node) => node.title).join(" → ")}
      </p>
      <ol className={`hidden gap-2 md:grid md:grid-cols-3 ${wide}`}>
        {nodes.map((node, index) => (
          <li key={node.title} className="min-w-0 border border-line bg-bg px-3 py-2.5">
            <div className="font-mono text-[11px] tracking-[0.14em] text-accent">
              {String(index + 1).padStart(2, "0")}
            </div>
            <div className="mt-1 text-sm text-ink">{node.title}</div>
            <div className="mt-0.5 font-mono text-[11px] leading-snug text-muted">{node.note}</div>
          </li>
        ))}
      </ol>
    </>
  );
}

function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === "light");

  function toggle() {
    const next = light ? "dark" : "light";
    if (next === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    localStorage.setItem("theme", next);
    setLight(next === "light");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={light}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      className="inline-flex h-11 w-11 items-center justify-center border border-line text-ink hover:border-accent hover:text-accent"
    >
      {light ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
    </button>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-bg">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="text-sm font-medium tracking-tight text-ink">
          {profile.name}
        </Link>
        <div className="flex items-center gap-6">
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Page">
          {nav.map((item) => (
            <Link key={item.href} to={item.href} className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
              {item.label}
            </Link>
          ))}
          <Link
            to="/#writing"
            className="inline-flex min-h-11 items-center bg-accent px-3 text-sm font-medium text-bg hover:brightness-110"
          >
            Contact
          </Link>
        </nav>
        <ThemeToggle />
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 border border-line px-3 text-sm text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          {open ? "Close" : "Menu"}
        </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" className="border-t border-line px-5 py-3 lg:hidden" aria-label="Page">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className="flex min-h-11 items-center text-sm text-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                to="/#writing"
                className="inline-flex min-h-11 items-center bg-accent px-3 text-sm font-medium text-bg"
                onClick={() => setOpen(false)}
              >
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="screen relative flex flex-col overflow-hidden">
      <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center px-5 py-6">
      <AsciiDonut />
      <p className="inline-flex max-w-full items-start gap-2 self-start border border-line bg-card px-2.5 py-1 font-mono text-[11px] leading-relaxed text-muted">
        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
        {profile.availability}
      </p>
      <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
        {profile.name}
      </h1>
      <p className="mt-3 text-lg text-accent sm:text-xl">{profile.role}</p>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{profile.value}</p>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {socials.map((item) => (
          <a
            key={item.label}
            href={item.href}
            aria-label={item.label}
            target={item.href.startsWith("mailto:") ? undefined : "_blank"}
            rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
            className="inline-flex h-11 w-11 items-center justify-center border border-line bg-card text-ink hover:border-accent hover:text-accent"
          >
            {item.icon}
          </a>
        ))}
      </div>
      </div>
      <ScreenDown href="#projects" label="Projects" />
    </section>
  );
}

function projectHaystack(project: Project): string {
  return [
    project.title,
    project.category,
    project.problem,
    project.tradeoff,
    project.stack.join(" "),
    project.pipeline.map((node) => `${node.title} ${node.note}`).join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

function filterProjects(catalog: Project[], category: string | "All", query: string): Project[] {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter((project) => {
    if (category !== "All" && project.category !== category) return false;
    if (tokens.length === 0) return true;
    const haystack = projectHaystack(project);
    return tokens.every((token) => haystack.includes(token));
  });
}

export function Projects() {
  const { projects, error } = useContent();
  const categories = [...new Set(projects.map((project) => project.category).filter(Boolean))];
  const [category, setCategory] = useState<string | "All">("All");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"filter" | "ranked">("filter");
  const [pending, setPending] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const requestId = useRef(0);

  const filtered = filterProjects(projects, category, query);
  const rankedProjects =
    mode === "ranked"
      ? hits.flatMap((hit) => {
          const project = projects.find((item) => item.slug === hit.slug);
          return project ? [{ project, hit }] : [];
        })
      : [];
  const visible = mode === "ranked" ? rankedProjects.map((item) => item.project) : filtered;

  function selectCategory(next: string | "All") {
    requestId.current += 1;
    setCategory(next);
    setMode("filter");
    setHits([]);
    setPending(false);
    setNotice(null);
  }

  function editQuery(next: string) {
    requestId.current += 1;
    setQuery(next);
    setMode("filter");
    setHits([]);
    setPending(false);
    setNotice(null);
  }

  async function rankProjects() {
    const trimmed = query.trim();
    if (!trimmed) {
      setNotice("Type a query first.");
      return;
    }
    const id = requestId.current + 1;
    requestId.current = id;
    setPending(true);
    setNotice(null);
    const response = await postProjectSearch({
      query: trimmed,
      k: SEARCH_TOP_K,
      category: category === "All" ? null : category,
    }, projects);
    if (id !== requestId.current) return;
    setHits(response.hits);
    setMode("ranked");
    setPending(false);
    setNotice(
      response.hits.length === 0
        ? `No close match for “${response.query}”.`
        : `Top ${response.hits.length} for “${response.query}” · term overlap, via ${response.endpoint}`,
    );
  }

  return (
    <section id="projects" className="screen flex flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 pt-6 pb-4 sm:px-5 sm:pt-14 sm:pb-8">
      <header className="mb-4 max-w-2xl sm:mb-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Projects</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">Featured engineering</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted sm:line-clamp-none">
          Filter by area or search the catalog. AI returns the closest {SEARCH_TOP_K} by term overlap. It does not call a model.
        </p>
      </header>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Project categories">
        {(["All", ...categories] as const).map((item) => {
          const selected = category === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => selectCategory(item)}
              className={`border px-2.5 py-1.5 font-mono text-[11px] ${
                selected ? "border-accent bg-accent text-bg" : "border-line text-ink hover:border-accent"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <form
        className="mb-3 flex flex-row gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void rankProjects();
        }}
      >
        <label className="sr-only" htmlFor="project-search">
          Search projects
        </label>
        <input
          id="project-search"
          value={query}
          onChange={(event) => editQuery(event.target.value)}
          placeholder="Search title, stack, or problem"
          className="w-full border border-line bg-card px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-accent"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label={pending ? "Matching" : "Search projects"}
          className="inline-flex shrink-0 items-center justify-center border border-accent px-2.5 text-accent hover:bg-accent hover:text-bg disabled:opacity-60"
        >
          <Search size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </form>
      <p className="mb-4 font-mono text-[11px] text-muted" aria-live="polite">
        {notice ??
          (error
            ? error
            : mode === "filter" && query.trim() && filtered.length === 0
            ? `No exact match${category === "All" ? "" : ` in ${category}`}. AI ranks close projects, including typos.`
            : `${visible.length} project${visible.length === 1 ? "" : "s"}`)}
      </p>
      <div className="pane flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {visible.map((project, index) => {
          const hit = rankedProjects.find((item) => item.project.slug === project.slug)?.hit;
          return (
          <article key={project.slug} className="min-w-0 shrink-0 border border-line bg-card p-3 sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] tracking-[0.14em] text-muted">
                  {String(index + 1).padStart(2, "0")}
                  <span className="ml-2 text-accent">{project.category}</span>
                  {hit ? <span className="ml-2 text-muted">matched {hit.matched.join(", ")}</span> : null}
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight">{project.title}</h3>
              </div>
              <div className="flex flex-wrap gap-4">
                {project.links.map((link) => (
                  <External key={link.label} href={link.href}>
                    {link.label}
                  </External>
                ))}
              </div>
            </div>
            <p className="mt-3 line-clamp-3 max-w-3xl text-sm leading-relaxed text-muted lg:line-clamp-none">{project.problem}</p>
            <div className="mt-5">
              <h4 className="mb-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                System
              </h4>
              <Pipeline nodes={project.pipeline} />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-4">
              {project.metrics.map((metric) => (
                <div key={metric.value} className="min-w-0 border-t border-line pt-3">
                  <dt className="font-mono text-base font-medium text-ink sm:text-2xl">{metric.value}</dt>
                  <dd className="mt-1 line-clamp-3 text-[11px] leading-snug text-muted sm:text-xs">{metric.label}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted lg:line-clamp-none">
              <span className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">Trade-off · </span>
              {project.tradeoff}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <li
                  key={item}
                  className="border border-line px-2 py-0.5 font-mono text-[11px] text-ink"
                >
                  {item}
                </li>
              ))}
            </ul>
          </article>
          );
        })}
      </div>
      </div>
      <ScreenDown href="#skills" label="Stack" />
    </section>
  );
}

export function Skills() {
  const { stackGroups, error } = useContent();
  return (
    <section id="skills" className="screen flex flex-col" aria-labelledby="skills-heading">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-5 sm:py-8">
      <div className="flex min-h-0 flex-1 flex-col justify-center">
      <header className="mb-4 shrink-0 sm:mb-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Stack</p>
        <h2 id="skills-heading" className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
          Technical matrix
        </h2>
        {error ? <p className="mt-2 font-mono text-[11px] text-muted">{error}</p> : null}
      </header>
      <div className="grid grid-cols-2 items-stretch gap-2 sm:gap-4 lg:grid-cols-4">
        {stackGroups.map((group) => (
          <div key={group.id} className="flex h-full min-h-52 min-w-0 flex-col border border-line bg-card p-3 sm:min-h-60 sm:p-4">
            <h3 className="font-mono text-[10px] tracking-[0.12em] text-accent uppercase sm:text-[11px] sm:tracking-[0.14em]">{group.title}</h3>
            <ul className="mt-3 space-y-1.5">
              {group.items.map((item) => (
                <li key={item} className="text-xs text-ink sm:text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      </div>
      <div id="architecture" className="mt-4 min-h-16 shrink-0" />
      </div>
      <ScreenDown href="#experience" label="Experience" />
    </section>
  );
}

export function Experience() {
  return (
    <div>
      <header className="mb-6 max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Experience</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Impact, not duties</h2>
      </header>
      <ol className="border-l border-line">
        {roles.map((role) => (
          <li key={role.org} className="relative pb-6 pl-6 last:pb-0 sm:pb-10">
            <span className="absolute top-1.5 -left-1 h-2 w-2 bg-accent" aria-hidden="true" />
            <p className="font-mono text-[12px] text-muted">{role.period}</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight">
              {role.title}
              <span className="font-normal text-muted"> · {role.org}</span>
            </h3>
            <p className="font-mono text-[11px] text-muted">{role.place}</p>
            <ul className="mt-3 space-y-2">
              {role.points.map((point) => (
                <li key={point} className="text-sm leading-relaxed text-muted">
                  {point}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Education() {
  return (
    <div id="education">
      <header className="mb-6 max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Education</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Degrees</h2>
      </header>
      <ol className="border-l border-line">
        {education.map((item) => (
          <li key={item.org} className="relative pb-10 pl-6 last:pb-0">
            <span className="absolute top-1.5 -left-1 h-2 w-2 bg-accent" aria-hidden="true" />
            <p className="font-mono text-[12px] text-muted">{item.period}</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight">
              {item.degree}
              <span className="font-normal text-muted"> · {item.org}</span>
            </h3>
            <p className="font-mono text-[11px] text-muted">{item.place}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Career() {
  return (
    <section id="experience" className="screen flex flex-col">
      <div className="pane mx-auto grid min-h-0 w-full max-w-6xl flex-1 content-start gap-10 overflow-y-auto px-5 py-6 lg:grid-cols-2">
        <Experience />
        <Education />
      </div>
      <ScreenDown href="#writing" label="Notes" />
    </section>
  );
}

function PostAnchor({ post, className, children }: { post: Post; className?: string; children: string }) {
  if (post.url.startsWith("https://")) {
    return (
      <a href={post.url} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={post.url} className={className}>
      {children}
    </Link>
  );
}

export function Writing() {
  const { posts } = useContent();
  const preview = posts.slice(0, 3);
  return (
    <div>
      <header className="mb-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Writing / Research</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Notes from the work</h2>
      </header>
      <ul className="border-t border-line">
        {preview.map((post) => (
          <li key={post.id} className="grid gap-2 border-b border-line py-4 md:grid-cols-[1fr_auto] md:items-baseline md:gap-6">
            <div>
              <h3 className="text-base font-medium text-ink">
                <PostAnchor post={post} className="hover:text-accent">
                  {post.title}
                </PostAnchor>
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{post.subtitle}</p>
            </div>
            <p className="font-mono text-[12px] text-muted">{post.tags.join(" · ")}</p>
          </li>
        ))}
      </ul>
      <Link
        to="/writing"
        className="mt-6 inline-flex border border-accent px-3 py-1.5 text-sm text-accent hover:bg-accent hover:text-bg"
      >
        More
      </Link>
    </div>
  );
}

export function Notes() {
  return (
    <section id="writing" className="screen flex flex-col">
      <div className="pane mx-auto min-h-0 w-full max-w-6xl flex-1 overflow-y-auto px-5 py-8">
        <Writing />
      </div>
      <Footer />
    </section>
  );
}

export function Footer() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <footer id="contact" className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Contact</p>
          <p className="mt-2 text-lg font-medium">{profile.email}</p>
          <button
            type="button"
            onClick={copyEmail}
            className="mt-3 inline-flex items-center gap-2 border border-line bg-card px-3 py-1.5 text-sm text-ink hover:border-accent"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? "Copied" : "Copy email"}
          </button>
          <p className="sr-only" aria-live="polite">
            {copied ? "Email copied" : ""}
          </p>
        </div>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <ul className="flex gap-2">
            {socials.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
                  className="inline-flex h-11 w-11 items-center justify-center border border-line text-ink hover:border-accent hover:text-accent"
                >
                  {item.icon}
                </a>
              </li>
            ))}
          </ul>
          <p className="font-mono text-[11px] text-muted">© {new Date().getFullYear()} {profile.name}</p>
        </div>
      </div>
    </footer>
  );
}
