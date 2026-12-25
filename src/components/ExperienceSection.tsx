import type { ExperienceItem } from '../data/profile';
import type { NerdlyArticleMeta } from '../data/nerdlyTypes';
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
  const featuredNotes = notes.filter((n) => n.kind !== 'book').slice(0, 5);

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

          <ul className="plain-list">
            {item.highlights.slice(0, 3).map((highlight) => (
              <li key={highlight.metric}>{highlight.detail}</li>
            ))}
          </ul>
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
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/nerdly');
            }}
          >
            <span>All notes &amp; reading log</span>
            <ChevronRightIcon size={14} />
          </a>
        </div>

        <ul className="grouped-list">
          {featuredNotes.map((note) => (
            <li key={note.id} className="grouped-list__item">
              <a
                href={`/nerdly/${note.slug}`}
                className="grouped-list__row"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/nerdly/${note.slug}`);
                }}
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
