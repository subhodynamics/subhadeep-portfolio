import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  simulation: {
    kind: 'pipeline',
    title: 'Interactive Transport Path: Plaintext vs. TLS',
    modes: [
      {
        id: 'plaintext',
        label: 'Plaintext (sendfile)',
        caption: 'FileChannel.transferTo() delegates to sendfile(2)—payload stays inside OS kernel space.',
        accent: 'live',
        nodes: [
          { label: 'Disk Log', sub: '.log segment', active: true },
          { label: 'Page Cache', sub: 'Kernel DMA', active: true },
          { label: 'JVM Heap', sub: 'Bypassed', active: false },
          { label: 'Socket Buffer', sub: 'NIC ring', active: true },
        ],
        metrics: [
          { label: 'User-space copies', value: '0' },
          { label: 'Context switches', value: '2' },
          { label: 'JVM GC pressure', value: 'Minimal' },
        ],
      },
      {
        id: 'tls',
        label: 'TLS (SSLEngine)',
        caption: 'Standard JVM TLS cannot encrypt inside sendfile(2), forcing user-space ByteBuffer copies.',
        accent: 'blue',
        nodes: [
          { label: 'Disk Log', sub: '.log segment', active: true },
          { label: 'Page Cache', sub: 'Kernel read()', active: true },
          { label: 'SSLEngine', sub: 'JVM ByteBuffer', active: true },
          { label: 'Socket Buffer', sub: 'Encrypted write()', active: true },
        ],
        metrics: [
          { label: 'User-space copies', value: '2+' },
          { label: 'Context switches', value: '4' },
          { label: 'CPU / Heap cost', value: 'Per consumer' },
        ],
      },
    ],
  },
  sections: [
    {
      heading: 'Why plaintext Kafka avoids user space',
      paragraphs: [
        'When a Kafka consumer reads an unencrypted topic partition, the broker relies on Java FileChannel.transferTo(), which delegates to the Linux sendfile(2) system call. Log segment bytes already resident in the OS kernel page cache move directly from the page cache to the network interface socket buffer via DMA without ever being copied into JVM heap or user space.',
        'Traditional read() + write() loops cross the user/kernel boundary four times and copy every payload byte twice through user-space buffers. By keeping data inside kernel space, Kafka brokers saturate multi-gigabit NICs with minimal JVM garbage-collection pressure.',
      ],
      code: 'Plaintext Path:\nDisk ──DMA──▶ OS Page Cache ──DMA──▶ NIC Socket Buffer\n(0 user-space copies · 2 context switches)',
    },
    {
      heading: 'What changes when TLS is enabled',
      paragraphs: [
        'In standard JVM deployments, Kafka TLS encryption runs inside user space via Java SSLEngine. Because the kernel cannot transform plaintext page-cache bytes into encrypted TLS records inside sendfile(2), the broker must fall back to reading bytes into user-space ByteBuffers, encrypting them inside the JVM, and writing ciphertext back into kernel socket buffers.',
        'That single security boundary reintroduces user/kernel context switches, memory copies, and buffer allocation overhead—turning a memory-bandwidth-efficient I/O path into a CPU- and memory-bound pipeline.',
      ],
      code: 'TLS Path:\nOS Page Cache ─▶ JVM Buffer ─▶ SSLEngine Encrypt ─▶ Socket Buffer ─▶ NIC\n(user-space copies + cipher work per consumer fetch)',
    },
    {
      heading: 'Operational sizing implications',
      paragraphs: [
        'On high-fanout clusters where multiple consumer groups read recent offsets simultaneously, plaintext brokers serve almost every byte hot from OS page cache. Under TLS, each consumer connection maintains its own encrypted session state, multiplying SSLEngine work across consumers.',
        'Capacity planning for TLS-enabled Kafka therefore requires profiling broker CPU headroom, socket buffer sizing, and GC allocation rates rather than sizing purely for disk and NIC throughput.',
      ],
    },
  ],
};

export default article;
