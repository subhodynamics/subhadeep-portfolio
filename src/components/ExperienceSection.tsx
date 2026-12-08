import type { ExperienceItem } from '../data/profile';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  const lead = experience[0];

  return (
    <section id="experience" className="chapter" aria-labelledby="experience-heading">
      <div className="container">
        <div className="chapter__grid">
          <div className="chapter__aside">
            <h2 id="experience-heading" className="chapter__title">
              Enterprise Engineering
            </h2>
            {lead && (
              <p className="chapter__meta">
                {lead.company}
                <br />
                {lead.period}
              </p>
            )}
          </div>

          <div>
            {experience.map((item) => (
              <article key={item.id}>
                <div className="exp-head">
                  <h3 className="exp-head__role">
                    {item.role}{' '}
                    <span className="exp-head__company">@ {item.company}</span>
                  </h3>
                  <span className="exp-head__period">{item.period}</span>
                </div>

                <div className="exp-subbar">
                  <p className="exp-context">{item.context}</p>
                  {item.recognition && (
                    <span className="award-pill">{item.recognition}</span>
                  )}
                </div>

                <p className="exp-summary">{item.summary}</p>

                <dl className="ledger">
                  {item.highlights.map((highlight) => (
                    <div key={highlight.metric} className="ledger__row">
                      <dt className="ledger__metric">{highlight.metric}</dt>
                      <dd className="ledger__detail">{highlight.detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
