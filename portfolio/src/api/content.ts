import { notes, projects, skillGroups, type Project } from "../data";

export type StackGroup = {
  id: string;
  title: string;
  items: string[];
  sortOrder: number;
};

export type Post = {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  tags: string[];
  sortOrder: number;
};

export type Catalog = {
  projects: Project[];
  stackGroups: StackGroup[];
  posts: Post[];
};

/** Local dev stays on data.ts unless VITE_DATA_SOURCE=api. Production sets that flag. */
export function usesApi(): boolean {
  const flag = import.meta.env.VITE_DATA_SOURCE;
  if (flag === "mock") return false;
  if (flag === "api") return true;
  return !import.meta.env.DEV;
}

export function mockCatalog(): Catalog {
  return {
    projects: projects.map((project) => ({ ...project })),
    stackGroups: skillGroups.map((group, index) => ({
      id: group.title,
      title: group.title,
      items: [...group.items],
      sortOrder: index,
    })),
    posts: notes.map((note, index) => ({
      id: note.slug,
      title: note.title,
      subtitle: note.detail,
      url: `/writing/${note.slug}`,
      tags: [note.topic],
      sortOrder: index,
    })),
  };
}

export async function loadCatalog(): Promise<Catalog> {
  if (!usesApi()) return mockCatalog();
  const base = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
  if (!base) throw new Error("API URL is missing.");
  const response = await fetch(`${base}/api/catalog`);
  if (!response.ok) throw new Error("Could not load the catalog.");
  const body: unknown = await response.json();
  if (!body || typeof body !== "object") throw new Error("Could not load the catalog.");
  const record = body as Partial<Catalog>;
  return {
    projects: record.projects ?? [],
    stackGroups: record.stackGroups ?? [],
    posts: record.posts ?? [],
  };
}
