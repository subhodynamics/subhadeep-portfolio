import type { NerdlyArticleContent } from './nerdlyTypes';

// Vite emits a separate lazy JS chunk per article; `/` and `/nerdly` download 0 KB of article bodies.
const articleModules = import.meta.glob<{ default: NerdlyArticleContent }>(
  '../content/nerdly/*.ts',
);

export async function loadNerdlyArticle(slug: string): Promise<NerdlyArticleContent | null> {
  const loader = articleModules[`../content/nerdly/${slug}.ts`];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}
