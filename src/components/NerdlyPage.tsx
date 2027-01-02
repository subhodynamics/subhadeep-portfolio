import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { nerdlyDescription, nerdlyIndex } from '../data/nerdlyIndex';
import { loadNerdlyArticle } from '../data/nerdlyLoader';
import { updateDocumentSeo } from '../data/seoHead';
import type {
  BookChapterItem,
  NerdlyArticleContent,
  NerdlyArticleMeta,
} from '../data/nerdlyTypes';
import { handleSpaLinkClick } from '../utils/navigation';
import { play, useSound } from '../utils/sound';
import type { ThemeMode } from '../utils/theme';
import { useCopyStatus } from '../utils/useCopyStatus';
import {
  formatCountLabel,
  loadNerdlyHubViews,
  trackNerdlyArticleVisit,
  type NerdlyViewStats,
} from '../utils/views';
import { NerdlySectionVisual, NerdlySimulator } from './NerdlySimulators';
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  EyeIcon,
  GitHubIcon,
  MoonIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './Icons';

interface NerdlyPageProps {
  slug?: string;
  email: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

interface TopicGroup {
  id: string;
  label: string;
  domains?: string[];
}

const TOPIC_GROUPS: TopicGroup[] = [
  { id: 'all', label: 'All' },
  {
    id: 'systems',
    label: 'Systems & Storage',
    domains: [
      'Backend Systems',
      'Distributed Systems',
      'Database Internals',
      'Search & Storage',
    ],
  },
  {
    id: 'runtime',
    label: 'Runtime & React',
    domains: ['Runtime Security', 'Frontend & React'],
  },
  {
    id: 'patterns',
    label: 'Design Patterns',
    domains: ['Design Patterns'],
  },
];

const CHAPTER_FAMILY_ORDER: { label: string; folders: string[] }[] = [
  {
    label: 'Creational',
    folders: ['04-factory', '05-singleton'],
  },
  {
    label: 'Structural',
    folders: ['03-decorator', '07-adapter-facade', '11-proxy'],
  },
  {
    label: 'Behavioral',
    folders: ['01-strategy', '02-observer', '06-command', '08-template-method', '10-state'],
  },
];

function groupBookChapters(chapters: BookChapterItem[]) {
  const byFolder = new Map(chapters.map((ch) => [ch.folder, ch]));
  const grouped = CHAPTER_FAMILY_ORDER.map((family) => ({
    label: family.label,
    items: family.folders
      .map((folder) => byFolder.get(folder))
      .filter((ch): ch is BookChapterItem => ch !== undefined),
  })).filter((group) => group.items.length > 0);

  const assigned = new Set(CHAPTER_FAMILY_ORDER.flatMap((f) => f.folders));
  const remaining = chapters.filter((ch) => !assigned.has(ch.folder));
  if (remaining.length > 0) {
    grouped.push({ label: 'Other', items: remaining });
  }
  return grouped;
}

function toSectionId(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function readInitialFilters(): { topicId: string; query: string } {
  if (typeof window === 'undefined') {
    return { topicId: 'all', query: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTopic = params.get('topic') ?? 'all';
  const validTopic = TOPIC_GROUPS.some((g) => g.id === rawTopic) ? rawTopic : 'all';
  return {
    topicId: validTopic,
    query: params.get('q') ?? '',
  };
}

function PublicationBar({
  email,
  theme,
  onToggleTheme,
  onNavigate,
  isArticle,
}: {
  email: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  isArticle: boolean;
}) {
  const { soundEnabled, toggleSound } = useSound();

  return (
    <div className="pub-bar">
      <div className="pub-bar__inner">
        <div className="pub-bar__crumbs">
          <a
            href="/"
            className="pub-bar__home"
            data-hear="navigate"
            data-hear-emphasis="subtle"
            onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
          >
            ← Subhadeep Pathak
          </a>
          <span className="pub-bar__sep" aria-hidden="true">
            /
          </span>
          <a
            href="/nerdly"
            className={`pub-bar__brand ${!isArticle ? 'is-current' : ''}`}
            data-hear="navigate"
            data-hear-emphasis="subtle"
            onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
          >
            Nerdly
          </a>
        </div>

        <div className="pub-bar__actions">
          <a
            href={`mailto:${email}`}
            className="text-link text-link--quiet pub-bar__email"
            data-hear="send"
            data-hear-emphasis="subtle"
          >
            {email}
          </a>
          <button
            type="button"
            className={`btn-tinted btn-icon-only btn-sm ${soundEnabled ? 'is-sound-on' : ''}`}
            aria-pressed={soundEnabled}
            onClick={(e) => toggleSound(e.currentTarget)}
            aria-label={soundEnabled ? 'Turn UI sounds off' : 'Turn UI sounds on'}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
          >
            {soundEnabled ? <VolumeOnIcon size={15} /> : <VolumeOffIcon size={15} />}
          </button>
          <button
            type="button"
            className="btn-tinted btn-icon-only btn-sm"
            onClick={(e) => {
              const nextCue = theme === 'dark' ? 'on' : 'off';
              onToggleTheme();
              play(nextCue, { el: e.currentTarget, emphasis: 'subtle' });
            }}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function ArticleReader({
  meta,
  allItems,
  articleReads,
  email,
  theme,
  onToggleTheme,
  onNavigate,
}: {
  meta: NerdlyArticleMeta;
  allItems: NerdlyArticleMeta[];
  articleReads: number | null;
  email: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}) {
  const [content, setContent] = useState<NerdlyArticleContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('');
  const { status: copyStatus, copy } = useCopyStatus();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    setContent(null);

    loadNerdlyArticle(meta.slug)
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) {
          setLoadError(true);
          setLoading(false);
          return;
        }
        setContent(loaded);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setContent(null);
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [meta.slug, retryToken]);

  const sectionAnchors = useMemo(
    () =>
      (content?.sections ?? []).map((section) => ({
        id: toSectionId(section.heading),
        heading: section.heading,
      })),
    [content],
  );

  useEffect(() => {
    setActiveSectionId(sectionAnchors[0]?.id ?? '');

    const handleScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.max(0, Math.min(100, (window.scrollY / total) * 100)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [meta.slug, sectionAnchors]);

  useEffect(() => {
    const elements = sectionAnchors
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionAnchors]);

  const handleCopyLink = (e?: MouseEvent<HTMLButtonElement>) => {
    const target = e?.currentTarget;
    copy(
      window.location.href,
      () => play('success', { el: target, emphasis: 'subtle' }),
      undefined,
      () => play('error', { el: target }),
    );
  };

  const navigableItems = useMemo(() => {
    const notesOnly = allItems.filter((item) => item.kind !== 'book');
    return meta.kind === 'book' ? allItems : notesOnly;
  }, [allItems, meta.kind]);

  const currentIndex = navigableItems.findIndex((item) => item.slug === meta.slug);
  const prevArticle = currentIndex > 0 ? navigableItems[currentIndex - 1] : undefined;
  const nextArticle =
    currentIndex >= 0 && currentIndex < navigableItems.length - 1
      ? navigableItems[currentIndex + 1]
      : undefined;
  const hasExternalUrl = meta.url.startsWith('http://') || meta.url.startsWith('https://');

  const copyLabel =
    copyStatus === 'copied'
      ? 'Link copied'
      : copyStatus === 'error'
        ? 'Copy unavailable'
        : 'Copy link';

  const mobileCopyLabel =
    copyStatus === 'copied'
      ? 'Copied'
      : copyStatus === 'error'
        ? 'Copy failed'
        : 'Share';

  return (
    <div className="pub-shell">
      <div
        className="reading-progress"
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress)}
      >
        <div
          className="reading-progress__bar"
          style={{ width: `${scrollProgress.toFixed(1)}%` }}
        />
      </div>

      <PublicationBar
        email={email}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        isArticle
      />

      <div className="reader-grid">
        <aside className="reader-rail" aria-label="Article outline and actions">
          <div className="reader-rail__sticky">
            <a
              href="/nerdly"
              className="text-link"
              data-hear="navigate"
              data-hear-emphasis="subtle"
              onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
            >
              ← All notes
            </a>

            {sectionAnchors.length > 0 && (
              <nav className="reader-toc" aria-label="On this page">
                <p className="reader-toc__heading">Outline</p>
                {sectionAnchors.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className={`reader-toc__link ${activeSectionId === sec.id ? 'is-active' : ''}`}
                  >
                    {sec.heading}
                  </a>
                ))}
              </nav>
            )}

            <div className="reader-rail__meta">
              <p className="reader-toc__heading">Topics</p>
              <p className="reader-rail__tags">{meta.keyMechanisms.join(' · ')}</p>
              {articleReads !== null && (
                <p className="reader-rail__reads">
                  <EyeIcon size={13} />
                  <span>{formatCountLabel(articleReads, 'read', 'reads')}</span>
                </p>
              )}
            </div>

            <div className="reader-rail__actions">
              <button type="button" className="btn-tinted btn-sm" onClick={handleCopyLink}>
                {copyStatus === 'copied' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                <span>{copyLabel}</span>
              </button>

              <span className="sr-only" role="status" aria-live="polite">
                {copyStatus === 'copied'
                  ? 'Article link copied to clipboard.'
                  : copyStatus === 'error'
                    ? 'Could not copy link automatically. Copy the URL from the browser address bar.'
                    : ''}
              </span>

              {hasExternalUrl && (
                <a
                  href={meta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link text-link--quiet"
                >
                  <span>{meta.urlLabel ?? 'LinkedIn'}</span>
                  <ArrowUpRightIcon size={13} />
                </a>
              )}
            </div>
          </div>
        </aside>

        <article className="reader-article" aria-labelledby="article-title">
          <div className="reader-mobile-bar">
            <a
              href="/nerdly"
              className="text-link"
              data-hear="navigate"
              data-hear-emphasis="subtle"
              onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
            >
              ← All notes
            </a>

            <button type="button" className="btn-tinted btn-sm" onClick={handleCopyLink}>
              {copyStatus === 'copied' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>{mobileCopyLabel}</span>
            </button>
          </div>

          <header className="nerdly-article__head">
            <p className="nerdly-article__meta">
              {meta.domain} · {meta.readTime}
              {articleReads !== null && (
                <> · {formatCountLabel(articleReads, 'read', 'reads')}</>
              )}
            </p>

            <h1 id="article-title" className="nerdly-article__title">
              {meta.title}
            </h1>

            <p className="nerdly-article__abstract">{meta.abstract}</p>

            {sectionAnchors.length > 0 && (
              <details
                className="disclosure reader-mobile-outline"
                onToggle={(e) =>
                  play(e.currentTarget.open ? 'open' : 'close', {
                    el: e.currentTarget,
                    emphasis: 'subtle',
                  })
                }
              >
                <summary className="disclosure__summary">
                  <ChevronRightIcon size={14} className="disclosure__chevron" />
                  <span>Outline</span>
                  <span className="disclosure__hint">{sectionAnchors.length} sections</span>
                </summary>
                <div className="disclosure__body">
                  <nav className="outline-links" aria-label="Article sections">
                    {sectionAnchors.map((sec) => (
                      <a key={sec.id} href={`#${sec.id}`} className="outline-links__item">
                        {sec.heading}
                      </a>
                    ))}
                  </nav>
                </div>
              </details>
            )}
          </header>

          <div className="nerdly-article__body">
            {loading && (
              <p className="nerdly-loading" role="status">
                Loading note…
              </p>
            )}

            {!loading && (loadError || !content) && (
              <section className="nerdly-empty" aria-label="Article loading error">
                <p>Could not load this note. A recent update may require retrying or reloading.</p>
                <div className="work-item__links">
                  <button
                    type="button"
                    className="btn-prominent"
                    onClick={() => setRetryToken((c) => c + 1)}
                  >
                    Retry
                  </button>
                  <a
                    href="/nerdly"
                    className="btn-tinted"
                    onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
                  >
                    Back to Nerdly
                  </a>
                </div>
              </section>
            )}

            {!loading && content && (
              <>
                {content.simulation && <NerdlySimulator simulation={content.simulation} />}

                {content.sections.map((section) => {
                  const secId = toSectionId(section.heading);
                  return (
                    <section key={secId} id={secId} className="nerdly-section">
                      <h2 className="nerdly-section__h2">{section.heading}</h2>
                      {section.paragraphs.map((paragraph, index) => (
                        <p key={index} className="nerdly-section__p">
                          {paragraph}
                        </p>
                      ))}
                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="plain-list nerdly-list">
                          {section.bullets.map((bullet, index) => (
                            <li key={index}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                      {section.table && (
                        <div className="nerdly-table-wrap">
                          <table className="nerdly-table">
                            {section.table.caption && (
                              <caption className="sr-only">{section.table.caption}</caption>
                            )}
                            <thead>
                              <tr>
                                {section.table.headers.map((header) => (
                                  <th key={header} scope="col">
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {section.table.rows.map((row, rIdx) => {
                                const outcome = row[row.length - 1] ?? '';
                                const isSelected = outcome.toLowerCase() === 'selected';
                                return (
                                  <tr
                                    key={rIdx}
                                    className={isSelected ? 'nerdly-table__row--selected' : ''}
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx}>
                                        {cIdx === row.length - 1 ? (
                                          <span
                                            className={`nerdly-status ${
                                              isSelected
                                                ? 'nerdly-status--selected'
                                                : 'nerdly-status--muted'
                                            }`}
                                          >
                                            {cell}
                                          </span>
                                        ) : cIdx === 0 ? (
                                          <strong>{cell}</strong>
                                        ) : (
                                          cell
                                        )}
                                      </td>
                                    ))}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                      {section.visual && <NerdlySectionVisual kind={section.visual} />}
                      {section.code && (
                        <pre className="nerdly-code">
                          <code>{section.code}</code>
                        </pre>
                      )}
                    </section>
                  );
                })}

                <aside className="nerdly-takeaway" aria-label="Key engineering takeaway">
                  <h2 className="nerdly-takeaway__title">Key takeaway</h2>
                  <p className="nerdly-takeaway__text">{meta.takeaway}</p>
                </aside>
              </>
            )}
          </div>

          <nav className="nerdly-pager" aria-label="Article navigation">
            {prevArticle ? (
              <a
                href={`/nerdly/${prevArticle.slug}`}
                className="nerdly-pager__link"
                onClick={(e) => {
                  play('navigate', {
                    direction: 'back',
                    el: e.currentTarget,
                    emphasis: 'subtle',
                  });
                  handleSpaLinkClick(e, `/nerdly/${prevArticle.slug}`, onNavigate);
                }}
              >
                <span className="nerdly-pager__dir">← Previous</span>
                <span className="nerdly-pager__title">{prevArticle.title}</span>
              </a>
            ) : (
              <span />
            )}

            {nextArticle && (
              <a
                href={`/nerdly/${nextArticle.slug}`}
                className="nerdly-pager__link nerdly-pager__link--right"
                onClick={(e) => {
                  play('navigate', {
                    direction: 'forward',
                    el: e.currentTarget,
                    emphasis: 'subtle',
                  });
                  handleSpaLinkClick(e, `/nerdly/${nextArticle.slug}`, onNavigate);
                }}
              >
                <span className="nerdly-pager__dir">Next →</span>
                <span className="nerdly-pager__title">{nextArticle.title}</span>
              </a>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}

export default function NerdlyPage({
  slug,
  email,
  theme,
  onToggleTheme,
  onNavigate,
}: NerdlyPageProps) {
  const initialFilters = useMemo(() => readInitialFilters(), []);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(initialFilters.topicId);
  const [query, setQuery] = useState<string>(initialFilters.query);
  const [viewStats, setViewStats] = useState<NerdlyViewStats>({
    total: null,
    articles: {},
  });
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeMeta = useMemo(
    () => (slug ? nerdlyIndex.find((item) => item.slug === slug) : undefined),
    [slug],
  );

  useEffect(() => {
    const controller = new AbortController();

    if (activeMeta) {
      trackNerdlyArticleVisit(activeMeta.slug, controller.signal).then((res) => {
        if (!res) return;
        setViewStats((prev) => ({
          total: res.total,
          articles: {
            ...prev.articles,
            [activeMeta.slug]: res.count,
          },
        }));
      });
    } else if (!slug) {
      const slugs = nerdlyIndex.map((item) => item.slug);
      loadNerdlyHubViews(slugs, controller.signal).then((stats) => {
        if (!stats) return;
        setViewStats(stats);
      });
    }

    return () => controller.abort();
  }, [activeMeta, slug]);

  useEffect(() => {
    if (activeMeta) {
      updateDocumentSeo({
        title: `${activeMeta.title} - Nerdly · subhadeep.in`,
        description: activeMeta.abstract,
        canonicalPath: `/nerdly/${activeMeta.slug}`,
        ogType: 'article',
        ogImagePath: `/og/${activeMeta.slug}.png`,
        ogImageAlt: `${activeMeta.title} - ${activeMeta.domain}`,
      });
    } else {
      updateDocumentSeo({
        title: 'Nerdly - Technical Writing · Subhadeep Pathak',
        description: nerdlyDescription,
        canonicalPath: '/nerdly',
        ogType: 'website',
        ogImagePath: '/og/nerdly.png',
        ogImageAlt: 'Nerdly - Technical Writing by Subhadeep Pathak',
      });
    }
  }, [activeMeta]);

  useEffect(() => {
    if (slug || typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (selectedTopicId !== 'all') {
      params.set('topic', selectedTopicId);
    }
    const trimmed = query.trim();
    if (trimmed) {
      params.set('q', trimmed);
    }
    const nextSearch = params.toString();
    const nextUrl = nextSearch ? `/nerdly?${nextSearch}` : '/nerdly';
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, [query, selectedTopicId, slug]);

  useEffect(() => {
    if (slug) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slug]);

  const activeTopicGroup = useMemo(
    () => TOPIC_GROUPS.find((g) => g.id === selectedTopicId) ?? TOPIC_GROUPS[0],
    [selectedTopicId],
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return nerdlyIndex.filter((item) => {
      const domainMatch =
        !activeTopicGroup.domains || activeTopicGroup.domains.includes(item.domain);
      if (!domainMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.abstract.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.keyMechanisms.some((m) => m.toLowerCase().includes(q)) ||
        (item.bookMeta?.authors.toLowerCase().includes(q) ?? false) ||
        (item.bookMeta?.chapters.some(
          (ch) =>
            ch.pattern.toLowerCase().includes(q) || ch.title.toLowerCase().includes(q),
        ) ??
          false)
      );
    });
  }, [activeTopicGroup, query]);

  const noteItems = useMemo(
    () => filteredItems.filter((item) => item.kind !== 'book'),
    [filteredItems],
  );
  const bookItems = useMemo(
    () => filteredItems.filter((item) => item.kind === 'book'),
    [filteredItems],
  );

  if (slug && !activeMeta) {
    return (
      <div className="pub-shell">
        <PublicationBar
          email={email}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onNavigate={onNavigate}
          isArticle
        />
        <section className="pub-container">
          <div className="nerdly-empty">
            <h1 className="pub-masthead__title">Note not found</h1>
            <p className="pub-masthead__sub">
              No technical note exists at <code>/nerdly/{slug}</code>.
            </p>
            <a
              href="/nerdly"
              className="btn-tinted"
              onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
            >
              Browse all notes
            </a>
          </div>
        </section>
      </div>
    );
  }

  if (activeMeta) {
    const reads = viewStats.articles[activeMeta.slug];
    return (
      <ArticleReader
        meta={activeMeta}
        allItems={nerdlyIndex}
        articleReads={typeof reads === 'number' ? reads : null}
        email={email}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
      />
    );
  }

  const showSpotlight =
    selectedTopicId === 'all' && query.trim() === '' && noteItems.length > 0;
  const featured = showSpotlight ? noteItems[0] : undefined;
  const remaining = showSpotlight ? noteItems.slice(1) : noteItems;

  return (
    <div className="pub-shell">
      <PublicationBar
        email={email}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        isArticle={false}
      />

      <div className="pub-container">
        <header className="pub-masthead">
          <div className="pub-masthead__top">
            <div>
              <h1 className="pub-masthead__title">Nerdly</h1>
              <p className="pub-masthead__sub">{nerdlyDescription}</p>
              {viewStats.total !== null && (
                <p className="pub-masthead__stats">
                  <EyeIcon size={14} />
                  <span>{formatCountLabel(viewStats.total, 'total read', 'total reads')}</span>
                </p>
              )}
            </div>

            <div className="pub-search-wrap">
              <label htmlFor="nerdly-search" className="sr-only">
                Search technical notes
              </label>
              <input
                ref={searchInputRef}
                id="nerdly-search"
                type="search"
                className="apple-field"
                data-hear
                data-hear-emphasis="subtle"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    setQuery('');
                  }
                }}
                placeholder="Search notes (press /)"
              />
            </div>
          </div>

          <div className="topic-bar" role="group" aria-label="Filter notes by topic">
            {TOPIC_GROUPS.map((group) => {
              const active = selectedTopicId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={active}
                  className={`topic-pill ${active ? 'is-active' : ''}`}
                  data-hear="select"
                  data-hear-emphasis="subtle"
                  onClick={() => setSelectedTopicId(group.id)}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </header>

        {featured && (
          <article className="pub-lead">
            <div>
              <p className="note-row__meta">
                {featured.domain} · {featured.readTime}
                {typeof viewStats.articles[featured.slug] === 'number' && (
                  <> · {formatCountLabel(viewStats.articles[featured.slug], 'read', 'reads')}</>
                )}
              </p>
              <h2 className="pub-lead__title">
                <a
                  href={`/nerdly/${featured.slug}`}
                  data-hear="navigate"
                  data-hear-emphasis="subtle"
                  onClick={(e) =>
                    handleSpaLinkClick(e, `/nerdly/${featured.slug}`, onNavigate)
                  }
                >
                  {featured.title}
                </a>
              </h2>
              <p className="pub-lead__abstract">{featured.abstract}</p>
              <div className="pub-lead__foot">
                <a
                  href={`/nerdly/${featured.slug}`}
                  className="btn-prominent"
                  data-hear="navigate"
                  data-hear-emphasis="subtle"
                  onClick={(e) =>
                    handleSpaLinkClick(e, `/nerdly/${featured.slug}`, onNavigate)
                  }
                >
                  <span>Read article</span>
                  <ChevronRightIcon size={15} />
                </a>
                <span className="pub-lead__tags">
                  {featured.keyMechanisms.slice(0, 3).join(' · ')}
                </span>
              </div>
            </div>

            {featured.previewCode && (
              <div className="pub-lead__specimen">
                <pre className="nerdly-code">
                  <code>{featured.previewCode}</code>
                </pre>
                <p className="pub-lead__takeaway">{featured.takeaway}</p>
              </div>
            )}
          </article>
        )}

        {remaining.length > 0 && (
          <ul className="pub-stream" aria-label="Technical notes">
            {remaining.map((article, idx) => (
              <li
                key={article.id}
                className="pub-stream__item"
                style={{ '--stagger': idx } as CSSProperties}
              >
                <a
                  href={`/nerdly/${article.slug}`}
                  className="pub-story"
                  data-hear="navigate"
                  data-hear-emphasis="subtle"
                  onClick={(e) =>
                    handleSpaLinkClick(e, `/nerdly/${article.slug}`, onNavigate)
                  }
                >
                  <div className="pub-story__main">
                    <span className="note-row__meta">
                      {article.domain} · {article.readTime}
                      {typeof viewStats.articles[article.slug] === 'number' && (
                        <> · {formatCountLabel(viewStats.articles[article.slug], 'read', 'reads')}</>
                      )}
                    </span>
                    <h2 className="pub-story__title">{article.title}</h2>
                    <p className="pub-story__abstract">{article.abstract}</p>
                    <span className="pub-story__tags">
                      {article.keyMechanisms.join(' · ')}
                    </span>
                  </div>
                  <ChevronRightIcon size={16} className="pub-story__arrow" />
                </a>
              </li>
            ))}
          </ul>
        )}

        {bookItems.length > 0 && (
          <section className="section pub-reading" aria-labelledby="nerdly-reading-heading">
            <h2 id="nerdly-reading-heading" className="section__title">
              Currently reading
            </h2>

            {bookItems.map((book) => {
              const chapterGroups = book.bookMeta
                ? groupBookChapters(book.bookMeta.chapters)
                : [];
              return (
                <article key={book.id} className="work-item">
                  <div className="work-item__head">
                    <div className="work-item__title-group">
                      <h3 className="work-item__name">
                        <a
                          href={`/nerdly/${book.slug}`}
                          className="work-item__title-link"
                          data-hear="navigate"
                          data-hear-emphasis="subtle"
                          onClick={(e) =>
                            handleSpaLinkClick(e, `/nerdly/${book.slug}`, onNavigate)
                          }
                        >
                          <span>{book.title}</span>
                          <ChevronRightIcon size={14} />
                        </a>
                      </h3>
                      <span className="work-item__meta">
                        {book.bookMeta?.authors} · {book.readTime}
                        {typeof viewStats.articles[book.slug] === 'number' && (
                          <> · {formatCountLabel(viewStats.articles[book.slug], 'read', 'reads')}</>
                        )}
                      </span>
                    </div>

                    {book.url && (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link text-link--quiet"
                        data-hear="tap"
                        data-hear-emphasis="subtle"
                      >
                        <GitHubIcon size={14} />
                        <span>GitHub</span>
                        <ArrowUpRightIcon size={13} />
                      </a>
                    )}
                  </div>

                  <p className="work-item__summary">{book.abstract}</p>

                  {chapterGroups.length > 0 && (
                    <details
                      className="disclosure"
                      onToggle={(e) =>
                        play(e.currentTarget.open ? 'open' : 'close', {
                          el: e.currentTarget,
                          emphasis: 'subtle',
                        })
                      }
                    >
                      <summary className="disclosure__summary">
                        <ChevronRightIcon size={14} className="disclosure__chevron" />
                        <span>Chapters and Java code</span>
                        <span className="disclosure__hint">
                          {book.bookMeta?.chapters.length} chapters · {chapterGroups.length} families
                        </span>
                      </summary>

                      <div className="disclosure__body chapter-groups">
                        {chapterGroups.map((group) => (
                          <div key={group.label} className="chapter-group">
                            <p className="chapter-group__title">{group.label}</p>
                            <ul
                              className="grouped-list"
                              aria-label={`${group.label} pattern chapters`}
                            >
                              {group.items.map((chapter) => (
                                <li key={chapter.folder} className="grouped-list__item">
                                  <a
                                    href={`${book.url}/tree/main/${chapter.folder}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="grouped-list__row"
                                  >
                                    <span className="grouped-list__primary">
                                      <span className="chapter-num">{chapter.number}</span>{' '}
                                      {chapter.pattern}
                                    </span>
                                    <span className="grouped-list__trailing">
                                      <span>{chapter.title}</span>
                                      <ArrowUpRightIcon size={13} />
                                    </span>
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {!featured && remaining.length === 0 && bookItems.length === 0 && (
          <div className="nerdly-empty">
            <p>
              No notes match &ldquo;{query}&rdquo; in {activeTopicGroup.label}.
            </p>
            <button
              type="button"
              className="btn-tinted"
              data-hear="tap"
              data-hear-emphasis="subtle"
              onClick={() => {
                setQuery('');
                setSelectedTopicId('all');
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
