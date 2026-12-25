import { useEffect, useMemo, useState } from 'react';
import { nerdlyDescription, nerdlyIndex } from '../data/nerdlyIndex';
import { loadNerdlyArticle } from '../data/nerdlyLoader';
import { updateDocumentSeo } from '../data/seoHead';
import type { NerdlyArticleContent, NerdlyArticleMeta } from '../data/nerdlyTypes';
import { NerdlySimulator } from './NerdlySimulators';
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  GitHubIcon,
} from './Icons';

interface NerdlyPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

function toSectionId(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function PublicationBar({
  onNavigate,
  isArticle,
}: {
  onNavigate: (path: string) => void;
  isArticle: boolean;
}) {
  return (
    <div className="pub-bar">
      <div className="pub-bar__inner">
        <div className="pub-bar__crumbs">
          <a
            href="/"
            className="pub-bar__home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            ← Subhadeep Pathak
          </a>
          <span className="pub-bar__sep" aria-hidden="true">
            /
          </span>
          <a
            href="/nerdly"
            className={`pub-bar__brand ${!isArticle ? 'is-current' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/nerdly');
            }}
          >
            Nerdly
          </a>
        </div>

        <a href="mailto:iam@subhadeep.in" className="text-link text-link--quiet">
          iam@subhadeep.in
        </a>
      </div>
    </div>
  );
}

function ArticleReader({
  meta,
  allItems,
  onNavigate,
}: {
  meta: NerdlyArticleMeta;
  allItems: NerdlyArticleMeta[];
  onNavigate: (path: string) => void;
}) {
  const [content, setContent] = useState<NerdlyArticleContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setContent(null);

    loadNerdlyArticle(meta.slug)
      .then((loaded) => {
        if (cancelled) return;
        setContent(loaded);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setContent(null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [meta.slug]);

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

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const currentIndex = allItems.findIndex((item) => item.slug === meta.slug);
  const prevArticle = currentIndex > 0 ? allItems[currentIndex - 1] : undefined;
  const nextArticle =
    currentIndex >= 0 && currentIndex < allItems.length - 1
      ? allItems[currentIndex + 1]
      : undefined;
  const hasExternalUrl = meta.url.startsWith('http://') || meta.url.startsWith('https://');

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

      <PublicationBar onNavigate={onNavigate} isArticle />

      <div className="reader-grid">
        <aside className="reader-rail" aria-label="Article outline and actions">
          <div className="reader-rail__sticky">
            <a
              href="/nerdly"
              className="text-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/nerdly');
              }}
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
            </div>

            <div className="reader-rail__actions">
              <button type="button" className="btn-tinted btn-sm" onClick={handleCopyLink}>
                {linkCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                <span>{linkCopied ? 'Link copied' : 'Copy link'}</span>
              </button>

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
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/nerdly');
              }}
            >
              ← All notes
            </a>

            <button type="button" className="btn-tinted btn-sm" onClick={handleCopyLink}>
              {linkCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>{linkCopied ? 'Copied' : 'Share'}</span>
            </button>
          </div>

          <header className="nerdly-article__head">
            <p className="nerdly-article__meta">
              {meta.domain} · {meta.readTime}
            </p>

            <h1 id="article-title" className="nerdly-article__title">
              {meta.title}
            </h1>

            <p className="nerdly-article__abstract">{meta.abstract}</p>

            {sectionAnchors.length > 0 && (
              <details className="disclosure reader-mobile-outline">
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
                      {section.code && (
                        <pre className="nerdly-code">
                          <code>{section.code}</code>
                        </pre>
                      )}
                    </section>
                  );
                })}

                <aside className="nerdly-takeaway" aria-label="Key engineering takeaway">
                  <h3 className="nerdly-takeaway__title">Key takeaway</h3>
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
                  e.preventDefault();
                  onNavigate(`/nerdly/${prevArticle.slug}`);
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
                  e.preventDefault();
                  onNavigate(`/nerdly/${nextArticle.slug}`);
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

export default function NerdlyPage({ slug, onNavigate }: NerdlyPageProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const activeMeta = useMemo(
    () => (slug ? nerdlyIndex.find((item) => item.slug === slug) : undefined),
    [slug],
  );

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

  const domains = useMemo(() => {
    const unique = Array.from(new Set(nerdlyIndex.map((item) => item.domain)));
    return ['All', ...unique];
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return nerdlyIndex.filter((item) => {
      const domainMatch = selectedDomain === 'All' || item.domain === selectedDomain;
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
  }, [selectedDomain, query]);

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
        <PublicationBar onNavigate={onNavigate} isArticle />
        <section className="pub-container">
          <h1 className="pub-masthead__title" style={{ marginTop: '1rem' }}>
            Note not found
          </h1>
          <p className="pub-masthead__sub">
            No technical note exists at <code>/nerdly/{slug}</code>.
          </p>
        </section>
      </div>
    );
  }

  if (activeMeta) {
    return (
      <ArticleReader
        meta={activeMeta}
        allItems={nerdlyIndex}
        onNavigate={onNavigate}
      />
    );
  }

  const showSpotlight =
    selectedDomain === 'All' && query.trim() === '' && noteItems.length > 0;
  const featured = showSpotlight ? noteItems[0] : undefined;
  const remaining = showSpotlight ? noteItems.slice(1) : noteItems;

  return (
    <div className="pub-shell">
      <PublicationBar onNavigate={onNavigate} isArticle={false} />

      <div className="pub-container">
        <header className="pub-masthead">
          <div className="pub-masthead__top">
            <div>
              <h1 className="pub-masthead__title">Nerdly</h1>
              <p className="pub-masthead__sub">{nerdlyDescription}</p>
            </div>

            <div className="pub-search-wrap">
              <label htmlFor="nerdly-search" className="sr-only">
                Search technical notes
              </label>
              <input
                id="nerdly-search"
                type="search"
                className="apple-field"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes, MVCC, sendfile…"
              />
            </div>
          </div>

          <div className="topic-bar" role="group" aria-label="Filter notes by topic">
            {domains.map((domain) => {
              const active = selectedDomain === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  aria-pressed={active}
                  className={`topic-pill ${active ? 'is-active' : ''}`}
                  onClick={() => setSelectedDomain(domain)}
                >
                  {domain}
                </button>
              );
            })}
          </div>
        </header>

        {featured && (
          <article className="pub-lead">
            <div className="pub-lead__copy">
              <p className="note-row__meta">
                {featured.domain} · {featured.readTime}
              </p>
              <h2 className="pub-lead__title">
                <a
                  href={`/nerdly/${featured.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/nerdly/${featured.slug}`);
                  }}
                >
                  {featured.title}
                </a>
              </h2>
              <p className="pub-lead__abstract">{featured.abstract}</p>
              <div className="pub-lead__foot">
                <a
                  href={`/nerdly/${featured.slug}`}
                  className="btn-prominent"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/nerdly/${featured.slug}`);
                  }}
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
            {remaining.map((article) => (
              <li key={article.id} className="pub-stream__item">
                <a
                  href={`/nerdly/${article.slug}`}
                  className="pub-story"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/nerdly/${article.slug}`);
                  }}
                >
                  <div className="pub-story__main">
                    <span className="note-row__meta">
                      {article.domain} · {article.readTime}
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

            {bookItems.map((book) => (
              <article key={book.id} className="work-item">
                <div className="work-item__head">
                  <div className="work-item__title-group">
                    <h3 className="work-item__name">
                      <a
                        href={`/nerdly/${book.slug}`}
                        className="work-item__title-link"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/nerdly/${book.slug}`);
                        }}
                      >
                        <span>{book.title}</span>
                        <ChevronRightIcon size={14} />
                      </a>
                    </h3>
                    <span className="work-item__meta">
                      {book.bookMeta?.authors} · {book.readTime}
                    </span>
                  </div>

                  {book.url && (
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link text-link--quiet"
                    >
                      <GitHubIcon size={14} />
                      <span>GitHub</span>
                      <ArrowUpRightIcon size={13} />
                    </a>
                  )}
                </div>

                <p className="work-item__summary">{book.abstract}</p>

                {book.bookMeta && book.bookMeta.chapters.length > 0 && (
                  <details className="disclosure">
                    <summary className="disclosure__summary">
                      <ChevronRightIcon size={14} className="disclosure__chevron" />
                      <span>Chapters and Java code</span>
                      <span className="disclosure__hint">
                        {book.bookMeta.chapters.length} chapters
                      </span>
                    </summary>

                    <div className="disclosure__body">
                      <ul className="grouped-list" aria-label="Book chapters in repository">
                        {book.bookMeta.chapters.map((chapter) => (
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
                  </details>
                )}
              </article>
            ))}
          </section>
        )}

        {!featured && remaining.length === 0 && bookItems.length === 0 && (
          <div className="nerdly-empty">
            <p>
              No notes match &ldquo;{query}&rdquo; in {selectedDomain}.
            </p>
            <button
              type="button"
              className="btn-tinted"
              onClick={() => {
                setQuery('');
                setSelectedDomain('All');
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
