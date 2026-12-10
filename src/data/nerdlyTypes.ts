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

export interface NerdlyArticleMeta {
  id: string;
  slug: string;
  title: string;
  domain: string;
  readTime: string;
  /** Optional external URL (e.g. LinkedIn post); internal reader lives at /nerdly/<slug>. */
  url: string;
  abstract: string;
  keyMechanisms: string[];
  takeaway: string;
  previewCode?: string;
}

export interface NerdlyArticleContent {
  sections: ArticleSection[];
  simulation?: ArticleSimulation;
}
