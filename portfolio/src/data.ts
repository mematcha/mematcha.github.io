export const profile = {
  name: "Sathwik Matcha",
  role: "Full-Stack Engineer | Machine Learning & AI",
  location: "Remote",
  availability: "Open to software and ML engineering roles",
  value:
    "I'm a full-stack software engineer specializing in machine learning and AI. I ship production software across APIs, real-time product features, and applied ML systems, including large language models, retrieval-augmented generation, and document understanding. That depth comes from two years building a high-traffic trading platform and from production ML work on document and retrieval systems.",
  focus: "Java, Python, and React services at Saayam For All.",
  email: "sathwikmatcha246@gmail.com",
  links: {
    github: "https://github.com/mematcha",
    linkedin: "https://www.linkedin.com/in/sathwik-matcha",
  },
};

export const education = [
  {
    period: "Dec 2025",
    degree: "Master of Science in Information Systems",
    org: "Northeastern University",
    place: "Boston, MA",
  },
  {
    period: "Aug 2021",
    degree: "Bachelor of Technology in Civil Engineering",
    org: "Indian Institute of Technology Bombay",
    place: "Mumbai, India",
  },
];

export type PipelineNode = {
  title: string;
  note: string;
};

export type Metric = {
  value: string;
  label: string;
};

export const projectCategories = ["Retrieval", "Serving", "Data", "Evaluation", "Frontend"] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export type Project = {
  slug: string;
  title: string;
  category: string;
  problem: string;
  pipeline: PipelineNode[];
  metrics: Metric[];
  tradeoff: string;
  stack: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "harbor-search",
    title: "Harbor Search",
    category: "Retrieval",
    problem:
      "Keyword search over 1.8M internal documents missed paraphrases. Analysts re-ran queries and pasted chunks into answers by hand.",
    pipeline: [
      { title: "Parse", note: "object store → chunks" },
      { title: "Embed", note: "bge-large, cached" },
      { title: "Index", note: "Qdrant hybrid" },
      { title: "Rerank", note: "top 20 cross-encoder" },
      { title: "Serve", note: "FastAPI" },
    ],
    metrics: [
      { value: "89%", label: "groundedness · was 61% on 400 queries" },
      { value: "96ms", label: "p95 retrieval · was 420ms" },
      { value: "0.81", label: "nDCG@10 · hybrid dense + BM25" },
    ],
    tradeoff:
      "A fine-tuned bi-encoder gained 1.4 nDCG and a week of labeling. Hybrid BM25 plus the base embedder closed most of the gap, so the fine-tune stayed offline.",
    stack: ["PyTorch", "bge", "Qdrant", "FastAPI", "Docker"],
    links: [
      { label: "GitHub", href: "https://github.com/mematcha/harbor-search" },
      { label: "Write-up", href: "https://github.com/mematcha/harbor-search#readme" },
    ],
  },
  {
    slug: "relay-8b",
    title: "Relay-8B",
    category: "Serving",
    problem:
      "Support macros were static. A 70B model was accurate enough, and it missed the 800ms response SLO as soon as traffic bunched up.",
    pipeline: [
      { title: "Label", note: "intent + slots" },
      { title: "Adapt", note: "QLoRA, Llama 3.1 8B" },
      { title: "Quantize", note: "AWQ 4-bit" },
      { title: "Serve", note: "vLLM, continuous batch" },
    ],
    metrics: [
      { value: "94.2%", label: "intent F1 on the held-out set" },
      { value: "42%", label: "lower inference latency vs the 70B path" },
      { value: "210ms", label: "p50 · 70B baseline was 1.1s" },
    ],
    tradeoff:
      "Speculative decoding raised throughput and made tail latency worse under burst. Dropped the draft model to hold the SLO.",
    stack: ["PyTorch", "QLoRA", "vLLM", "AWQ", "FastAPI"],
    links: [
      { label: "GitHub", href: "https://github.com/mematcha/relay-8b" },
      { label: "Model card", href: "https://huggingface.co/mematcha/relay-8b" },
    ],
  },
  {
    slug: "slipstream",
    title: "Slipstream",
    category: "Data",
    problem:
      "Fraud features were computed in the request from Postgres. The API timed out once traffic passed roughly 800 requests per second.",
    pipeline: [
      { title: "Events", note: "Kafka" },
      { title: "Windows", note: "Flink" },
      { title: "Read", note: "Redis keys" },
      { title: "Score", note: "ONNX sidecar" },
    ],
    metrics: [
      { value: "10k", label: "req/s sustained on 4 API pods" },
      { value: "11ms", label: "p99 feature read" },
      { value: "+6.4pt", label: "catch rate vs the rules baseline" },
    ],
    tradeoff:
      "Exact 30-day distinct counts did not fit in Redis. HyperLogLog held the memory budget and accepted about 2% error on high-cardinality merchants.",
    stack: ["Kafka", "Flink", "Redis", "ONNX", "Go", "Kubernetes"],
    links: [
      { label: "GitHub", href: "https://github.com/mematcha/slipstream" },
      { label: "Live demo", href: "https://github.com/mematcha/slipstream#demo" },
    ],
  },
  {
    slug: "gate",
    title: "Gate",
    category: "Evaluation",
    problem:
      "RAG changes shipped on manual checks. Regressions showed up in support about a week later, with no case attached.",
    pipeline: [
      { title: "Cases", note: "golden set in git" },
      { title: "Run", note: "retrieve + generate" },
      { title: "Check", note: "exact match + rubric" },
      { title: "CI", note: "block or warn" },
    ],
    metrics: [
      { value: "2.1%", label: "hallucinated citations · was 7.4%" },
      { value: "11", label: "regressions stopped before prod in one quarter" },
      { value: "6 min", label: "suite runtime · 200 cases" },
    ],
    tradeoff:
      "LLM-as-judge correlated 0.72 with human labels. Deterministic checks stayed the merge blocker. Judges post a warning only.",
    stack: ["Python", "pytest", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/mematcha/gate" },
      { label: "Write-up", href: "https://github.com/mematcha/gate#readme" },
    ],
  },
  {
    slug: "parse-kit",
    title: "Parse Kit",
    category: "Retrieval",
    problem:
      "Harbor's chunker dropped tables and two-column PDFs, so the embedder indexed headings and missed the numbers underneath.",
    pipeline: [
      { title: "Fetch", note: "object store" },
      { title: "Parse", note: "PDF, HTML, tables" },
      { title: "Chunk", note: "section + table rows" },
      { title: "Hand off", note: "Harbor embed queue" },
    ],
    metrics: [
      { value: "96%", label: "pages with a table kept the table" },
      { value: "3.1×", label: "fewer empty chunks vs the old splitter" },
      { value: "40ms", label: "p50 parse · CPU, no GPU" },
    ],
    tradeoff:
      "A vision model read hard scans more accurately and cost more than the corpus was worth. Those files stayed in a manual queue.",
    stack: ["Python", "PyTorch", "FastAPI", "Docker"],
    links: [{ label: "GitHub", href: "https://github.com/mematcha/parse-kit" }],
  },
  {
    slug: "warm-pool",
    title: "Warm Pool",
    category: "Serving",
    problem:
      "Relay's first request after idle paid the full model load. The p95 SLO only held while traffic never stopped.",
    pipeline: [
      { title: "Watch", note: "queue depth" },
      { title: "Warm", note: "one replica stays hot" },
      { title: "Route", note: "prefer warm workers" },
      { title: "Shed", note: "scale in after idle" },
    ],
    metrics: [
      { value: "180ms", label: "cold-start p95 · was 4.6s" },
      { value: "1", label: "warm replica overnight" },
      { value: "12%", label: "GPU hours vs leaving the pool hot" },
    ],
    tradeoff:
      "Keeping two warm replicas smoothed bursts and doubled idle cost. One warm replica plus a queue held the SLO.",
    stack: ["vLLM", "Kubernetes", "Prometheus", "Go"],
    links: [{ label: "GitHub", href: "https://github.com/mematcha/warm-pool" }],
  },
  {
    slug: "meter",
    title: "Meter",
    category: "Data",
    problem:
      "Usage totals for billing were a nightly SQL scan. Finance saw yesterday's numbers, and the scan blocked the warehouse each morning.",
    pipeline: [
      { title: "Events", note: "Kafka usage" },
      { title: "Aggregate", note: "Flink, 1 minute" },
      { title: "Store", note: "Postgres rollups" },
      { title: "Read", note: "billing API" },
    ],
    metrics: [
      { value: "1 min", label: "rollup lag · was 1 day" },
      { value: "0", label: "morning warehouse locks" },
      { value: "4h", label: "saved on the nightly scan" },
    ],
    tradeoff:
      "Exact per-request rows were simpler to audit and too large to keep. Minute rollups were the record finance accepted.",
    stack: ["Kafka", "Flink", "Postgres", "Go"],
    links: [{ label: "GitHub", href: "https://github.com/mematcha/meter" }],
  },
  {
    slug: "rubric",
    title: "Rubric",
    category: "Evaluation",
    problem:
      "Gate's model judge disagreed with reviewers on partial answers. A single prompt was treating 'close' and 'wrong' as the same fail.",
    pipeline: [
      { title: "Sample", note: "200 labeled cases" },
      { title: "Score", note: "judge vs human" },
      { title: "Split", note: "cite, entail, refuse" },
      { title: "Ship", note: "three checks, not one" },
    ],
    metrics: [
      { value: "0.84", label: "agreement with reviewers · was 0.72" },
      { value: "3", label: "checks replace one prompt" },
      { value: "200", label: "labeled cases in the set" },
    ],
    tradeoff:
      "A larger judge model gained two points of agreement and cost more than reading the disagreements. The rubric split did the work.",
    stack: ["Python", "pytest", "PyTorch"],
    links: [{ label: "GitHub", href: "https://github.com/mematcha/rubric" }],
  },
  {
    slug: "casebook",
    title: "Casebook",
    category: "Frontend",
    problem:
      "Gate failures landed as a JSON dump in CI logs. Reviewers re-ran cases locally to see the retrieved chunk next to the answer.",
    pipeline: [
      { title: "Pull", note: "CI artifacts" },
      { title: "Diff", note: "expected vs answer" },
      { title: "Review", note: "React queue" },
      { title: "Label", note: "back into the golden set" },
    ],
    metrics: [
      { value: "6 min", label: "median review · was a re-run" },
      { value: "40", label: "cases labeled in a sitting" },
      { value: "0", label: "local re-runs for a normal review" },
    ],
    tradeoff:
      "A full trace viewer showed every token and almost nobody used it. The diff plus the retrieved chunk was the screen that stuck.",
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS"],
    links: [{ label: "GitHub", href: "https://github.com/mematcha/casebook" }],
  },
  {
    slug: "operator",
    title: "Operator",
    category: "Frontend",
    problem:
      "Scaling Relay meant a kubectl session and a Grafana tab. The on-call could not tell which replica was warm without both.",
    pipeline: [
      { title: "Read", note: "pool status API" },
      { title: "Show", note: "warm, queue, p95" },
      { title: "Act", note: "scale by one" },
      { title: "Confirm", note: "the new replica is hot" },
    ],
    metrics: [
      { value: "2", label: "clicks to add a replica" },
      { value: "1", label: "screen replaces kubectl + Grafana" },
      { value: "30s", label: "to see a warm replica · was a port-forward" },
    ],
    tradeoff:
      "Editing raw deploy YAML from the UI was flexible and too easy to mistype. The panel only scales by one and shows the result.",
    stack: ["React", "TypeScript", "Go", "Kubernetes"],
    links: [{ label: "GitHub", href: "https://github.com/mematcha/operator" }],
  },
];

