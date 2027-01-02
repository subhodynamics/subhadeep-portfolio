const API_ENDPOINT = '/api/views';
const PORTFOLIO_KEY = 'sp-view-portfolio';
const NERDLY_HUB_KEY = 'sp-view-nerdly';
const ARTICLE_KEY_PREFIX = 'sp-view-article:';

export interface NerdlyViewStats {
  total: number | null;
  articles: Record<string, number>;
}

function hasRecorded(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function markRecorded(key: string): void {
  try {
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

async function readJsonSafe<T>(response: Response): Promise<T | null> {
  if (!response.ok) return null;
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return null;
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function trackPortfolioVisit(signal?: AbortSignal): Promise<number | null> {
  try {
    const alreadyRecorded = hasRecorded(PORTFOLIO_KEY);
    const response = await fetch(
      alreadyRecorded ? `${API_ENDPOINT}?scope=portfolio` : API_ENDPOINT,
      alreadyRecorded
        ? { method: 'GET', signal }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ target: 'portfolio' }),
            signal,
          },
    );

    const data = await readJsonSafe<{ configured?: boolean; portfolio?: number | null }>(response);
    if (!data || !data.configured || typeof data.portfolio !== 'number') {
      return null;
    }

    if (!alreadyRecorded) {
      markRecorded(PORTFOLIO_KEY);
    }
    return data.portfolio;
  } catch {
    return null;
  }
}

export async function loadNerdlyHubViews(
  slugs: string[],
  signal?: AbortSignal,
): Promise<NerdlyViewStats | null> {
  try {
    if (!hasRecorded(NERDLY_HUB_KEY)) {
      const postRes = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'nerdly' }),
        signal,
      });
      const postData = await readJsonSafe<{ configured?: boolean }>(postRes);
      if (postData?.configured) {
        markRecorded(NERDLY_HUB_KEY);
      } else if (postData && postData.configured === false) {
        return null;
      }
    }

    const query = slugs.length > 0 ? `&slugs=${encodeURIComponent(slugs.join(','))}` : '';
    const getRes = await fetch(`${API_ENDPOINT}?scope=nerdly${query}`, {
      method: 'GET',
      signal,
    });
    const data = await readJsonSafe<{
      configured?: boolean;
      total?: number | null;
      articles?: Record<string, number>;
    }>(getRes);

    if (!data || !data.configured || typeof data.total !== 'number') {
      return null;
    }

    return {
      total: data.total,
      articles: data.articles ?? {},
    };
  } catch {
    return null;
  }
}

export async function trackNerdlyArticleVisit(
  slug: string,
  signal?: AbortSignal,
): Promise<{ count: number; total: number } | null> {
  try {
    const key = `${ARTICLE_KEY_PREFIX}${slug}`;
    const alreadyRecorded = hasRecorded(key);

    if (alreadyRecorded) {
      const getRes = await fetch(
        `${API_ENDPOINT}?scope=nerdly&slugs=${encodeURIComponent(slug)}`,
        { method: 'GET', signal },
      );
      const data = await readJsonSafe<{
        configured?: boolean;
        total?: number | null;
        articles?: Record<string, number>;
      }>(getRes);
      if (!data || !data.configured || typeof data.total !== 'number') {
        return null;
      }
      return {
        count: data.articles?.[slug] ?? 0,
        total: data.total,
      };
    }

    const postRes = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: 'nerdly', slug }),
      signal,
    });
    const data = await readJsonSafe<{
      configured?: boolean;
      count?: number;
      total?: number;
    }>(postRes);

    if (!data || !data.configured || typeof data.count !== 'number' || typeof data.total !== 'number') {
      return null;
    }

    markRecorded(key);
    markRecorded(NERDLY_HUB_KEY);
    return { count: data.count, total: data.total };
  } catch {
    return null;
  }
}

export function formatCountLabel(count: number, singular: string, plural: string): string {
  const formatted = count.toLocaleString('en-US');
  return `${formatted} ${count === 1 ? singular : plural}`;
}
