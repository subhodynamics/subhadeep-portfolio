import type { UtilityProject } from '../data/profile';

interface UtilitiesSectionProps {
  utilities: UtilityProject[];
}

export function UtilitiesSection({ utilities }: UtilitiesSectionProps) {
  return (
    <section id="utilities" className="chapter" aria-labelledby="utilities-heading">
      <div className="container">
        <div className="chapter__grid">
          <div className="chapter__aside">
            <h2 id="utilities-heading" className="chapter__title">
              Automation &amp; Developer Utilities
            </h2>
            <p className="chapter__meta">
              Lightweight scheduled workflows &amp; personal data tooling
            </p>
          </div>

          <div className="utilities-grid">
            {utilities.map((item) => (
              <article key={item.id} className="utility-card">
                <div>
                  <p className="utility-card__category">{item.category}</p>
                  <h3 className="utility-card__title">{item.name}</h3>
                  <p className="utility-card__summary">{item.summary}</p>
                </div>

                <ul className="utility-card__stack" aria-label={`${item.name} stack`}>
                  {item.stack.map((tech) => (
                    <li key={tech} className="tag">
                      {tech}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
