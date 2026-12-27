import type { ExperienceItem } from '../data/profile';
import type { NerdlyArticleMeta } from '../data/nerdlyTypes';
import { handleSpaLinkClick } from '../utils/navigation';
import { ChevronRightIcon } from './Icons';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  notes: NerdlyArticleMeta[];
  onNavigate: (href: string) => void;
}

export function ExperienceSection({
  experience,
  notes,
  onNavigate,
}: ExperienceSectionProps) {
  const allNotes = notes.filter((n) => n.kind !== 'book');
  const featuredNotes = allNotes.slice(0, 5);

  return (
    <section id="experience" className="section" aria-labelledby="experience-heading">
      <h2 id="experience-heading" className="section__title">
        Experience
      </h2>

      {experience.map((item) => (
        <div key={item.id} className="exp-block">
          <div className="exp-block__head">
            <div>
              <h3 className="exp-block__role">
                {item.role} · {item.company}
              </h3>
              <p className="exp-block__meta">
                {item.period} · {item.location} · {item.context}
              </p>
            </div>
            {item.recognition && (
              <span className="exp-block__award">{item.recognition}</span>
            )}
          </div>

          <div className="exp-cards">
            {item.highlights.map((highlight) => (
              <article key={highlight.id} className="exp-card">
                <div className="exp-card__head">
                  <h4 className="exp-card__title">{highlight.area}</h4>
                  <span className="exp-card__metric">{highlight.metric}</span>
                </div>

                <dl className="exp-card__grid">
                  {highlight.before && (
                    <div className="exp-card__row">
                      <dt className="exp-card__label">Before</dt>
                      <dd className="exp-card__text">{highlight.before}</dd>
                    </div>
                  )}
                  <div className="exp-card__row">
                    <dt className="exp-card__label">What we built</dt>
                    <dd className="exp-card__text">{highlight.built}</dd>
                  </div>
                  <div className="exp-card__row exp-card__row--impact">
                    <dt className="exp-card__label exp-card__label--impact">What improved</dt>
                    <dd className="exp-card__text exp-card__text--impact">
                      {highlight.improved}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      ))}

      <div className="notes-index" aria-labelledby="notes-preview-heading">
        <div className="notes-index__head">
          <h3 id="notes-preview-heading" className="notes-index__title">
            Engineering notes
          </h3>
          <a
            href="/nerdly"
            className="text-link"
            onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
          >
            <span>All {allNotes.length} notes &amp; reading log</span>
            <ChevronRightIcon size={14} />
          </a>
        </div>

        <ul className="grouped-list">
          {featuredNotes.map((note) => (
            <li key={note.id} className="grouped-list__item">
              <a
                href={`/nerdly/${note.slug}`}
                className="grouped-list__row"
                onClick={(e) => handleSpaLinkClick(e, `/nerdly/${note.slug}`, onNavigate)}
              >
                <span className="grouped-list__primary">{note.title}</span>
                <span className="grouped-list__trailing">
                  <span>{note.domain}</span>
                  <ChevronRightIcon size={14} className="grouped-list__chevron" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
