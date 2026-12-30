import type { ExperienceItem } from '../data/profile';
import type { NerdlyArticleMeta } from '../data/nerdlyTypes';
import { handleSpaLinkClick } from '../utils/navigation';
import { ChevronRightIcon } from './Icons';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  notes: NerdlyArticleMeta[];
  onNavigate: (href: string) => void;
}

const CARD_TONES = ['tone-mint', 'tone-warm', 'tone-amber'] as const;

export function ExperienceSection({
  experience,
  notes,
  onNavigate,
}: ExperienceSectionProps) {
  const allNotes = notes.filter((n) => n.kind !== 'book');
  const featuredNotes = allNotes.slice(0, 5);

  return (
    <section id="experience" className="zine-section" aria-labelledby="experience-heading">
      <div className="zine-section__head">
        <h2 id="experience-heading" className="zine-section__title">
          Experience
        </h2>
      </div>

      {experience.map((item) => (
        <div key={item.id} className="zine-exp-block">
          <div className="zine-exp-banner">
            <div>
              <h3 className="zine-exp-banner__role">
                {item.role} · {item.company}
              </h3>
              <p className="zine-exp-banner__meta">
                {item.period} · {item.location} · {item.context}
              </p>
            </div>
            {item.recognition && (
              <span className="zine-award-sticker">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
                <span>{item.recognition}</span>
              </span>
            )}
          </div>

          <div className="zine-exp-grid">
            {item.highlights.map((highlight, idx) => (
              <article
                key={highlight.id}
                className={`zine-exp-card ${CARD_TONES[idx % CARD_TONES.length]}`}
              >
                <div className="zine-exp-card__head">
                  <h4 className="zine-exp-card__title">{highlight.area}</h4>
                  <span className="zine-exp-card__metric">{highlight.metric}</span>
                </div>

                <dl className="zine-exp-card__body">
                  {highlight.before && (
                    <div className="zine-exp-card__row">
                      <dt className="zine-exp-card__label">Before</dt>
                      <dd className="zine-exp-card__text">{highlight.before}</dd>
                    </div>
                  )}
                  <div className="zine-exp-card__row">
                    <dt className="zine-exp-card__label">What we built</dt>
                    <dd className="zine-exp-card__text">{highlight.built}</dd>
                  </div>
                  <div className="zine-exp-card__row zine-exp-card__row--impact">
                    <dt className="zine-exp-card__label">Result</dt>
                    <dd className="zine-exp-card__text zine-exp-card__text--impact">
                      {highlight.improved}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      ))}

      <div className="zine-notes-box" aria-labelledby="notes-preview-heading">
        <div className="zine-notes-box__head">
          <h3 id="notes-preview-heading" className="zine-notes-box__title">
            Engineering notes
          </h3>
          <a
            href="/nerdly"
            className="zine-btn zine-btn--small zine-btn--mint"
            data-hear="navigate"
            data-hear-emphasis="subtle"
            onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
          >
            <span>All {allNotes.length} notes &amp; reading log</span>
            <ChevronRightIcon size={14} />
          </a>
        </div>

        <ul className="zine-ticket-list">
          {featuredNotes.map((note) => (
            <li key={note.id} className="zine-ticket-list__item">
              <a
                href={`/nerdly/${note.slug}`}
                className="zine-ticket"
                data-hear="navigate"
                data-hear-emphasis="subtle"
                onClick={(e) => handleSpaLinkClick(e, `/nerdly/${note.slug}`, onNavigate)}
              >
                <span className="zine-ticket__title">{note.title}</span>
                <span className="zine-ticket__meta">
                  <span className="zine-ticket__domain">{note.domain}</span>
                  <ChevronRightIcon size={16} className="zine-ticket__arrow" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
