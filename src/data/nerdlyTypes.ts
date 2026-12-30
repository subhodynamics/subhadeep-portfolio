export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export type SectionVisualKind =
  | 'hibernation-cycle'
  | 'quota-calculator'
  | 'jasper-concurrency';

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: ArticleTable;
  visual?: SectionVisualKind;
  code?: string;
}

export interface PipelineNode {
  label: string;
  sub: string;
  active?: boolean;
}

export interface PipelineMode {
  id: string;
  label: string;
  caption: string;
  accent: 'live' | 'blue';
  nodes: PipelineNode[];
  metrics: { label: string; value: string }[];
}

export interface PipelineSimulation {
  kind: 'pipeline';
  title: string;
  modes: PipelineMode[];
}

export interface FourfoldEdgeSimulation {
  kind: 'fourfold-edge';
  title: string;
}

export interface JasperHeapSimulation {
  kind: 'jasper-heap';
  title: string;
}

export type ArticleSimulation =
  | PipelineSimulation
  | FourfoldEdgeSimulation
  | JasperHeapSimulation;

export interface BookChapterItem {
  number: string;
  title: string;
  pattern: string;
  folder: string;
}

export interface BookReadingMeta {
  authors: string;
  chapters: BookChapterItem[];
}

export interface NerdlyArticleMeta {
  id: string;
  slug: string;
  kind?: 'note' | 'book';
  title: string;
  domain: string;
  readTime: string;
  /** Optional external URL (e.g. LinkedIn post or GitHub repo); internal reader lives at /nerdly/<slug>. */
  url: string;
  urlLabel?: string;
  abstract: string;
  keyMechanisms: string[];
  takeaway: string;
  previewCode?: string;
  bookMeta?: BookReadingMeta;
}

export interface NerdlyArticleContent {
  sections: ArticleSection[];
  simulation?: ArticleSimulation;
}
