import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Check, Copy, Mail, Menu, X } from "lucide-react";
import { postProjectSearch, SEARCH_TOP_K, type SearchHit } from "./api/search";
import {
  architecture,
  profile,
  projectCategories,
  projects,
  roles,
  skillGroups,
  writingPreview,
  type PipelineNode,
  type Project,
  type ProjectCategory,
} from "./data";

const nav = [
  { href: "/#projects", label: "Projects" },
  { href: "/#architecture", label: "Architecture" },
  { href: "/#experience", label: "Experience" },
  { href: "/#writing", label: "Writing/Research" },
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

function HuggingFaceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
      <circle cx="12" cy="12" r="8" />
      <circle cx="9" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
      <path d="M8.8 14.2c.9 1.3 2 1.9 3.2 1.9s2.3-.6 3.2-1.9" strokeLinecap="round" />
    </svg>
  );
}

const socials = [
  { label: "GitHub", href: profile.links.github, icon: <GithubIcon /> },
  { label: "Hugging Face", href: profile.links.huggingface, icon: <HuggingFaceIcon /> },
  { label: "LinkedIn", href: profile.links.linkedin, icon: <LinkedinIcon /> },
  { label: "Email", href: `mailto:${profile.email}`, icon: <Mail size={16} strokeWidth={1.75} /> },
];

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
  const columns =
    nodes.length >= 5 ? "sm:grid-cols-3 lg:grid-cols-5" : nodes.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <ol className={`grid grid-cols-2 gap-2 ${columns}`}>
      {nodes.map((node, index) => (
        <li key={node.title} className="border border-line bg-bg px-3 py-2.5">
          <div className="font-mono text-[11px] tracking-[0.14em] text-accent">
            {String(index + 1).padStart(2, "0")}
          </div>
          <div className="mt-1 text-sm text-ink">{node.title}</div>
          <div className="mt-0.5 font-mono text-[11px] leading-snug text-muted">{node.note}</div>
        </li>
      ))}
    </ol>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="text-sm font-medium tracking-tight text-ink">
          {profile.name}
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Page">
          {nav.map((item) => (
            <Link key={item.href} to={item.href} className="text-sm text-muted hover:text-ink">
              {item.label}
            </Link>
          ))}
          <Link
            to="/#contact"
            className="bg-accent px-3 py-1.5 text-sm font-medium text-bg hover:brightness-110"
          >
            Resume / Contact
          </Link>
        </nav>
        <button
          type="button"
          className="inline-flex items-center gap-2 border border-line px-2.5 py-1.5 text-sm text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="border-t border-line px-5 py-3 md:hidden" aria-label="Page">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className="block py-2 text-sm text-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                to="/#contact"
                className="inline-flex bg-accent px-3 py-1.5 text-sm font-medium text-bg"
                onClick={() => setOpen(false)}
              >
                Resume / Contact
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
    <section id="top" className="mx-auto max-w-6xl px-5 pb-16 pt-14 md:pt-20">
      <div className="flex flex-wrap items-center gap-3">
        <p className="inline-flex items-center gap-2 border border-line bg-card px-2.5 py-1 font-mono text-[11px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {profile.availability}
        </p>
        <p className="font-mono text-[11px] text-muted">{profile.location}</p>
      </div>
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
            className="inline-flex h-9 w-9 items-center justify-center border border-line bg-card text-ink hover:border-accent hover:text-accent"
          >
            {item.icon}
          </a>
        ))}
      </div>
      <p className="mt-6 font-mono text-[12px] text-muted">Now · {profile.focus}</p>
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

function filterProjects(category: ProjectCategory | "All", query: string): Project[] {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return projects.filter((project) => {
    if (category !== "All" && project.category !== category) return false;
    if (tokens.length === 0) return true;
    const haystack = projectHaystack(project);
    return tokens.every((token) => haystack.includes(token));
  });
}

