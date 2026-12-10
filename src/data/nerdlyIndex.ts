import type { NerdlyArticleMeta } from './nerdlyTypes';

export const nerdlyDescription =
  'Systems notes on distributed transport paths, database storage internals, search indices, and JVM runtime security.';

export const nerdlyIndex: NerdlyArticleMeta[] = [
  {
    id: 'kafka-zero-copy',
    slug: 'kafka-zero-copy-sendfile-tls',
    title: 'Apache Kafka Zero-Copy (sendfile) Constraints Under TLS Encryption',
    domain: 'Distributed Systems',
    readTime: '6 min read',
    url: '',
    abstract:
      'Examines why OS kernel sendfile() bypasses user-space buffers for plaintext broker-to-consumer transfers, and how TLS encryption breaks that path by requiring user-space cipher operations—shifting CPU and memory-bandwidth tradeoffs.',
    keyMechanisms: ['sendfile(2)', 'Page Cache', 'TLS User-Space Copy', 'Socket Buffers'],
    takeaway:
      'TLS does not just add cipher CPU overhead in Kafka; it disables kernel zero-copy FileChannel.transferTo(), reintroducing user-space buffer copies and JVM heap pressure unless Kernel TLS (kTLS) offload is present.',
    previewCode:
      'Plaintext: Page Cache ──DMA──▶ Socket Buffer ──▶ NIC\nTLS:       Page Cache ─▶ JVM ─▶ SSLEngine ─▶ Socket ─▶ NIC',
  },
  {
    id: 'postgres-mvcc-ctid',
    slug: 'postgresql-mvcc-ctid-tuple-versioning',
    title: 'PostgreSQL MVCC Internals & ctid Tuple Versioning',
    domain: 'Database Internals',
    readTime: '6 min read',
    url: '',
    abstract:
      'Traces how PostgreSQL stores concurrent row versions in heap pages with xmin/xmax transaction visibility headers and physical (page, offset) ctid pointers, and what HOT updates and VACUUM mean for index write amplification.',
    keyMechanisms: ['xmin / xmax', 'ctid Chains', 'HOT Updates', 'VACUUM'],
    takeaway:
      'In PostgreSQL, UPDATE is effectively DELETE + INSERT at the physical heap level; keeping updated columns unindexed unlocks HOT updates and prevents secondary index write amplification.',
  },
  {
    id: 'lucene-immutable-segments',
    slug: 'elasticsearch-lucene-immutable-segments',
    title: 'Elasticsearch & Lucene Immutable Segment Architecture',
    domain: 'Search & Storage',
    readTime: '5 min read',
    url: '',
    abstract:
      'Breaks down how write-once inverted index segments enable lock-free OS page-cache sharing, predictable refresh intervals, tombstone-based deletes, and tiered background segment merging.',
    keyMechanisms: ['Write-Once Segments', 'FST Term Dictionary', 'Tombstones', 'Tiered Merge'],
    takeaway:
      'Immutability turns concurrency into an append-and-merge problem: Lucene never locks index files for reads because flushed segments never change on disk.',
  },
  {
    id: 'jvm-serialization-security',
    slug: 'jvm-security-serialization-vulnerability-analysis',
    title: 'JVM Security & Serialization Vulnerability Analysis',
    domain: 'Runtime Security',
    readTime: '6 min read',
    url: '',
    abstract:
      'Dissects how native Java ObjectInputStream deserialization invokes readObject() before type validation, why classpath gadget chains turn arbitrary byte streams into RCE vectors, and how look-ahead JEP 290 filters mitigate exposure.',
    keyMechanisms: ['ObjectInputStream', 'Gadget Chains', 'JEP 290 Filters', 'Bytecode Trust'],
    takeaway:
      'Deserialization bugs happen because ObjectInputStream executes class lifecycle hooks before the caller ever casts the returned Object—treat untrusted binary object streams as code execution.',
  },
];