export const skillGroups = [
  {
    title: "Languages",
    items: ["Python", "Java"],
  },
  {
    title: "ML & AI",
    items: ["PyTorch", "Gemini", "OpenAI API", "LangChain", "MCP", "sentence-transformers"],
  },
  {
    title: "Data",
    items: ["BigQuery", "Spark", "Feast", "Fivetran", "Redis"],
  },
  {
    title: "Backend & Cloud",
    items: ["FastAPI", "Spring Boot", "Docker", "Kubernetes", "AWS EKS", "Cloud Run"],
  },
  {
    title: "Frontend",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    title: "Credentials",
    items: ["AWS Certified Cloud Practitioner", "AWS Certified AI Practitioner"],
  },
];

export const roles = [
  {
    period: "Sep 2026 — Present",
    title: "Full-Stack Developer",
    org: "Saayam For All",
    place: "Remote",
    points: [
      "Develop Java/Spring Boot 3 and Python microservices for volunteer, organization, request, GenAI, and analytics workflows, and implement application APIs in Java and Python.",
      "Write unit and automated tests, debug service behavior, and document features for React web and React Native mobile workflows.",
      "Work with Kafka and AWS EKS, plus API Gateway, Cognito, Lambda, MSK, CloudWatch, and RDS/PostgreSQL across the application stack.",
    ],
  },
  {
    period: "Jan 2025 — June 2025",
    title: "AI Engineer Intern",
    org: "Gaman AI (Aousenuma)",
    place: "Remote",
    points: [
      "Worked with a cross-functional team of 4 engineers and product stakeholders to design, develop, and deploy a production-ready ESG reporting platform for a multinational client, processing multiple documents using Large Language Models (LLMs) and OpenAI Assistant API.",
      "Engineered and optimized Graph-based RAG system with Louvain community detection, improving semantic relevance by 45% and document understanding accuracy through advanced clustering algorithms.",
    ],
  },
  {
    period: "June 2021 — July 2023",
    title: "Software Engineer",
    org: "5Paisa Capital Limited",
    place: "Mumbai, India",
    points: [
      "Developed and deployed real-time personalization features for a high-traffic derivatives trading platform serving 10,000+ monthly active users, leveraging WebSockets and React for low-latency user experiences.",
      "Optimized performance and scalability of real-time data processing pipeline handling 1,500+ concurrent users, implementing caching strategies and load balancing that reduced server response time by 40%.",
    ],
  },
];

