import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  sections: [
    {
      heading: 'Why segments never mutate on disk',
      paragraphs: [
        'Every Elasticsearch shard is backed by Apache Lucene, which partitions an inverted index into self-contained, write-once segments. Incoming writes first land in an in-memory indexing buffer and an append-only translog for crash durability, then flush on refresh into a new immutable segment.',
        'Because flushed segment files never mutate, Lucene requires zero read locks during search, lets the OS page cache hold hot term dictionaries (Finite State Transducers) and postings lists indefinitely, and makes incremental shard snapshots straightforward.',
      ],
      code: 'Write -> Memory Buffer + Translog -> Refresh (1s) -> Immutable Segment (.tim, .doc)',
    },
    {
      heading: 'Deletes as bitsets & updates as delete + insert',
      paragraphs: [
        'Deleting or updating a document never rewrites existing immutable segment files immediately. Instead, Lucene flips a bit inside a lightweight .liv live-docs bitset (tombstone) associated with the old segment, and indexes any updated document into a brand-new segment.',
        'At query time, search hits are filtered against the .liv bitset before scoring and aggregation.',
      ],
    },
    {
      heading: 'Tiered background segment merging',
      paragraphs: [
        'Continuous refreshes create many small segments, which would inflate file-descriptor counts and query fan-out latency if left unchecked. Lucene runs TieredMergePolicy asynchronously in the background to combine similarly sized segments into larger consolidated segments, physically purging tombstoned documents during the merge.',
      ],
    },
  ],
};

export default article;
