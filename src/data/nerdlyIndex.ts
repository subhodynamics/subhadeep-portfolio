import type { NerdlyArticleMeta } from './nerdlyTypes';

export const nerdlyDescription =
  'Notes on distributed systems, database internals, JVM security, React internals, and design patterns.';

export const nerdlyIndex: NerdlyArticleMeta[] = [
  {
    id: 'jasper-xlsx-heap-reduction',
    slug: 'jasperreports-xlsx-heap-reduction-spring-boot',
    title: 'Cutting JasperReports XLSX heap usage by 96% in Spring Boot',
    domain: 'Backend Systems',
    readTime: '8 min read',
    url: '',
    abstract:
      'Cutting a 766k-row JasperReports XLSX export from 4,856 MB to 201 MB peak heap with cursor batching, runtime pagination, and swap virtualization.',
    keyMechanisms: [
      'JRSwapFileVirtualizer',
      'FETCH FORWARD',
      'GC.class_histogram',
      'Semaphore Gating',
    ],
    takeaway:
      'JasperReports ignorePagination puts every cell onto one unpaged grid in heap. Enabling runtime pagination sized to exact template band heights with JRSwapFileVirtualizer bounds heap to ~201 MB with byte-for-byte identical XLSX output.',
    previewCode:
      'Baseline: FETCH ALL -> 13.8M cells on 1 page -> 4.86 GB heap (OOM at 4 GiB)\nPaged:    FETCH FORWARD 5000 -> 2-page RAM window + swap disk -> 201 MB peak',
  },
  {
    id: 'fourfold-cloudflare-migration',
    slug: 'fourfold-server-cloudflare-workers-durable-objects',
    title: 'Moving a 4-player game server to Cloudflare Workers on a $0 ceiling',
    domain: 'Distributed Systems',
    readTime: '7 min read',
    url: '',
    abstract:
      'How I moved a 4-player turn-based game backend from Node.js and Socket.IO to Cloudflare Workers and Durable Objects to host ~100 rooms at $0/month.',
    keyMechanisms: [
      'Durable Objects',
      'WebSocket Hibernation',
      'SQLite Storage',
      'Native WebSockets',
    ],
    takeaway:
      'Replacing Socket.IO with raw WebSockets let each game room run in an isolated, hibernating Durable Object. Cloudflare enforces hard daily free quotas instead of auto-charging overages, keeping ~100 concurrent rooms within a $0 ceiling.',
    previewCode:
      'Vercel SPA --wss://--> Edge Router Worker\n  -> Room DO (RAM sleeps after ~10s idle)\n  -> Embedded SQLite (1 write/turn, $0 daily cap)',
  },
  {
    id: 'kafka-zero-copy',
    slug: 'kafka-zero-copy-sendfile-tls',
    title: 'Apache Kafka zero-copy (sendfile) constraints under TLS encryption',
    domain: 'Distributed Systems',
    readTime: '6 min read',
    url: '',
    abstract:
      'Why OS kernel sendfile() skips user-space buffers for plaintext Kafka transfers, and why TLS forces cipher work back into JVM user space.',
    keyMechanisms: ['sendfile(2)', 'Page Cache', 'TLS User-Space Copy', 'Socket Buffers'],
    takeaway:
      'Enabling TLS in Kafka adds cipher CPU cost and disables kernel zero-copy (FileChannel.transferTo()). Without Kernel TLS (kTLS) offload, the broker copies payloads into user-space buffers and increases JVM heap allocation.',
    previewCode:
      'Plaintext: Page Cache --DMA--> Socket Buffer --> NIC\nTLS:       Page Cache -> JVM -> SSLEngine -> Socket -> NIC',
  },
  {
    id: 'postgres-mvcc-ctid',
    slug: 'postgresql-mvcc-ctid-tuple-versioning',
    title: 'PostgreSQL MVCC internals and ctid tuple versioning',
    domain: 'Database Internals',
    readTime: '6 min read',
    url: '',
    abstract:
      'How PostgreSQL stores row versions in heap pages using xmin/xmax visibility headers and ctid pointers, and how HOT updates and VACUUM affect index writes.',
    keyMechanisms: ['xmin / xmax', 'ctid Chains', 'HOT Updates', 'VACUUM'],
    takeaway:
      'An UPDATE in PostgreSQL writes a new tuple version on the heap and marks the old one expired. Keeping frequently updated columns unindexed lets Postgres use HOT updates instead of rewriting secondary index entries.',
  },
  {
    id: 'lucene-immutable-segments',
    slug: 'elasticsearch-lucene-immutable-segments',
    title: 'Elasticsearch and Lucene immutable segment architecture',
    domain: 'Search & Storage',
    readTime: '5 min read',
    url: '',
    abstract:
      'How write-once inverted index segments allow lock-free reads, predictable refresh intervals, tombstone deletes, and background segment merging.',
    keyMechanisms: ['Write-Once Segments', 'FST Term Dictionary', 'Tombstones', 'Tiered Merge'],
    takeaway:
      'Lucene takes no read locks on index files because flushed segments never change on disk. Concurrency becomes an append-and-merge problem.',
  },
  {
    id: 'jvm-serialization-security',
    slug: 'jvm-security-serialization-vulnerability-analysis',
    title: 'JVM security and serialization vulnerability analysis',
    domain: 'Runtime Security',
    readTime: '6 min read',
    url: '',
    abstract:
      'How Java ObjectInputStream invokes readObject() before type checks, how classpath gadget chains turn byte streams into remote code execution, and how JEP 290 filters block them.',
    keyMechanisms: ['ObjectInputStream', 'Gadget Chains', 'JEP 290 Filters', 'Bytecode Trust'],
    takeaway:
      'ObjectInputStream runs class lifecycle hooks during parsing before the caller casts the returned Object. Untrusted binary object streams carry arbitrary code execution risk.',
  },
  {
    id: 'react-hooks-call-order',
    slug: 'why-early-returns-break-react-hooks',
    title: 'Why tsc passed, Vite built, and React hooks still crashed',
    domain: 'Frontend & React',
    readTime: '6 min read',
    url: '',
    abstract:
      'Why placing useMemo below an early return broke route transitions even when TypeScript and Vite passed, and how to confirm hook-order bugs in under a minute.',
    keyMechanisms: ['Fiber Hook List', 'Call-Order Cursor', 'rules-of-hooks', 'Early Returns'],
    takeaway:
      'React tracks hooks by call index in a Fiber linked list rather than by variable name. Keep every hook above the first return statement, or split branches into child components, so every render walks the same list.',
  },
  {
    id: 'head-first-design-patterns',
    slug: 'head-first-design-patterns',
    kind: 'book',
    title: 'Head First Design Patterns',
    domain: 'Design Patterns',
    readTime: '10 chapters · In progress',
    url: 'https://github.com/subhodynamics/HeadFirstDesignPattern',
    urlLabel: 'View repo on GitHub',
    abstract:
      'Chapter notes, a one-page cheatsheet, and runnable Java code as I work through Eric Freeman and Elisabeth Robson’s Head First Design Patterns.',
    keyMechanisms: [
      'Strategy & State',
      'Observer & Command',
      'Decorator & Proxy',
      'Factory & Singleton',
    ],
    takeaway:
      'Encapsulate what varies, favor composition over inheritance, and program to interfaces instead of concrete classes.',
    previewCode:
      'javac -d out src/*.java\njava -cp out Main',
    bookMeta: {
      authors: 'Eric Freeman & Elisabeth Robson',
      chapters: [
        { number: '01', title: 'Welcome to Design Patterns', pattern: 'Strategy', folder: '01-strategy' },
        { number: '02', title: 'Keeping your Objects in the Know', pattern: 'Observer', folder: '02-observer' },
        { number: '03', title: 'Decorating Objects', pattern: 'Decorator', folder: '03-decorator' },
        { number: '04', title: 'Baking with OO Goodness', pattern: 'Factory Method & Abstract Factory', folder: '04-factory' },
        { number: '05', title: 'One-of-a-Kind Objects', pattern: 'Singleton', folder: '05-singleton' },
        { number: '06', title: 'Encapsulating Invocation', pattern: 'Command', folder: '06-command' },
        { number: '07', title: 'Being Adaptive', pattern: 'Adapter & Facade', folder: '07-adapter-facade' },
        { number: '08', title: 'Encapsulating Algorithms', pattern: 'Template Method', folder: '08-template-method' },
        { number: '10', title: 'The State of Things', pattern: 'State', folder: '10-state' },
        { number: '11', title: 'Controlling Object Access', pattern: 'Proxy', folder: '11-proxy' },
      ],
    },
  },
];