export const noteTopics = ["Retrieval", "Serving", "Data", "Evaluation"] as const;

export type NoteTopic = (typeof noteTopics)[number];

export type Note = {
  slug: string;
  year: string;
  title: string;
  topic: NoteTopic;
  detail: string;
  body: string[];
};

export const notes: Note[] = [
  {
    slug: "hybrid-retrieval-latency",
    year: "2025",
    title: "Hybrid retrieval under a latency budget",
    topic: "Retrieval",
    detail: "Where BM25 still beats another embedding fine-tune, measured on the Harbor query set.",
    body: [
      "The labeling pass for a fine-tuned bi-encoder took a week and gained 1.4 nDCG@10. That was real, and it was not the result that shipped.",
      "Hybrid search, the base embedder plus BM25, closed most of the gap on the same 400 queries. The fine-tune stayed offline. The index that went to production was the one that fit the p95 budget without a new training job.",
      "The rule I kept: if a lexical feature recovers the misses, spend the week on the index, not on another adapter.",
    ],
  },
  {
    slug: "deleted-from-the-reranker",
    year: "2025",
    title: "What we deleted from the reranker",
    topic: "Retrieval",
    detail: "Top-40 cross-encoding missed the p95 target. Top-20 plus cached query vectors did not.",
    body: [
      "The first Harbor path reranked forty candidates with a cross-encoder. Quality moved. p95 retrieval sat at 420ms, and analysts felt it.",
      "Cutting the rerank window to twenty, and caching the query embedding, brought p95 to 96ms. Groundedness on the checked set stayed at 89%. The extra twenty candidates were not paying for themselves.",
      "Anything past the window is still in the index. It is just not on the hot path.",
    ],
  },
  {
    slug: "onnx-versus-python",
    year: "2024",
    title: "ONNX versus a Python worker at 12ms",
    topic: "Serving",
    detail: "The worker was fine at 800 rps and fell over as soon as the feature read left Postgres.",
    body: [
      "The fraud model started as a Python worker beside the API. At a few hundred requests a second that was comfortable. The timeout showed up when feature reads moved, not when the model got larger.",
      "An ONNX sidecar on the same pod took the score off the Python process. p99 for the feature read landed at 11ms, and four API pods held 10k req/s.",
      "The worker is still useful for batch rescores. It is not on the request.",
    ],
  },
  {
    slug: "one-warm-replica",
    year: "2025",
    title: "One warm replica",
    topic: "Serving",
    detail: "Two warm copies smoothed bursts and doubled idle cost. One copy plus a queue held the SLO.",
    body: [
      "Relay's first request after idle paid the full model load. Cold-start p95 was 4.6s. The product SLO assumed the pool never slept.",
      "Leaving the whole pool hot made the tail disappear and the GPU bill did not. Two warm replicas were the same story at a smaller scale.",
      "One replica stays loaded overnight. Bursts queue against it, and a second replica comes up only when the queue says so. Cold-start p95 is 180ms. Overnight GPU hours are about 12% of the always-hot pool.",
    ],
  },
  {
    slug: "minute-rollups",
    year: "2024",
    title: "Minute rollups finance would sign",
    topic: "Data",
    detail: "Exact per-request usage rows were easier to audit and too large to keep.",
    body: [
      "Billing totals were a nightly scan over the warehouse. Finance saw yesterday, and the scan took a lock each morning.",
      "Usage events already existed on Kafka. A one-minute Flink rollup into Postgres removed the scan and cut the lag to a minute.",
      "Per-request rows would have made an audit simpler. They did not fit, and finance accepted the rollup as the record. The raw topic stays for a short window if a number needs to be rebuilt.",
    ],
  },
  {
    slug: "three-checks",
    year: "2025",
    title: "Three checks instead of one judge",
    topic: "Evaluation",
    detail: "A larger judge model gained two points of agreement. Splitting the rubric did the rest.",
    body: [
      "Gate's first judge was one prompt. It agreed with reviewers 0.72 of the time, and it treated a partial answer the same as a wrong one.",
      "A larger judge model moved agreement by about two points and cost more than reading the disagreements. The errors were clustered: bad citations, unsupported claims, and refusals that should have answered.",
      "Those became three checks. Agreement on the 200 labeled cases went to 0.84. Deterministic checks still block the merge. The judge only warns.",
    ],
  },
  {
    slug: "the-diff-not-the-trace",
    year: "2025",
    title: "The diff, not the trace",
    topic: "Evaluation",
    detail: "A full token trace was available. Reviewers used the expected answer next to the retrieved chunk.",
    body: [
      "Gate failures arrived as JSON in the CI log. Reviewing one case meant running it again locally.",
      "The first UI showed the whole generation trace. Almost nobody opened it twice. The screen that stayed is the expected answer, the model answer, and the chunk that was retrieved.",
      "A review now takes about six minutes, and the label goes back into the golden set from that page. The trace is still stored. It is not the default.",
    ],
  },
  {
    slug: "tables-the-chunker-dropped",
    year: "2024",
    title: "Tables the chunker dropped",
    topic: "Retrieval",
    detail: "A vision parser read the hard scans. The CPU parser kept the tables that mattered.",
    body: [
      "Harbor's first splitter indexed headings and dropped the table under them. The number an analyst needed was in the PDF and not in the index.",
      "A vision model read messy scans more accurately than a layout parser. It also cost more per page than the long tail of the corpus was worth, so those files stayed in a manual queue.",
      "The parser that shipped handles PDF and HTML on CPU, keeps table rows as their own chunks, and hands them to the embed queue. About 96% of pages with a table now keep the table. p50 parse is 40ms.",
    ],
  },
];

export const writingPreview = notes.slice(0, 3);

export const architecture = {
  summary:
    "The systems above share one shape. Features and indexes are built off the request. A small model serves the hot path. Nothing merges unless a checked suite says the numbers held.",
  stages: [
    { title: "Ingest", note: "events and documents, off request" },
    { title: "Index", note: "Qdrant hybrid or Redis features" },
    { title: "Adapt", note: "QLoRA or a frozen encoder" },
    { title: "Gate", note: "deterministic checks block the merge" },
    { title: "Serve", note: "vLLM or ONNX, budgeted" },
    { title: "Observe", note: "latency, groundedness, catch rate" },
  ],
  constraints: [
    { label: "Latency", text: "p95 stays inside the product SLO, or the feature does not ship on the hot path." },
    { label: "Eval", text: "Exact checks block merges. Model judges can warn. They do not approve." },
    { label: "Cost", text: "A smaller adapted model beats a larger one when the tail latency and the GPU bill disagree." },
  ],
};
