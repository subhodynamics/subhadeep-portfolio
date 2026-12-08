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
  cities: string[];
  liveUrl: string;
  architectureUrl: string;
  stack: string[];
  highlights: ProjectHighlight[];
}

export interface UtilityProject {
  id: string;
  name: string;
  category: string;
  summary: string;
  stack: string[];
  href?: string;
}

export interface WritingItem {
  id: string;
  slug: string;
  title: string;
  domain: string;
  /** Attach your LinkedIn post URL or local markdown route here when ready. */
  url: string;
  abstract: string;
  keyMechanisms: string[];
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
    educationLine: string;
  };
  heroProofPoints: HeroProofPoint[];
  navigation: NavItem[];
  links: {
    social: SocialLink[];
    featuredProject: {
      label: string;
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
  writing: {
    heading: string;
    intro: string;
    items: WritingItem[];
  };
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
    educationLine: 'B.Tech CSE · Asansol Engineering College, 2024',
  },

  heroProofPoints: [
    {
      value: '~70%',
      label: 'Ingestion complexity cut (500 → 153 lines)',
      context: 'Up to 8,000x batch volume scale · Enterprise pipeline',
    },
    {
      value: '~52%',
      label: 'Entry JS bundle reduction (411 → 197 kB)',
      context: 'Custom PostgREST fetch + lazy MapLibre GL worker',
    },
    {
      value: '65 spots',
      label: 'Curated map-first Indian food atlas',
      context: 'Bengaluru · Mumbai · Hyderabad · Kolkata',
    },
  ],

  navigation: [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'experience', label: 'Experience', href: '#experience' },
    { id: 'onspot', label: 'OnSpot', href: '#onspot' },
    { id: 'utilities', label: 'Utilities', href: '#utilities' },
    { id: 'writing', label: 'Writing', href: '#writing' },
    { id: 'stack', label: 'Stack', href: '#stack' },
  ],

  links: {
    social: [
      {
        id: 'github',
        label: 'GitHub',
        handle: 'github.com',
        // Replace '#' with your GitHub profile URL (e.g. 'https://github.com/your-handle')
        href: '#github',
        external: false,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        handle: 'linkedin.com',
        // Replace '#' with your LinkedIn profile URL (e.g. 'https://linkedin.com/in/your-handle')
        href: '#linkedin',
        external: false,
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
      label: 'Explore OnSpot',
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
    cities: ['Bengaluru', 'Mumbai', 'Hyderabad', 'Kolkata'],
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
      id: 'profile-recency',
      name: 'Automated Profile Recency Pipeline',
      category: 'Automation',
      summary:
        'Lightweight Python + browser automation workflow scheduled via GitHub Actions to keep job-portal visibility fresh without manual intervention.',
      stack: ['Python', 'Browser Automation', 'GitHub Actions'],
      href: '#utilities',
    },
    {
      id: 'expense-tracker',
      name: 'Personal Finance & Expense Tracker',
      category: 'Data Pipeline',
      summary:
        'Custom low-friction expense logging pipeline built on Google Forms and Google Sheets with automated categorization.',
      stack: ['Google Forms', 'Google Sheets', 'Automated Categorization'],
      href: '#utilities',
    },
  ],

  writing: {
    heading: 'Technical Writing & Deep Dives',
    intro:
      'Systems notes on storage engines, transport mechanics, and runtime security—wired to attach LinkedIn URLs or local Markdown articles directly from config.',
    items: [
      {
        id: 'kafka-zero-copy',
        slug: 'kafka-zero-copy-sendfile-tls',
        title: 'Apache Kafka Zero-Copy (sendfile) Constraints Under TLS Encryption',
        domain: 'Distributed Systems',
        // Replace '#' with your LinkedIn article/post URL or local route '/writing/kafka-zero-copy'
        url: '#writing-kafka-zero-copy',
        abstract:
          'Examines why OS kernel sendfile() bypasses user-space buffers for plaintext broker-to-consumer transfers, and how TLS encryption breaks that path by requiring user-space cipher operations—shifting CPU and memory-bandwidth tradeoffs.',
        keyMechanisms: ['sendfile(2)', 'Page Cache', 'TLS User-Space Copy', 'Socket Buffers'],
      },
      {
        id: 'postgres-mvcc-ctid',
        slug: 'postgresql-mvcc-ctid-tuple-versioning',
        title: 'PostgreSQL MVCC Internals & ctid Tuple Versioning',
        domain: 'Database Internals',
        // Replace '#' with your LinkedIn article/post URL
        url: '#writing-postgres-mvcc',
        abstract:
          'Traces how PostgreSQL stores concurrent row versions in heap pages with xmin/xmax transaction visibility headers and physical (page, offset) ctid pointers, and what HOT updates and VACUUM mean for index write amplification.',
        keyMechanisms: ['xmin / xmax', 'ctid Chains', 'HOT Updates', 'VACUUM'],
      },
      {
        id: 'lucene-immutable-segments',
        slug: 'elasticsearch-lucene-immutable-segments',
        title: 'Elasticsearch & Lucene Immutable Segment Architecture',
        domain: 'Search & Storage',
        // Replace '#' with your LinkedIn article/post URL
        url: '#writing-lucene-segments',
        abstract:
          'Breaks down how write-once inverted index segments enable lock-free OS page-cache sharing, predictable refresh intervals, tombstone-based deletes, and tiered background segment merging.',
        keyMechanisms: ['Write-Once Segments', 'FST Term Dictionary', 'Tombstones', 'Tiered Merge'],
      },
      {
        id: 'jvm-serialization-security',
        slug: 'jvm-security-serialization-vulnerability-analysis',
        title: 'JVM Security & Serialization Vulnerability Analysis',
        domain: 'Runtime Security',
        // Replace '#' with your LinkedIn article/post URL
        url: '#writing-jvm-security',
        abstract:
          'Dissects how native Java ObjectInputStream deserialization invokes readObject() before type validation, why classpath gadget chains turn arbitrary byte streams into RCE vectors, and how look-ahead JEP 290 filters mitigate exposure.',
        keyMechanisms: ['ObjectInputStream', 'Gadget Chains', 'JEP 290 Filters', 'Bytecode Trust'],
      },
    ],
  },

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
