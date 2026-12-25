import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  sections: [
    {
      heading: 'Why segments never mutate on disk',
      paragraphs: [
        'Every Elasticsearch shard is backed by Apache Lucene, which partitions an inverted index into self-contained, write-once segments. Incoming writes first land in an in-memory indexing buffer and an append-only translog for crash durability, then flush on refresh into a new immutable segment.',
        'Because flushed segment files never mutate, Lucene needs no read locks during search, lets the OS page cache keep hot term dictionaries (Finite State Transducers) and postings lists in memory, and makes incremental shard snapshots straightforward.',
      ],
      code: 'Write -> Memory Buffer + Translog -> Refresh (1s) -> Immutable Segment (.tim, .doc)',
    },
    {
      heading: 'Deletes as bitsets and updates as delete plus insert',
      paragraphs: [
        'Deleting or updating a document never rewrites existing immutable segment files immediately. Lucene flips a bit inside a lightweight .liv live-docs bitset (tombstone) associated with the old segment and indexes any updated document into a new segment.',
        'At query time, search hits are filtered against the .liv bitset before scoring and aggregation.',
      ],
    },
    {
      heading: 'Tiered background segment merging',
      paragraphs: [
        'Frequent refreshes accumulate many small segments, raising open file-descriptor counts and query fan-out latency. Lucene runs TieredMergePolicy in the background to combine similarly sized segments into larger consolidated segments and physically purge deleted documents during the merge.',
      ],
    },
  ],
};

export default article;
