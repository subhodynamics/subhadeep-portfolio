import type { EducationItem, ProfileData } from '../data/profile';
import { ScrollReveal, SplitHeading, useRevealGrid } from './Kinetic';

interface StackSectionProps {
  stack: ProfileData['stack'];
  education: EducationItem[];
}

export function StackSection({ stack, education }: StackSectionProps) {
  const grid = useRevealGrid<HTMLDivElement>();

  return (
    <section id="stack" className="studio-band" aria-labelledby="stack-heading">
      <div className="shell">
        <div className="studio-band__head">
          <SplitHeading
            id="stack-heading"
            className="section-heading"
            text={stack.heading}
          />
          <ScrollReveal delayMs={90}>
            <p className="studio-band__sub">
              Core systems, storage engines, geospatial web tooling, and delivery infrastructure.
            </p>
          </ScrollReveal>
        </div>

        <div
          ref={grid.ref}
          onPointerMove={grid.onPointerMove}
          className={`stack-grid reveal-grid ${grid.revealed ? 'is-revealed' : ''}`}
        >
          {stack.categories.map((group, index) => (
            <div
              key={group.id}
              className="stack-card spotlight-card reveal-item"
              style={{ transitionDelay: `${index * 65}ms` }}
            >
              <h3 className="stack-card__title">{group.category}</h3>
              <ul className="stack-card__list">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {education.map((item) => (
          <div key={item.institution} className="edu-strip">
            <span className="edu-strip__degree">{item.degree}</span>
            <span className="edu-strip__meta">
              {item.institution} · {item.year} · {item.location}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
