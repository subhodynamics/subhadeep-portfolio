import type { ExperienceItem } from '../data/profile';
import {
  ScrollReveal,
  SplitHeading,
  useContrastBandExpand,
  useRevealGrid,
} from './Kinetic';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  const { ref, style } = useContrastBandExpand();
  const grid = useRevealGrid<HTMLDivElement>();

  return (
    <section
      ref={ref}
      id="experience"
      className="contrast-band"
      style={style}
      aria-labelledby="experience-heading"
    >
      <div className="shell">
        {experience.map((item) => (
          <div key={item.id}>
            <div className="exp-top">
              <div>
                <SplitHeading
                  id="experience-heading"
                  className="section-heading"
                  text="Enterprise Engineering"
                />
              </div>

              <ScrollReveal className="exp-role-meta" delayMs={80}>
                <p className="exp-company-line">
                  {item.role} @ {item.company}
                </p>
                <p className="exp-subline">
                  {item.period} · {item.location} · {item.context}
                </p>
                <p className="exp-subline">{item.summary}</p>
                {item.recognition && (
                  <span className="exp-award-chip">{item.recognition}</span>
                )}
              </ScrollReveal>
            </div>

            <div
              ref={grid.ref}
              className={`exp-cards reveal-grid ${grid.revealed ? 'is-revealed' : ''}`}
            >
              {item.highlights.map((highlight, index) => (
                <article
                  key={highlight.metric}
                  className="exp-card reveal-item"
                  style={{ transitionDelay: `${index * 75}ms` }}
                >
                  <h3 className="exp-card__metric">{highlight.metric}</h3>
                  <p className="exp-card__detail">{highlight.detail}</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
