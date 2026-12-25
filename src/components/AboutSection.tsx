import type { EducationItem, ProfileData } from '../data/profile';

interface AboutSectionProps {
  about: ProfileData['about'];
  stack: ProfileData['stack'];
  education: EducationItem[];
}

export function AboutSection({ about, stack, education }: AboutSectionProps) {
  return (
    <section id="about" className="section" aria-labelledby="about-heading">
      <h2 id="about-heading" className="section__title">
        {about.heading}
      </h2>

      <div className="prose">
        {about.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <dl className="grouped-list grouped-list--specs" aria-label="Technical stack and education">
        {stack.categories.map((group) => (
          <div key={group.id} className="spec-row">
            <dt className="spec-row__key">{group.category}</dt>
            <dd className="spec-row__val">{group.items.join(' · ')}</dd>
          </div>
        ))}
        {education.map((edu) => (
          <div key={edu.institution} className="spec-row">
            <dt className="spec-row__key">Education</dt>
            <dd className="spec-row__val">
              {edu.degree}, {edu.institution} ({edu.year})
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
