import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  sections: [
    {
      heading: 'Every UPDATE writes a new physical tuple',
      paragraphs: [
        'Unlike storage engines that overwrite rows in place and keep old versions in a separate undo log, PostgreSQL implements Multi-Version Concurrency Control (MVCC) directly inside 8 KB heap pages. Every row version carries tuple header fields including xmin (creating transaction ID), xmax (deleting or updating transaction ID), and ctid (its physical (block_number, offset_index) location).',
        'When a transaction runs UPDATE, PostgreSQL stamps xmax on the old tuple, appends a new tuple version with the new xmin, and sets the old tuple ctid to point forward to the newly written version.',
      ],
      code: 'SELECT ctid, xmin, xmax FROM accounts WHERE id = 42;\n-- Before update: (0, 14)  xmin=1042  xmax=0\n-- After update:  (0, 15)  xmin=1049  xmax=0',
    },
    {
      heading: 'HOT updates & index write amplification',
      paragraphs: [
        'Because every non-HOT UPDATE creates a brand-new ctid on disk, every secondary index on that table normally needs a new index entry pointing to the new ctid, which amplifies write I/O on write-heavy tables.',
        'If the updated columns are not part of any index and free space exists on the same 8 KB heap page, PostgreSQL performs a Heap-Only Tuple (HOT) update. Secondary indexes continue pointing to the original tuple head, and queries follow the short in-page ctid chain without modifying index pages.',
      ],
    },
    {
      heading: 'VACUUM & visibility reclamation',
      paragraphs: [
        'Old tuple versions remain visible to concurrent snapshots created before xmax committed. Once no active transaction can see the old version, the tuple becomes dead space.',
        'Autovacuum scans heap pages to reclaim dead tuple slots for reuse, updates the Visibility Map (allowing fast Index-Only Scans), and freezes older xmin values before 32-bit transaction ID wraparound occurs.',
      ],
    },
  ],
};

export default article;
