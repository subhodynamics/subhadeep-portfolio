import { useEffect, useMemo, useState } from 'react';
import { Button, Glass, Progress, SearchField, Select } from 'glisse';
import { nerdlyDescription, nerdlyIndex } from '../data/nerdlyIndex';
import { loadNerdlyArticle } from '../data/nerdlyLoader';
import { updateDocumentSeo } from '../data/seoHead';
import type { NerdlyArticleContent, NerdlyArticleMeta } from '../data/nerdlyTypes';
import { NerdlySimulator } from './NerdlySimulators';
import { ArrowUpRightIcon, CheckIcon, CopyIcon, GitHubIcon } from './Icons';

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
  const [activeSectionId, setActiveSectionId] = useState<string>('');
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
    <article className="nerdly-band" aria-labelledby="article-title">
      <div className="nerdly-progress" aria-hidden="true">
        <Progress
          aria-label="Article reading progress"
          value={scrollProgress / 100}
          style={{ maxWidth: 'none', borderRadius: 0 }}
        />
      </div>

      <div className="shell">
        <div className="nerdly-reader-layout">
          <aside className="nerdly-toc" aria-label="Article outline and actions">
            <a
              href="/nerdly"
              className="nerdly-back"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/nerdly');
              }}
            >
              ← All notes on Nerdly
            </a>

            {sectionAnchors.length > 0 && (
              <div className="nerdly-toc__group">
                <p className="nerdly-toc__label">On this page</p>
                <nav className="nerdly-toc__links">
                  {sectionAnchors.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      aria-current={activeSectionId === sec.id ? 'true' : undefined}
                    >
                      {sec.heading}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <div className="nerdly-toc__group">
              <p className="nerdly-toc__label">Mechanisms</p>
              <div className="utility-card__chips">
                {meta.keyMechanisms.map((mech) => (
                  <span key={mech} className="chip">
                    {mech}
                  </span>
                ))}
              </div>
            </div>

            <div className="nerdly-toc__actions">
              <Button
                size="md"
                icon={linkCopied ? <CheckIcon size={null} /> : <CopyIcon size={null} />}
                tint={linkCopied ? 'var(--signal-live)' : undefined}
                onClick={handleCopyLink}
              >
                {linkCopied ? 'Link copied' : 'Copy link'}
              </Button>

              {hasExternalUrl && (
                <a
                  href={meta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="writing-ext"
                >
                  <span>{meta.urlLabel ?? 'Read on LinkedIn'}</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              )}
            </div>
          </aside>

          <div className="nerdly-reader">
            <div className="nerdly-mobile-top">
              <a
                href="/nerdly"
                className="nerdly-back"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/nerdly');
                }}
              >
                ← All notes
              </a>

              <Button
                size="sm"
                icon={linkCopied ? <CheckIcon size={null} /> : <CopyIcon size={null} />}
                tint={linkCopied ? 'var(--signal-live)' : undefined}
                onClick={handleCopyLink}
              >
                {linkCopied ? 'Copied' : 'Share'}
              </Button>
            </div>

            <header className="nerdly-article__head">
              <div className="nerdly-article__meta">
                <span>{meta.domain}</span>
                <span>·</span>
                <span>{meta.readTime}</span>
              </div>

              <h1 id="article-title" className="nerdly-article__title">
                {meta.title}
              </h1>

              <p className="nerdly-article__abstract">{meta.abstract}</p>

              {(sectionAnchors.length > 0 || hasExternalUrl) && (
                <details className="nerdly-mobile-outline">
                  <summary className="nerdly-mobile-outline__summary">
                    <span>Outline &amp; key mechanisms</span>
                    <span className="nerdly-mobile-outline__count">
                      {sectionAnchors.length} sections
                    </span>
                  </summary>
                  <div className="nerdly-mobile-outline__body">
                    {sectionAnchors.length > 0 && (
                      <nav className="nerdly-toc__links" aria-label="Article sections">
                        {sectionAnchors.map((sec) => (
                          <a key={sec.id} href={`#${sec.id}`}>
                            {sec.heading}
                          </a>
                        ))}
                      </nav>
                    )}
                    <div className="utility-card__chips">
                      {meta.keyMechanisms.map((mech) => (
                        <span key={mech} className="chip">
                          {mech}
                        </span>
                      ))}
                    </div>
                    {hasExternalUrl && (
                      <a
                        href={meta.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="writing-ext"
                      >
                        <span>{meta.urlLabel ?? 'Read on LinkedIn'}</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    )}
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
                    <p className="nerdly-takeaway__label">Key Takeaway</p>
                    <p className="nerdly-takeaway__text">{meta.takeaway}</p>
                  </aside>
                </>
              )}
            </div>

            <nav className="nerdly-pager" aria-label="Article navigation">
              <div>
                {prevArticle && (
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
                )}
              </div>

              <div className="nerdly-pager__right">
                {nextArticle && (
                  <a
                    href={`/nerdly/${nextArticle.slug}`}
                    className="nerdly-pager__link"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/nerdly/${nextArticle.slug}`);
                    }}
                  >
                    <span className="nerdly-pager__dir">Next →</span>
                    <span className="nerdly-pager__title">{nextArticle.title}</span>
                  </a>
                )}
              </div>
            </nav>
          </div>
        </div>
      </div>
    </article>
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
        title: `${activeMeta.title} — Nerdly · subhadeep.in`,
        description: activeMeta.abstract,
        canonicalPath: `/nerdly/${activeMeta.slug}`,
        ogType: 'article',
        ogImagePath: `/og/${activeMeta.slug}.png`,
        ogImageAlt: `${activeMeta.title} — ${activeMeta.domain}`,
      });
    } else {
      updateDocumentSeo({
        title: 'Nerdly — Technical Writing · Subhadeep Pathak',
        description: nerdlyDescription,
        canonicalPath: '/nerdly',
        ogType: 'website',
        ogImagePath: '/og/nerdly.png',
        ogImageAlt: 'Nerdly — Technical Writing by Subhadeep Pathak',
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

  const totalNotes = useMemo(
    () => nerdlyIndex.filter((item) => item.kind !== 'book').length,
    [],
  );
  const totalBooks = useMemo(
    () => nerdlyIndex.filter((item) => item.kind === 'book').length,
    [],
  );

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
      <section className="nerdly-band">
        <div className="shell">
          <div className="nerdly-reader">
            <a
              href="/nerdly"
              className="nerdly-back"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/nerdly');
              }}
            >
              ← Back to Nerdly
            </a>
            <h1 className="section-heading" style={{ marginTop: '1rem' }}>
              Note not found
            </h1>
            <p className="nerdly-lead">
              No technical note exists at <code>/nerdly/{slug}</code>.
            </p>
          </div>
        </div>
      </section>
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
    <section className="nerdly-band" aria-labelledby="nerdly-heading">
      <div className="shell">
        <div className="nerdly-pub-head">
          <div>
            <div className="nerdly-breadcrumb">
              <a
                href="/"
                className="nerdly-back"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
              >
                subhadeep.in
              </a>
              <span aria-hidden="true">/</span>
              <span>nerdly</span>
              <span className="nerdly-count-pill">
                {totalNotes} notes{totalBooks > 0 ? ` · ${totalBooks} reading` : ''}
              </span>
            </div>

            <h1 id="nerdly-heading" className="nerdly-pub-title">
              Nerdly
            </h1>
            <p className="nerdly-lead">{nerdlyDescription}</p>
          </div>

          <div className="nerdly-controls">
            <label htmlFor="nerdly-search" className="sr-only">
              Search technical notes
            </label>
            <SearchField
              id="nerdly-search"
              size="lg"
              className="nerdly-search"
              aria-label="Search technical notes"
              value={query}
              onValueChange={setQuery}
              placeholder="Search notes, MVCC, sendfile, patterns..."
            />

            <div className="nerdly-filters">
              <Select
                size="lg"
                aria-label="Filter notes by topic"
                items={domains.map((domain) => ({
                  value: domain,
                  label: domain === 'All' ? 'All topics' : domain,
                }))}
                value={selectedDomain}
                onValueChange={setSelectedDomain}
              />
            </div>
          </div>
        </div>

        {featured && (
          <article className="nerdly-featured">
            <div className="nerdly-featured__main">
              <div className="nerdly-card__meta">
                <span>Featured · {featured.domain}</span>
                <span>{featured.readTime}</span>
              </div>

              <h2 className="nerdly-featured__title">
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

              <p className="nerdly-featured__abstract">{featured.abstract}</p>

              <div className="nerdly-featured__actions">
                <a
                  href={`/nerdly/${featured.slug}`}
                  className="btn-pill-primary"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/nerdly/${featured.slug}`);
                  }}
                >
                  <span>Read deep dive</span>
                  <ArrowUpRightIcon size={15} />
                </a>

                <ul className="utility-card__chips" aria-label="Featured mechanisms">
                  {featured.keyMechanisms.map((mech) => (
                    <li key={mech} className="chip">
                      {mech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Glass
              variant="regular"
              className="nerdly-featured__aside"
              style={{ borderRadius: 18 }}
            >
              <p className="nerdly-takeaway__label">Core Mechanism</p>
              <p className="nerdly-featured__takeaway">{featured.takeaway}</p>
              {featured.previewCode && (
                <pre className="nerdly-code" style={{ marginTop: '0.875rem' }}>
                  <code>{featured.previewCode}</code>
                </pre>
              )}
            </Glass>
          </article>
        )}

        {remaining.length > 0 && (
          <div
            className={`nerdly-grid ${
              remaining.length === 2 || remaining.length === 4 ? 'nerdly-grid--two' : ''
            }`}
          >
            {remaining.map((article) => (
              <article key={article.id} className="nerdly-card">
                <div>
                  <div className="nerdly-card__meta">
                    <span>{article.domain}</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h2 className="nerdly-card__title">
                    <a
                      href={`/nerdly/${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/nerdly/${article.slug}`);
                      }}
                    >
                      {article.title}
                    </a>
                  </h2>

                  <p className="nerdly-card__abstract">{article.abstract}</p>
                </div>

                <div className="nerdly-card__foot">
                  <ul className="utility-card__chips" aria-label="Key topics">
                    {article.keyMechanisms.map((mech) => (
                      <li key={mech} className="chip">
                        {mech}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={`/nerdly/${article.slug}`}
                    className="nerdly-card__read"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/nerdly/${article.slug}`);
                    }}
                  >
                    <span>Read note</span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {bookItems.length > 0 && (
          <section className="nerdly-reading" aria-labelledby="nerdly-reading-heading">
            <div className="nerdly-reading__head">
              <div>
                <p className="nerdly-reading__eyebrow">
                  <span className="live-dot" aria-hidden="true" />
                  <span>Reading Log</span>
                </p>
                <h2 id="nerdly-reading-heading" className="nerdly-reading__heading">
                  Currently Reading
                </h2>
              </div>
              <p className="nerdly-reading__sub">
                Book notes and Java code as I read through them.
              </p>
            </div>

            {bookItems.map((book) => (
              <article key={book.id} className="nerdly-reading-card">
                <div className="nerdly-reading-card__main">
                  <div className="nerdly-reading-card__top">
                    <div className="nerdly-card__meta" style={{ marginBottom: 0 }}>
                      <span>
                        {book.bookMeta?.status ?? 'Reading'} · {book.domain}
                      </span>
                      <span>{book.readTime}</span>
                    </div>

                    {book.url && (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="utility-card__repo"
                        aria-label={`View ${book.title} repository on GitHub`}
                      >
                        <GitHubIcon size={14} />
                        <span>{book.bookMeta?.repoLabel ?? 'GitHub'}</span>
                        <ArrowUpRightIcon size={13} />
                      </a>
                    )}
                  </div>

                  <h3 className="nerdly-featured__title" style={{ marginBottom: '0.35rem' }}>
                    <a
                      href={`/nerdly/${book.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/nerdly/${book.slug}`);
                      }}
                    >
                      {book.title}
                    </a>
                  </h3>

                  {book.bookMeta?.authors && (
                    <p className="nerdly-reading__authors">by {book.bookMeta.authors}</p>
                  )}

                  <p className="nerdly-featured__abstract">{book.abstract}</p>

                  <div className="nerdly-featured__actions">
                    <a
                      href={`/nerdly/${book.slug}`}
                      className="btn-pill-primary"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/nerdly/${book.slug}`);
                      }}
                    >
                      <span>Read study notes</span>
                      <ArrowUpRightIcon size={15} />
                    </a>

                    {book.url && (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-pill-secondary"
                      >
                        <GitHubIcon size={15} />
                        <span>GitHub repo</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    )}
                  </div>
                </div>

                {book.bookMeta && book.bookMeta.chapters.length > 0 && (
                  <Glass
                    variant="regular"
                    className="nerdly-featured__aside"
                    style={{ borderRadius: 18 }}
                  >
                    <p className="nerdly-takeaway__label">
                      Chapter Roadmap ({book.bookMeta.chapters.length})
                    </p>
                    <ul className="nerdly-chapter-list" aria-label="Book chapters in repository">
                      {book.bookMeta.chapters.map((chapter) => (
                        <li key={chapter.folder}>
                          <a
                            href={`${book.url}/tree/main/${chapter.folder}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nerdly-chapter-pill"
                            title={`Ch ${chapter.number}: ${chapter.title} (${chapter.pattern})`}
                          >
                            <span className="nerdly-chapter-pill__num">{chapter.number}</span>
                            <span className="nerdly-chapter-pill__name">{chapter.pattern}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </Glass>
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
            <Button
              size="lg"
              onClick={() => {
                setQuery('');
                setSelectedDomain('All');
              }}
            >
              Reset filters
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
