import type { EducationItem, ProfileData } from '../data/profile';

interface AboutSectionProps {
  about: ProfileData['about'];
  stack: ProfileData['stack'];
  education: EducationItem[];
}

const STACK_SWATCHES = ['is-mint', 'is-warm', 'is-amber', 'is-plain'] as const;

export function AboutSection({ about, stack, education }: AboutSectionProps) {
  return (
    <section id="about" className="zine-section" aria-labelledby="about-heading">
      <div className="zine-section__head">
        <h2 id="about-heading" className="zine-section__title">
          {about.heading}
        </h2>
      </div>

      <div className="zine-about-grid">
        <div className="zine-about-copy">
          {about.paragraphs.map((paragraph, index) => (
            <p key={index} className={index === 0 ? 'zine-about-lead' : 'zine-about-p'}>
              {paragraph}
            </p>
          ))}

          {education.map((edu) => (
            <div key={edu.institution} className="zine-edu-badge">
              <span className="zine-edu-badge__year">{edu.year}</span>
              <div>
                <div className="zine-edu-badge__degree">{edu.degree}</div>
                <div className="zine-edu-badge__school">{edu.institution}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="zine-stack-grid" aria-label="Technical stack">
          {stack.categories.map((group, idx) => (
            <div
              key={group.id}
              className={`zine-stack-card ${STACK_SWATCHES[idx % STACK_SWATCHES.length]}`}
            >
              <h3 className="zine-stack-card__title">{group.category}</h3>
              <ul className="zine-stack-card__list">
                {group.items.map((tech) => (
                  <li key={tech} className="zine-stack-chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
