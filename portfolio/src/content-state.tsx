import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadCatalog, mockCatalog, usesApi, type Catalog } from "./api/content";

type ContentValue = Catalog & { error: string | null };

const empty: Catalog = { projects: [], stackGroups: [], posts: [] };
const ContentContext = createContext<ContentValue>({ ...empty, error: null });

export function ContentProvider({ children }: { children: ReactNode }) {
  const remote = usesApi();
  const [catalog, setCatalog] = useState<Catalog>(remote ? empty : mockCatalog());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!remote) return;
    let cancelled = false;
    loadCatalog()
      .then((next) => {
        if (!cancelled) setCatalog(next);
      })
      .catch(() => {
        if (!cancelled) setError("The catalog could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [remote]);

  return <ContentContext.Provider value={{ ...catalog, error }}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentValue {
  return useContext(ContentContext);
}
