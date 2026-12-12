import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { notes } from "./data";
import { useContent } from "./content-state";

function matches(post: { title: string; subtitle: string; tags: string[] }, tag: string, query: string): boolean {
  if (tag !== "All" && !post.tags.includes(tag)) return false;
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = [post.title, post.subtitle, post.tags.join(" ")].join(" ").toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

export function WritingIndex() {
  const { posts } = useContent();
  const tags = [...new Set(posts.flatMap((post) => post.tags))];
  const [tag, setTag] = useState("All");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => posts.filter((post) => matches(post, tag, query)), [posts, tag, query]);

  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">Writing / Research</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Notes from the work</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        {posts.length} notes. Filter by tag or search the titles.
      </p>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Note tags">
        {["All", ...tags].map((item) => {
          const selected = tag === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => setTag(item)}
              className={`border px-2.5 py-1 font-mono text-[11px] ${
                selected ? "border-accent bg-accent text-bg" : "border-line text-ink hover:border-accent"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <form className="mt-3" onSubmit={(event) => event.preventDefault()}>
        <label className="sr-only" htmlFor="note-search">
          Search notes
        </label>
        <input
          id="note-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search titles and notes"
          className="w-full border border-line bg-card px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-accent"
        />
      </form>
      <p className="mt-3 font-mono text-[11px] text-muted" aria-live="polite">
        {visible.length === 0
          ? "No notes match."
          : `${visible.length} note${visible.length === 1 ? "" : "s"}`}
      </p>
      <ul className="mt-2 border-t border-line">
        {visible.map((post) => {
          const external = post.url.startsWith("https://");
          const body = (
            <>
              <span>
                <span className="block text-base font-medium text-ink">{post.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{post.subtitle}</span>
              </span>
              <span className="font-mono text-[12px] text-muted">{post.tags.join(" · ")}</span>
            </>
          );
          return (
            <li key={post.id} className="border-b border-line">
              {external ? (
                <a
                  href={post.url}
                  target="_blank"
                  rel="noreferrer"
                  className="grid gap-2 py-4 hover:text-accent md:grid-cols-[1fr_auto] md:items-baseline md:gap-6"
                >
                  {body}
                </a>
              ) : (
                <Link
                  to={post.url}
                  className="grid gap-2 py-4 hover:text-accent md:grid-cols-[1fr_auto] md:items-baseline md:gap-6"
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export function WritingPost() {
  const { slug } = useParams();
  const note = notes.find((item) => item.slug === slug);

  if (!note) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="text-2xl font-semibold tracking-tight">Note not found</h1>
        <Link to="/writing" className="mt-6 inline-flex text-sm text-accent hover:underline">
          Back to notes
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-14">
      <Link to="/writing" className="font-mono text-[12px] text-muted hover:text-accent">
        Notes
      </Link>
      <p className="mt-6 font-mono text-[12px] text-muted">
        {note.year}
        <span className="ml-3 text-accent">{note.topic}</span>
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{note.title}</h1>
      <div className="mt-8 space-y-5">
        {note.body.map((paragraph) => (
          <p key={paragraph} className="text-base leading-relaxed text-muted">
            {paragraph}
          </p>
        ))}
      </div>
    </main>
  );
}
