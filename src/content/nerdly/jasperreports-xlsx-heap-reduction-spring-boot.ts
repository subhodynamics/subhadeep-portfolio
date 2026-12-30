import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  simulation: {
    kind: 'jasper-heap',
    title: 'Interactive heap trace: Unpaged vs. batched cursor vs. paged swap virtualizer',
  },
  sections: [
    {
      heading: 'Symptom and container constraints',
      paragraphs: [
        'A Spring Boot reporting service on Java 17, Spring Data JPA, Hibernate, PostgreSQL, and JasperReports failed with OutOfMemoryError during large XLSX exports. Queries joining a 60-million-row source table returned 750,000 to over 1,000,000 rows from a PostgreSQL stored procedure returning a refcursor.',
        'Production ran one Kubernetes pod with a 4 GiB memory limit and 1 CPU core. Slow downloads triggered client retries, stacking parallel exports in memory until the container restarted. Export cell values, formatting, and stored-procedure SQL had to stay byte-for-byte identical.',
      ],
    },
    {
      heading: 'Heap histogram measurements on a 766k-row baseline',
      paragraphs: [
        'A baseline export of 766,174 rows across 18 columns wrote a 44,833,853-byte (44.8 MB) XLSX file in 180 seconds and peaked at 4,856 MB of used heap. Forcing garbage collection dropped live heap to ~57 MB, confirming a large active working set rather than a memory leak.',
        'Running jcmd GC.class_histogram (live objects only) mid-export identified which allocations filled the heap instead of guessing at the JDBC driver.',
      ],
      table: {
        caption: 'Live JVM heap objects during a 766,174-row by 18-column XLSX export',
        headers: ['Live class', 'Instance count', 'Retained size', 'Role'],
        rows: [
          ['JRTemplatePrintText', '13.8 million', '1.77 GB', '1 object per cell'],
          ['JasperElementGridCell', '13.8 million', '0.55 GB', 'XLSX layout grid'],
          ['Strings, decimals, Timestamps', 'Millions', '0.5-0.9 GB', 'Row field values'],
        ],
      },
    },
    {
      heading: 'Ranked causes by measured heap share',
      paragraphs: [
        'The live Timestamp instance count matched the 766,174-row result set, confirming the full row count sat inside the JVM. Ranking each contributor by measured heap showed that JasperReports in-memory page structures, not database buffering, dominated memory.',
        'Streaming the HTTP response was deferred because ByteArrayOutputStream and toByteArray() added only 100-150 MB on a 45 MB file. Fixing report pagination and database reads first avoided unnecessary async and HTTP timeout changes for a minor gain.',
      ],
      table: {
        caption: 'Root causes ranked by measured heap contribution',
        headers: ['Cause', 'Mechanism', 'Measured share'],
        rows: [
          [
            'Unpaged JasperPrint model',
            'ignorePagination puts all 13.8M cells on one giant page that never finishes or swaps',
            '~1.8 GB',
          ],
          [
            'Single-page XLSX layout grid',
            'XLSX exporter builds a JasperElementGridCell layout matrix per page',
            '~0.55 GB',
          ],
          [
            'Eager refcursor materialization',
            'JPA StoredProcedureQuery triggers PostgreSQL FETCH ALL; JDBC fetchSize is ignored',
            '~0.8 GB',
          ],
          [
            'In-memory output copy',
            'Exporter writes to ByteArrayOutputStream and copies with toByteArray()',
            '~100-150 MB',
          ],
          [
            'Unbounded concurrent exports',
            'Retries and parallel requests stack full working sets inside one 4 GiB pod',
            'Multiplies all',
          ],
        ],
      },
    },
    {
      heading: 'Byte-for-byte golden verification',
      paragraphs: [
        'Before editing production code, an automated comparison harness locked down exact XLSX output across page boundaries at 0, 10, 4,999, 5,000, 5,001, and 12,000 rows.',
        'Each test unpacks old and new XLSX archives and compares all 12 internal OpenXML ZIP entries byte for byte: worksheets, styles, shared strings, workbook definitions, properties, and relationships. Every optimization had to keep those boundary comparisons identical.',
      ],
    },
    {
      heading: 'Cursor batching with FETCH FORWARD',
      paragraphs: [
        'Replacing JPA StoredProcedureQuery with a plain JDBC CALL and explicit FETCH FORWARD 5000 cursor reads lowered peak heap from 4,856 MB to 4,047 MB (~17% reduction) with identical output bytes. Execution time rose from 180 s to 255 s.',
        'Setting a JDBC fetch size on Hibernate or the statement does not apply to refcursors returned from PostgreSQL stored procedures; the driver issues FETCH ALL by default. A custom RefCursorBatchDataSource implementing JRDataSource pulls 5,000 rows per round-trip inside a transaction and delegates field conversion to JasperReports own result-set adapter.',
        'Removing the upfront JDBC buffer saved ~0.8 GB as predicted, yet peak heap still passed 4 GB because JasperReports still kept every cell in one unpaged JRPrintPage.',
      ],
      code: [
        'CALL report_proc(?, ?) -> cursor name',
        'loop: FETCH FORWARD 5000 FROM "<cursor>" -> RefCursorBatchDataSource -> JasperReports',
      ].join('\n'),
    },
    {
      heading: 'Runtime pagination and disk swap virtualization',
      paragraphs: [
        'Enabling runtime pagination with JRSwapFileVirtualizer dropped peak heap on the 766k-row export from 4,047 MB to 201 MB (60-200 MB flat during the run), and JRTemplatePrintText disappeared from the top histogram classes. Runtime increased from 180 s to 300 s (+67%), using 456 MB of temporary swap disk deleted in a finally block.',
        'All changes sit in an opt-in Java export method so shared .jrxml template files stay unmodified. At runtime, code enables pagination, calculates exact page height from the template band heights (header + 5,000 detail rows), configures the XLSX exporter to emit the column header once, and attaches a JRSwapFileVirtualizer holding 2 active pages in RAM while serializing completed pages to disk.',
        'Initial testing omitted removeEmptySpaceBetweenRows, causing the 5,001-row golden test to fail with a ~75,000 px blank trailing row on the partial second page. Enabling removeEmptySpaceBetweenRows exclusively on the paged path restored byte-for-byte parity across all 12 ZIP parts, including on the real 44,833,853-byte output file.',
        'On a 1.04-million-row export (36% more rows), heap stayed flat at 80-175 MB with a 302 MB peak, 620 MB of swap disk, and a 488 s runtime producing a 59 MB XLSX file. Working memory no longer scales with row count.',
      ],
      table: {
        caption: 'Measured progression on 766,174 rows and 1.04M-row verification',
        headers: ['Configuration', 'Peak heap', 'Runtime', 'Temp disk', 'Output bytes'],
        rows: [
          ['Baseline (unpaged + FETCH ALL)', '4,856 MB', '180 s', '0 MB', '44,833,853'],
          ['Batched cursor (FETCH FORWARD 5000)', '4,047 MB', '255 s', '0 MB', 'Identical'],
          ['Paged + Swap Virtualizer (766k rows)', '201 MB', '300 s', '456 MB', 'Identical'],
          ['Paged + Swap Virtualizer (1.04M rows)', '302 MB', '488 s', '620 MB', '59 MB (valid)'],
        ],
      },
    },
    {
      heading: 'Concurrency gating and HikariCP pool starvation',
      paragraphs: [
        'A fair Semaphore(2) acquired in the service layer before opening a database transaction caps concurrent heavy exports at two per pod. Pinned to 1 CPU core to match container limits, two overlapping exports reached 0.29 reports/min (+35% throughput over sequential execution) by overlapping I/O waits and XML serialization; four concurrent exports saturated CPU, stretched latency 3.3x, and doubled peak memory.',
        'Integration tests caught two scoping bugs in the semaphore logic. First, gating every Excel export queued fast small reports behind 8-minute runs, so the permit was restricted to the heavy export path. Second, acquiring the semaphore inside a transactional boundary caused HikariCP pool starvation: blocked threads held database connections idle while waiting for permits, timing out unrelated API requests after 2 s. Moving permit acquisition before connection checkout kept HikariCP connections idle while requests queued.',
        'Pool-starvation testing also uncovered a custom DataSource configuration that ignored pool properties, leaving the runtime at HikariCP default 10 connections per schema instead of the configured 50.',
      ],
      table: {
        caption: '1-CPU concurrency benchmark on paged large exports',
        headers: ['Concurrent exports', 'Time per request', 'Throughput', 'Peak heap / disk', 'Choice'],
        rows: [
          ['1 concurrent', '282 s', '0.21 req/min', '496 MB / 456 MB', 'Baseline'],
          ['2 concurrent', '406-417 s', '0.29 req/min', '651 MB / 896 MB', 'Selected'],
          ['4 concurrent', '872-945 s', '0.25 req/min', '1,036 MB / 1,880 MB', 'Saturated'],
        ],
      },
      visual: 'jasper-concurrency',
    },
    {
      heading: 'Trade-offs, template compatibility, and JVM configuration',
      paragraphs: [
        'Bounding heap adds 67% latency on 766k rows (300 s versus 180 s) and requires ~450-620 MB of ephemeral swap disk per active export. Running the 0, 7, and 5,001-row byte-for-byte harness across 40 report templates showed 37 produce identical XLSX files on the paged path; 1 template with auto-fit column widths diverges across page boundaries, and 2 templates using group and summary bands need separate band sizing before opt-in.',
        'Production container configuration must pair with the code change: set an explicit JVM heap cap (~2 GB inside a 4 GiB limit) with HeapDumpOnOutOfMemoryError and ExitOnOutOfMemoryError, provision ~2 GiB of ephemeral-storage for swap files, align gateway timeouts with 5-8 minute exports or move them to async jobs, and fix HikariCP property binding. Queries exceeding Excel 1,048,576-row worksheet limit also require multi-sheet splitting, row caps, or CSV fallback.',
      ],
    },
  ],
};

export default article;
