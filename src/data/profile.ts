export interface SocialLink {
  id: 'github' | 'linkedin' | 'email';
  label: string;
  handle: string;
  href: string;
}

export interface ExperienceHighlight {
  id: string;
  area: string;
  metric: string;
  before?: string;
  built: string;
  improved: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  context: string;
  highlights: ExperienceHighlight[];
  recognition?: string;
}

export interface ProjectHighlight {
  id: string;
  area: string;
  metric: string;
  detail: string;
}

export interface FlagshipProject {
  id: string;
  name: string;
  domain: string;
  summary: string;
  coverage: string;
  liveUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  nerdlySlug?: string;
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
}

export interface ProfileData {
  identity: {
    name: string;
    domain: string;
    headline: string;
    subheadline: string;
    email: string;
    currentRoleLine: string;
  };
  education: EducationItem[];
  navigation: NavItem[];
  links: {
    social: SocialLink[];
  };
  about: {
    heading: string;
    paragraphs: string[];
  };
  experience: ExperienceItem[];
  projects: FlagshipProject[];
  utilities: UtilityProject[];
  stack: {
    heading: string;
    categories: StackCategory[];
  };
  footer: {
    domain: string;
    noteLinkLabel: string;
    noteLinkHref: string;
  };
}

export const profile: ProfileData = {
  identity: {
    name: 'Subhadeep Pathak',
    domain: 'subhadeep.in',
    headline: 'Backend and Full-Stack Software Engineer',
    subheadline:
      'I build Java and Spring Boot services, work across the React frontend, and ship web apps on the side.',
    email: 'iam@subhadeep.in',
    currentRoleLine: 'Software Engineer at TCS',
  },

  education: [
    {
      institution: 'Asansol Engineering College',
      degree: 'B.Tech in Computer Science & Engineering',
      year: '2024',
    },
  ],

  navigation: [
    { id: 'home', label: 'Home', href: '/#top' },
    { id: 'experience', label: 'Experience', href: '/#experience' },
    { id: 'work', label: 'Work', href: '/#work' },
    { id: 'nerdly', label: 'Nerdly', href: '/nerdly' },
  ],

  links: {
    social: [
      {
        id: 'github',
        label: 'GitHub',
        handle: 'github.com/subhodynamics',
        href: 'https://github.com/subhodynamics',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        handle: 'linkedin.com/in/subhadeeppathak',
        href: 'https://www.linkedin.com/in/subhadeeppathak/',
      },
      {
        id: 'email',
        label: 'Email',
        handle: 'iam@subhadeep.in',
        href: 'mailto:iam@subhadeep.in',
      },
    ],
  },

  about: {
    heading: 'About',
    paragraphs: [
      'I graduated in Computer Science & Engineering from Asansol Engineering College in 2024 and work as a Software Engineer at Tata Consultancy Services (TCS) in India.',
      'At TCS, I work on a US reinsurance platform using Java, Spring Boot, PostgreSQL, and Oracle, and I handle React work on the frontend too. Day to day, I turn business requirements into architecture and Spring Boot features, maintain existing services, investigate production incidents, and keep batch jobs running cleanly.',
      'Outside work, I study distributed systems and database internals (Kafka zero-copy, PostgreSQL MVCC, Lucene segments), write technical notes here and on LinkedIn, and build side projects.',
    ],
  },

  experience: [
    {
      id: 'tcs-reinsurance',
      role: 'Software Engineer',
      company: 'Tata Consultancy Services (TCS)',
      period: 'May 2025-present',
      location: 'India',
      context: 'US reinsurance financial data platform',
      recognition: 'Star of the Month Award (Nov 2026)',
      highlights: [
        {
          id: 'quota-rate-limiter',
          area: 'Daily Quota Rate Limiter',
          metric: '500k/day cap · Zero lockouts',
          before:
            'Concurrent batch feeds in lower environments repeatedly hit a 500k/day vendor limit, blocking the web service.',
          built:
            'Built a fail-closed, 4-phase quota gate across 5 Spring Batch pipelines using PostgreSQL row locks and streaming splits (feature-flagged in staging).',
          improved:
            'Stopped vendor lockouts in staging, removed the dependency on vendor throttling, and added daily alerts at 80%, 90%, 95%, and 100%.',
        },
        {
          id: 'unified-screening-history',
          area: 'Unified Screening History & Runner',
          metric: '90 to 360 days · 1-action run',
          before:
            '90-day batch archives forced manual per-pipeline re-runs for ad-hoc compliance checks.',
          built:
            'Consolidated API and batch records into PostgreSQL JSONB across 4 partitioned pipelines (8,000-row chunks) with a ShedLock and Spring Retry runner.',
          improved:
            'Extended retention to 360 days and replaced manual per-pipeline re-runs with single-action monthly and on-demand screening.',
        },
        {
          id: 'excel-ingestion-apis',
          area: 'Hybrid Excel Ingestion & Service APIs',
          metric: '~70% smaller · 15+ REST APIs',
          before:
            'Needed to move a multi-stage Excel upload workflow (~10K rows x 46 cols) across GCS, cloud PostgreSQL, on-prem Oracle, and IICS into a reliable web platform with a ~500-line processing strategy.',
          built:
            'Owned end-to-end delivery: React/TypeScript UI, 15+ Okta-secured Spring Boot service APIs, and separate Data APIs decoupling orchestration from PostgreSQL Cloud and on-prem Oracle. Streamed GCS BLOBs through staging, acceptance, and IICS triggers; refactored the core strategy (~500 to ~153 lines); added JUnit 5/Mockito + SonarQube gates in GitHub Actions.',
          improved:
            'Separated the UI, orchestration, and database access cleanly, cut core processing code by ~70% with stricter PostgreSQL and Oracle checks, and enforced CI coverage gates.',
        },
      ],
    },
  ],

  projects: [
    {
      id: 'onspot',
      name: 'OnSpot',
      domain: 'foodmap.subhadeep.in',
      summary:
        'A map-first Indian food guide listing 65 spots across Bengaluru, Mumbai, Hyderabad, and Kolkata.',
      coverage: '65 spots · 4 cities',
      liveUrl: 'https://foodmap.subhadeep.in',
      secondaryLabel: 'foodmap.subhadeep.in/nerdly',
      secondaryUrl: 'https://foodmap.subhadeep.in/nerdly',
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
          area: 'Bundle and asset diet',
          metric: '~52% smaller entry JS (411 kB to 197 kB)',
          detail:
            'Cut the entry JS bundle by ~52% (~411 kB to ~197 kB) by replacing the Supabase SDK with a custom PostgREST fetch wrapper (3s AbortController timeout), lazy-loading MapLibre GL and its Web Worker, and self-hosting .woff2 font subsets.',
        },
        {
          id: 'latency',
          area: 'P99 mobile and INP latency',
          metric: '~8s GPS stall fixed · 350ms debounce',
          detail:
            'Removed ~8s indoor GPS stalls using coarse cached geolocation, debounced map camera state saves (350ms) to protect INP, and added a two-stage localStorage cache with offline fallback.',
        },
        {
          id: 'rls',
          area: 'Zero-auth submissions',
          metric: 'Postgres RLS · Partial unique index',
          detail:
            'Added account-free spot submissions using Postgres Row-Level Security (an insert-only pending queue), coordinate bounds checks, and partial unique index deduplication.',
        },
        {
          id: 'seo',
          area: 'Serverless SEO and previews',
          metric: 'api/render.js · Dynamic /sitemap.xml',
          detail:
            'Added a Vercel serverless HTML injector (api/render.js) for crawler metadata, dynamic /sitemap.xml, and Open Graph previews on /<city>/<spot> routes.',
        },
      ],
    },
    {
      id: 'fourfold',
      name: 'Fourfold',
      domain: 'fourfold.subhadeep.in',
      summary:
        'A 4-player online board game combining a 108-card Uno deck with a 15x15 Ludo track on an authoritative Node.js and Socket.IO backend.',
      coverage: '4-player real-time · Solo & bots',
      liveUrl: 'https://fourfold.subhadeep.in',
      secondaryLabel: 'GitHub (unoludo)',
      secondaryUrl: 'https://github.com/subhodynamics/unoludo',
      nerdlySlug: 'fourfold-server-cloudflare-workers-durable-objects',
      stack: [
        'React 19',
        'TypeScript',
        'Vite 6',
        'Node.js',
        'Socket.IO',
      ],
      highlights: [
        {
          id: 'engine',
          area: 'Hybrid rules engine',
          metric: '108 cards · 15x15 track',
          detail:
            'A pure state machine (js/engine.js) runs Simple and Classic Hybrid modes: 3-card color combo deployment, 3-shield combat, 0-card outer-track swaps, draw stacking (+2 / Wild +4), overload (>8 cards), and 5s UNO! / CAUGHT! windows.',
        },
        {
          id: 'privacy',
          area: 'Card privacy and rooms',
          metric: '30s timer · 16B sessionToken',
          detail:
            'RoomManager (lib/room-manager.js, up to 200 rooms) enforces 30s turn timers, 16-byte sessionToken reconnects, and per-seat state sanitization (sanitizeStateForSeat) so each socket receives only its own myHand while opponents see cardCount.',
        },
        {
          id: 'bots',
          area: 'Strategic bot AI',
          metric: '280ms step · Combo & capture scoring',
          detail:
            'Bot AI (lib/bot-ai.js) fills empty seats or solo games, scoring 3-color combo triggers, finish landings, opponent captures, and wild color choices on a 280ms cadence.',
        },
        {
          id: 'deploy',
          area: 'Split client-server hosting',
          metric: 'Vercel SPA · Render Socket.IO',
          detail:
            'The React 19 and TypeScript client runs on Vercel at fourfold.subhadeep.in while the authoritative Node.js and Socket.IO server runs with /health monitoring and room garbage collection.',
        },
      ],
    },
  ],

  utilities: [
    {
      id: 'welink',
      name: 'WeLink: LinkedIn profile extraction API',
      category: 'Backend API · Node.js & Express',
      summary:
        'A REST API (POST /api/v1/profile) that fetches a LinkedIn profile page using a forwarded session cookie and returns a ProfileResponse JSON object, trying Groq first and falling back to deterministic HTML parsers.',
      highlights: [
        'Accepts profile_url and a LinkedIn session cookie via JSON body or X-Profile-Url / X-Cookie headers with URL validation.',
        'Strips script, style, noscript, and SVG tags and caps cleaned HTML text at 60,000 characters within a 25s upstream fetch timeout.',
        'Runs primary extraction through Groq (openai/gpt-oss-20b) and falls back to Cheerio, JSON-LD, Open Graph, and regex parsers.',
      ],
      stack: ['Node.js', 'Express.js', 'Native fetch', 'Groq (GPT-OSS-20B)', 'Cheerio'],
      href: 'https://github.com/subhodynamics/welink',
    },
    {
      id: 'slimy',
      name: 'Slimy: Redis-backed URL shortener',
      category: 'Java 21 · Spring Boot 3.2',
      summary:
        'A URL shortener exposing POST /v1/url and GET /v1/url/{id}. It generates collision-checked Base62 codes in PostgreSQL and serves redirects cache-first from Redis.',
      highlights: [
        'HashLogic converts URL hashes into Base62 short codes and resolves collisions recursively against PostgreSQL.',
        'ShortnerService stores mappings in url_mappings (short_code, 2,048-char long_url, click_count) and writes to Redis with a 24h (86,400s) TTL.',
        'ExpanderService serves hot redirects from RedisTemplate and updates click counts plus warms Redis on cache misses.',
      ],
      stack: ['Java 21', 'Spring Boot 3.2', 'PostgreSQL (JPA)', 'Redis', 'Gradle'],
      href: 'https://github.com/subhodynamics/slimy',
    },
  ],

  stack: {
    heading: 'Core stack',
    categories: [
      {
        id: 'backend-systems',
        category: 'Backend',
        items: [
          'Java',
          'Spring Boot',
          'Spring Batch',
          'Spring Data JPA',
          'ShedLock & Spring Retry',
          'SFTP / PGP',
          'Node.js / WebSockets',
        ],
      },
      {
        id: 'databases-storage',
        category: 'Databases & Storage',
        items: [
          'PostgreSQL (JSONB, Locking, MVCC)',
          'Oracle DB',
          'Flyway',
          'Google Cloud Storage (GCS)',
          'Redis',
        ],
      },
      {
        id: 'frontend-geospatial',
        category: 'Frontend',
        items: [
          'React 18 / 19',
          'Vite',
          'JavaScript / TypeScript',
          'MapLibre GL JS',
          'Core Web Vitals (INP / P99)',
        ],
      },
      {
        id: 'infra-tooling',
        category: 'Quality & Infra',
        items: [
          'JUnit 5 & Mockito',
          'Gradle',
          'SonarQube',
          'GitHub Actions',
          'Docker',
          'Linux',
        ],
      },
    ],
  },

  footer: {
    domain: 'subhadeep.in',
    noteLinkLabel: 'foodmap.subhadeep.in',
    noteLinkHref: 'https://foodmap.subhadeep.in',
  },
};
