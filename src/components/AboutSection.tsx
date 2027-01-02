import type { EducationItem, ProfileData } from '../data/profile';

interface AboutSectionProps {
  about: ProfileData['about'];
  stack: ProfileData['stack'];
  education: EducationItem[];
}

export function AboutSection({ about, stack, education }: AboutSectionProps) {
  return (
    <section id="about" className="fly-section fly-section--white" aria-labelledby="about-heading">
      <div className="fly-container">
        <header className="fly-section-head">
          <h2 id="about-heading" className="fly-section-head__title">
            {about.heading}
          </h2>
        </header>

        <div className="fly-about-grid">
          <div className="fly-about-copy">
            {about.paragraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? 'fly-about-lead' : 'fly-about-p'}>
                {paragraph}
              </p>
            ))}

            {education.map((edu) => (
              <div key={edu.institution} className="fly-edu-row">
                <span className="fly-edu-row__year">{edu.year}</span>
                <div>
                  <div className="fly-edu-row__degree">{edu.degree}</div>
                  <div className="fly-edu-row__school">{edu.institution}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="fly-rate-sheet" aria-label="Technical stack">
            {stack.categories.map((group) => (
              <div key={group.id} className="fly-rate-sheet__cell">
                <h3 className="fly-rate-sheet__title">{group.category}</h3>
                <ul className="fly-rate-sheet__list">
                  {group.items.map((tech) => (
                    <li key={tech} className="fly-stack-chip">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