export function Projects() {
  const [category, setCategory] = useState<ProjectCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"filter" | "ranked">("filter");
  const [pending, setPending] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const requestId = useRef(0);

  const filtered = filterProjects(category, query);
  const rankedProjects =
    mode === "ranked"
      ? hits.flatMap((hit) => {
          const project = projects.find((item) => item.slug === hit.slug);
          return project ? [{ project, hit }] : [];
        })
      : [];
  const visible = mode === "ranked" ? rankedProjects.map((item) => item.project) : filtered;

  function selectCategory(next: ProjectCategory | "All") {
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
    });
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
    <section id="projects" className="mx-auto max-w-6xl px-5 pb-20">
      <header className="mb-6 max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Projects</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Featured engineering</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Filter by area or search the catalog. AI returns the closest {SEARCH_TOP_K} by term overlap. It does not call a model.
        </p>
      </header>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Project categories">
        {(["All", ...projectCategories] as const).map((item) => {
          const selected = category === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => selectCategory(item)}
              className={`border px-2.5 py-1 font-mono text-[11px] ${
                selected ? "border-accent bg-accent text-bg" : "border-line text-ink hover:border-accent"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <form
        className="mb-3 flex flex-col gap-2 sm:flex-row"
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
          className="border border-accent px-4 py-2 font-mono text-[12px] text-accent hover:bg-accent hover:text-bg disabled:opacity-60"
        >
          {pending ? "Matching…" : "AI"}
        </button>
      </form>
      <p className="mb-4 font-mono text-[11px] text-muted" aria-live="polite">
        {notice ??
          (mode === "filter" && query.trim() && filtered.length === 0
            ? `No exact match${category === "All" ? "" : ` in ${category}`}. AI ranks close projects, including typos.`
            : `${visible.length} project${visible.length === 1 ? "" : "s"}`)}
      </p>
      <div className="flex flex-col gap-4">
        {visible.map((project, index) => {
          const hit = rankedProjects.find((item) => item.project.slug === project.slug)?.hit;
          return (
          <article key={project.slug} className="border border-line bg-card p-5 md:p-6">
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
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">{project.problem}</p>
            <div className="mt-5">
              <h4 className="mb-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                System
              </h4>
              <Pipeline nodes={project.pipeline} />
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              {project.metrics.map((metric) => (
                <div key={metric.value} className="border-t border-line pt-3">
                  <dt className="font-mono text-2xl font-medium text-ink">{metric.value}</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-muted">{metric.label}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-muted">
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
    </section>
  );
}

export function Architecture() {
  return (
    <section id="architecture" className="mx-auto max-w-6xl px-5 pb-20">
      <header className="mb-6 max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Architecture</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Production shape</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{architecture.summary}</p>
      </header>
      <div className="border border-line bg-card p-5 md:p-6">
        <Pipeline nodes={architecture.stages} />
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {architecture.constraints.map((item) => (
            <li key={item.label} className="border-t border-line pt-3">
              <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">{item.label}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="skills-heading">
      <header className="mb-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Stack</p>
        <h2 id="skills-heading" className="mt-2 text-2xl font-semibold tracking-tight">
          Technical matrix
        </h2>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <div key={group.title} className="border border-line bg-card p-4">
            <h3 className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">{group.title}</h3>
            <ul className="mt-3 space-y-1.5">
              {group.items.map((item) => (
                <li key={item} className="text-sm text-ink">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-5 pb-20">
      <header className="mb-6 max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Experience</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Impact, not duties</h2>
      </header>
      <ol className="border-l border-line">
        {roles.map((role) => (
          <li key={role.org} className="relative pb-10 pl-6 last:pb-0">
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
    </section>
  );
}

export function Writing() {
  return (
    <section id="writing" className="mx-auto max-w-6xl px-5 pb-20">
      <header className="mb-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Writing / Research</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Notes from the work</h2>
      </header>
      <ul className="border-t border-line">
        {writingPreview.map((item) => (
          <li key={item.slug} className="grid gap-2 border-b border-line py-4 md:grid-cols-[5rem_1fr_auto] md:items-baseline md:gap-6">
            <p className="font-mono text-[12px] text-muted">{item.year}</p>
            <div>
              <h3 className="text-base font-medium text-ink">
                <Link to={`/writing/${item.slug}`} className="hover:text-accent">
                  {item.title}
                </Link>
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.detail}</p>
            </div>
            <p className="font-mono text-[12px] text-muted">{item.topic}</p>
          </li>
        ))}
      </ul>
      <Link
        to="/writing"
        className="mt-6 inline-flex border border-accent px-3 py-1.5 text-sm text-accent hover:bg-accent hover:text-bg"
      >
        More
      </Link>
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
                  className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink hover:border-accent hover:text-accent"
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
