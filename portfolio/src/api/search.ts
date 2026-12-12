import type { Project } from "../data";

/** Fake frontend route. Nothing is sent off the page. */
export const SEARCH_ENDPOINT = "/api/search";

export const SEARCH_TOP_K = 3;

export type SearchRequest = {
  query: string;
  k?: number;
  category?: string | null;
};

export type SearchHit = {
  slug: string;
  score: number;
  matched: string[];
};

export type SearchResponse = {
  endpoint: typeof SEARCH_ENDPOINT;
  query: string;
  k: number;
  hits: SearchHit[];
};

const SYNONYMS: Record<string, string[]> = {
  llm: ["vllm", "qlora", "llama", "model"],
  rag: ["retrieval", "qdrant", "grounded", "rerank", "bm25"],
  search: ["retrieval", "qdrant", "bm25", "embed"],
  latency: ["p95", "p50", "slo", "cold"],
  fraud: ["redis", "flink", "kafka", "onnx"],
  eval: ["evaluation", "pytest", "rubric", "judge"],
  frontend: ["react", "typescript", "vite"],
  serving: ["vllm", "onnx", "replica", "batch"],
  gpu: ["vllm", "awq", "quant", "replica"],
  billing: ["rollup", "usage", "finance"],
};

function buildVocab(catalog: Project[]): string[] {
  const words = new Set<string>(Object.keys(SYNONYMS));
  for (const values of Object.values(SYNONYMS)) {
    for (const value of values) words.add(value);
  }
  for (const project of catalog) {
    for (const token of tokenize(projectText(project))) {
      if (token.length >= 4) words.add(token);
    }
  }
  return [...words];
}

function projectText(project: Project): string {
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

function tokenize(value: string): string[] {
  return value.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [];
}

function levenshtein(left: string, right: string): number {
  const rows = left.length + 1;
  const cols = right.length + 1;
  const grid: number[] = Array.from({ length: cols }, (_, index) => index);
  for (let i = 1; i < rows; i += 1) {
    let previous = grid[0] ?? 0;
    grid[0] = i;
    for (let j = 1; j < cols; j += 1) {
      const current = grid[j] ?? 0;
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      grid[j] = Math.min((grid[j] ?? 0) + 1, (grid[j - 1] ?? 0) + 1, previous + cost);
      previous = current;
    }
  }
  return grid[cols - 1] ?? 0;
}

function expand(token: string, vocab: string[]): string[] {
  const forms = new Set<string>([token]);
  for (const [key, values] of Object.entries(SYNONYMS)) {
    if (token === key || values.includes(token)) {
      forms.add(key);
      for (const value of values) forms.add(value);
    }
  }
  if (token.length >= 5) {
    for (const word of vocab) {
      if (Math.abs(word.length - token.length) > 1 || word.length < 5) continue;
      if (levenshtein(token, word) <= 1) forms.add(word);
    }
  }
  return [...forms];
}

function fieldScore(project: Project, form: string): number {
  const title = project.title.toLowerCase();
  const category = project.category.toLowerCase();
  const stack = project.stack.join(" ").toLowerCase();
  const body = `${project.problem} ${project.tradeoff} ${project.pipeline
    .map((node) => `${node.title} ${node.note}`)
    .join(" ")}`.toLowerCase();
  if (title.includes(form)) return 6;
  if (category.includes(form)) return 5;
  if (stack.includes(form)) return 5;
  if (body.includes(form)) return 2;
  return 0;
}

function rank(request: SearchRequest, catalog: Project[]): SearchHit[] {
  const tokens = tokenize(request.query);
  const vocab = buildVocab(catalog);
  const pool = request.category
    ? catalog.filter((project) => project.category === request.category)
    : catalog;

  const hits = pool
    .map((project) => {
      let score = 0;
      const matched: string[] = [];
      for (const token of tokens) {
        let best = 0;
        let label = token;
        for (const form of expand(token, vocab)) {
          const next = fieldScore(project, form);
          if (next > best) {
            best = next;
            label = form === token ? token : form;
          }
        }
        if (best > 0) {
          score += best;
          matched.push(label);
        }
      }
      return { slug: project.slug, score, matched: [...new Set(matched)] };
    })
    .filter((hit) => hit.score > 0)
    .sort((left, right) => right.score - left.score || left.slug.localeCompare(right.slug));

  return hits.slice(0, request.k ?? SEARCH_TOP_K);
}

/**
 * Stand-in for POST /api/search.
 * Resolves after a short delay with the top-k catalog matches.
 */
export function postProjectSearch(request: SearchRequest, catalog: Project[]): Promise<SearchResponse> {
  const k = request.k ?? SEARCH_TOP_K;
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        endpoint: SEARCH_ENDPOINT,
        query: request.query.trim(),
        k,
        hits: rank({ ...request, k }, catalog),
      });
    }, 320);
  });
}
