export interface ArticleSection {
  heading: string;
  paragraphs: string[];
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

export type ArticleSimulation = PipelineSimulation;

export interface BookChapterItem {
  number: string;
  title: string;
  pattern: string;
  folder: string;
  done?: boolean;
}

export interface BookReadingMeta {
  authors: string;
  status: string;
  repoLabel: string;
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
