import { useState } from 'react';
import type { ProfileData } from '../data/profile';
import { ArrowUpRightIcon, ChevronDownIcon } from './Icons';

interface WritingSectionProps {
  writing: ProfileData['writing'];
}

export function WritingSection({ writing }: WritingSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  return (
    <section id="writing" className="chapter" aria-labelledby="writing-heading">
      <div className="container">
        <div className="chapter__grid">
          <div className="chapter__aside">
            <h2 id="writing-heading" className="chapter__title">
              {writing.heading}
            </h2>
            <p className="chapter__meta">
              {writing.items.length} systems breakdowns
            </p>
          </div>

          <div>
            <p className="writing-intro">{writing.intro}</p>

            <ul className="writing-list">
              {writing.items.map((article) => {
                const isExpanded = expandedId === article.id;
                const hasPublishedUrl =
                  article.url.startsWith('http://') ||
                  article.url.startsWith('https://') ||
                  article.url.startsWith('/');

                return (
                  <li key={article.id} className="writing-item">
                    <button
                      type="button"
                      className="writing-item__trigger"
                      aria-expanded={isExpanded}
                      aria-controls={`writing-panel-${article.id}`}
                      onClick={() => toggleItem(article.id)}
                    >
                      <span className="writing-item__domain">{article.domain}</span>
                      <span className="writing-item__title">{article.title}</span>
                      <span className="writing-item__action">
                        <span>{isExpanded ? 'Hide' : 'Note'}</span>
                        <ChevronDownIcon className="writing-item__chevron" />
                      </span>
                    </button>

                    {isExpanded && (
                      <div id={`writing-panel-${article.id}`} className="writing-item__panel">
                        <p className="writing-item__abstract">{article.abstract}</p>

                        <div className="writing-item__footer">
                          <ul
                            className="writing-item__mechanisms"
                            aria-label="Key architectural mechanisms"
                          >
                            {article.keyMechanisms.map((mech) => (
                              <li key={mech} className="tag">
                                {mech}
                              </li>
                            ))}
                          </ul>

                          {hasPublishedUrl && (
                            <a
                              href={article.url}
                              target={article.url.startsWith('http') ? '_blank' : undefined}
                              rel={article.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                              className="writing-item__ext-link"
                            >
                              <span>Read full post</span>
                              <ArrowUpRightIcon size={13} />
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
