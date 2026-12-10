export interface SocialLink {
  id: 'github' | 'linkedin' | 'email';
  label: string;
  handle: string;
  /** Replace '#' placeholders with your exact profile URLs. */
  href: string;
  external?: boolean;
}

export interface HeroProofPoint {
  value: string;
  label: string;
  context: string;
}

export interface ExperienceHighlight {
  metric: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  context: string;
  summary: string;
  highlights: ExperienceHighlight[];
  recognition?: string;
}

export interface ProjectHighlight {
  id: 'bundle' | 'latency' | 'rls' | 'seo';
  area: string;
  metric: string;
  detail: string;
}

export interface FlagshipProject {
  id: string;
  name: string;
  domain: string;
  tagline: string;
  summary: string;
  coverage: string;
  liveUrl: string;
  architectureUrl: string;
  stack: string[];
  highlights: ProjectHighlight[];
}

export interface UtilityProject {
  id: 'welink' | 'slimy';
  name: string;
  category: string;
  summary: string;
  highlights: string[];
  stack: string[];
  href: string;
}

export interface StackCategory {
  id: string;
  category: string;
  items: string[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
  location: string;
}

export interface ProfileData {
  identity: {
    name: string;
    monogram: string;
    domain: string;
    headline: string;
    subheadline: string;
    location: string;
    email: string;
    currentRoleLine: string;
  };
  education: EducationItem[];
  heroProofPoints: HeroProofPoint[];
  navigation: NavItem[];
  links: {
    social: SocialLink[];
    featuredProject: {
      domain: string;
      href: string;
    };
  };
  about: {
    heading: string;
    paragraphs: string[];
  };
  experience: ExperienceItem[];
  flagshipProject: FlagshipProject;
  utilities: UtilityProject[];
  stack: {
    heading: string;
    categories: StackCategory[];
  };
  footer: {
    domain: string;
    notePrefix: string;
    noteLinkLabel: string;
    noteLinkHref: string;
  };
}

export const profile: ProfileData = {
  identity: {
    name: 'Subhadeep Pathak',
    monogram: 'SP',
    domain: 'subhadeep.in',
    headline: 'Backend & Full-Stack Software Engineer',
    subheadline:
      'Building resilient financial data pipelines, distributed backend systems, and fast, curation-first web products.',
    location: 'India',
    email: 'iam@subhadeep.in',
    currentRoleLine: 'Software Engineer @ TCS',
  },

  education: [
    {
      institution: 'Asansol Engineering College',
      degree: 'B.Tech in Computer Science & Engineering',
      year: '2024',
      location: 'India',
    },
  ],

  heroProofPoints: [
    {
      value: '~70%',
      label: 'Code complexity cut',
      context: 'Multi-stage Excel ingestion refactored from ~500 to ~153 lines',
    },
    {
      value: '8,000x',
      label: 'Batch volume scale',
      context: 'Strict financial data-integrity controls across production pipelines',
    },
    {
      value: '~52%',
      label: 'Entry JS bundle reduction',
      context: 'OnSpot cut from ~411 kB to ~197 kB via custom PostgREST client',
    },
    {
      value: '65',
      label: 'Hand-picked spots',
      context: 'Curated Indian food atlas across Bengaluru, Mumbai, Hyderabad & Kolkata',
    },
  ],

  navigation: [
    { id: 'about', label: 'About', href: '/#about' },
    { id: 'experience', label: 'Experience', href: '/#experience' },
    { id: 'onspot', label: 'OnSpot', href: '/#onspot' },
    { id: 'utilities', label: 'Open Source', href: '/#utilities' },
    { id: 'nerdly', label: 'Blog', href: '/nerdly' },
    { id: 'stack', label: 'Stack', href: '/#stack' },
  ],

  links: {
    social: [
      {
        id: 'github',
        label: 'GitHub',
        handle: 'github.com/subhodynamics',
        href: 'https://github.com/subhodynamics',
        external: true,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        handle: 'linkedin.com/in/subhadeeppathak',
        href: 'https://www.linkedin.com/in/subhadeeppathak/',
        external: true,
      },
      {
        id: 'email',
        label: 'Email',
        handle: 'iam@subhadeep.in',
        href: 'mailto:iam@subhadeep.in',
        external: false,
      },
    ],
    featuredProject: {
      domain: 'onspot.subhadeep.in',
      href: 'https://onspot.subhadeep.in',
    },
  },

  about: {
    heading: 'Engineering Philosophy',
    paragraphs: [
      'I am a Computer Science & Engineering graduate (B.Tech, Asansol Engineering College, 2024) working as a Software Engineer at Tata Consultancy Services (TCS), based in India.',
      'Day to day, I focus on backend architecture across Java/Spring Boot, React, PostgreSQL, and Oracle—owning end-to-end financial data-processing workflows and high-integrity batch pipelines where correctness and clear failure modes matter.',
      'Outside work, I dig into distributed systems and database internals—Kafka zero-copy mechanics, PostgreSQL MVCC, and Lucene segment immutability—publish technical breakdowns on LinkedIn, and build lightweight, zero-bloat web products.',
    ],
  },

  experience: [
    {
      id: 'tcs-reinsurance',
      role: 'Software Engineer',
      company: 'Tata Consultancy Services (TCS)',
      period: 'May 2025 – Present',
      location: 'India',
      context: 'US Reinsurance Financial Data-Processing Platform',
      summary:
        'End-to-end application development for a large-scale US reinsurance financial data-processing platform.',
      recognition: 'Star of the Month Award (Nov 2026)',
      highlights: [
        {
          metric: '~70% code cut · 8,000x batch scale',
          detail:
            'Re-architected multi-stage Excel ingestion and validation workflows, cutting core processing code complexity by ~70% (~500 lines down to ~153 lines) while enforcing strict financial data-integrity controls across batches scaling by up to 8,000x in volume.',
        },
        {
          metric: 'Java · Spring Boot · PostgreSQL · Oracle',
          detail:
            'Decoupled core business orchestration from database persistence layers across Java/Spring Boot, PostgreSQL, and Oracle services.',
        },
        {
          metric: 'Streamed I/O · Batch Search · REST',
          detail:
            'Built production REST APIs for streamed file handling, batch search, structured error reporting, and centralized exception handling.',
        },
        {
          metric: 'Star of the Month · Nov 2026',
          detail:
            'Recognized with the Star of the Month Award (Nov 2026) for bridging backend architecture with GenAI-driven enterprise workflows.',
        },
      ],
    },
  ],

  flagshipProject: {
    id: 'onspot',
    name: 'OnSpot',
    domain: 'onspot.subhadeep.in',
    tagline: 'Discover the spots locals quietly love.',
    summary:
      'A curated, map-first Indian food discovery atlas covering 65 hand-picked spots across Bengaluru, Mumbai, Hyderabad, and Kolkata.',
    coverage: '65 curated spots · 4 cities',
    liveUrl: 'https://onspot.subhadeep.in',
    architectureUrl: 'https://onspot.subhadeep.in/nerdly',
    stack: [
      'React 18',
      'Vite 7',
      'MapLibre GL JS',
      'Supabase Postgres (RLS + custom PostgREST client)',
      'Vercel Serverless Functions',
    ],
    highlights: [
      {
        id: 'bundle',
        area: 'Bundle & Asset Diet',
        metric: '~52% smaller entry JS (411 kB → 197 kB)',
        detail:
          'Cut entry JS bundle by ~52% (~411 kB → ~197 kB) by replacing the Supabase SDK with a custom PostgREST fetch wrapper (AbortController 3s timeout), lazy-loading MapLibre GL + its Web Worker, and self-hosting .woff2 font subsets.',
      },
      {
        id: 'latency',
        area: 'P99 Mobile & INP Latency',
        metric: '~8s GPS stall fixed · 350ms debounce',
        detail:
          'Fixed P99 mobile latency traps: eliminated ~8s indoor GPS stalls via coarse/cached geolocation, debounced map camera state persistence (350ms) to protect INP, and built a 2-stage localStorage caching pipeline with automatic offline fallback.',
      },
      {
        id: 'rls',
        area: 'Zero-Auth Submissions',
        metric: 'Postgres RLS · Partial unique index',
        detail:
          'Engineered account-free community submissions via Postgres Row-Level Security (pending insert-only queue), geographic bounds, and partial unique index deduplication.',
      },
      {
        id: 'seo',
        area: 'Serverless SEO & Previews',
        metric: 'api/render.js · Dynamic /sitemap.xml',
        detail:
          'Built a Vercel serverless HTML injector (api/render.js) for crawler SEO, dynamic /sitemap.xml, and rich Open Graph social previews on clean /<city>/<spot> routes.',
      },
    ],
  },

  utilities: [
    {
      id: 'welink',
      name: 'WeLink — LinkedIn Profile Extraction API',
      category: 'Backend API · Node.js & Express',
      summary:
        'A lightweight REST API (POST /api/v1/profile) that retrieves LinkedIn profile pages via native fetch with cookie forwarding and converts messy HTML into a consistent ProfileResponse JSON schema using a hybrid LLM + deterministic parser architecture.',
      highlights: [
        'Accepts profile_url and LinkedIn session cookie via JSON body or X-Profile-Url / X-Cookie headers with URL validation.',
        'Strips script, style, noscript, and SVG tags and caps cleaned HTML text at 60,000 characters within a 25s upstream fetch timeout.',
        'Routes primary extraction through Groq (openai/gpt-oss-20b) and falls back automatically to Cheerio, JSON-LD, Open Graph, and regex parsers.',
      ],
      stack: ['Node.js', 'Express.js', 'Native fetch', 'Groq (GPT-OSS-20B)', 'Cheerio'],
      href: 'https://github.com/subhodynamics/welink',
    },
    {
      id: 'slimy',
      name: 'Slimy — Redis-Backed URL Shortener',
      category: 'Java 21 · Spring Boot 3.2',
      summary:
        'A high-speed URL shortening and expansion service exposing POST /v1/url and GET /v1/url/{id}, pairing collision-checked Base62 code generation with PostgreSQL durability and a Redis cache-first read path.',
      highlights: [
        'HashLogic converts URL hashes into Base62 short codes and recursively resolves collisions against PostgreSQL.',
        'ShortnerService persists mappings in url_mappings (short_code, 2,048-char long_url, click_count) and writes to Redis with a 24h (86,400s) TTL.',
        'ExpanderService serves hot redirects straight from RedisTemplate and updates click counts + warms Redis on cache misses.',
      ],
      stack: ['Java 21', 'Spring Boot 3.2', 'PostgreSQL (JPA)', 'Redis', 'Gradle'],
      href: 'https://github.com/subhodynamics/slimy',
    },
  ],

  stack: {
    heading: 'Core Stack',
    categories: [
      {
        id: 'backend-systems',
        category: 'Backend & Systems',
        items: [
          'Java',
          'Spring Boot',
          'REST APIs',
          'Node.js / Serverless Functions',
          'Streamed File Processing',
        ],
      },
      {
        id: 'databases-storage',
        category: 'Databases & Storage',
        items: [
          'PostgreSQL (RLS, PostgREST, MVCC)',
          'Oracle DB',
          'Query & Index Optimization',
        ],
      },
      {
        id: 'frontend-geospatial',
        category: 'Frontend & Geospatial',
        items: [
          'React 18',
          'Vite',
          'JavaScript / TypeScript',
          'MapLibre GL JS',
          'Performance & Core Web Vitals (INP/P99)',
        ],
      },
      {
        id: 'infra-tooling',
        category: 'Infra & Tooling',
        items: ['Vercel', 'GitHub Actions', 'Docker', 'Linux', 'Python Automation'],
      },
    ],
  },

  footer: {
    domain: 'subhadeep.in',
    notePrefix: 'Also building',
    noteLinkLabel: 'onspot.subhadeep.in',
    noteLinkHref: 'https://onspot.subhadeep.in',
  },
};
