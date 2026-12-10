import type { HeroProofPoint, ProfileData } from '../data/profile';
import {
  AnimatedMetric,
  ScrollReveal,
  ScrollScrubStatement,
  SplitHeading,
  useRevealGrid,
} from './Kinetic';

interface AboutSectionProps {
  about: ProfileData['about'];
  proofPoints: HeroProofPoint[];
}

export function AboutSection({ about, proofPoints }: AboutSectionProps) {
  const [leadParagraph, ...restParagraphs] = about.paragraphs;
  const grid = useRevealGrid<HTMLDivElement>();

  return (
    <section id="about" className="metrics-band" aria-labelledby="about-heading">
      <div className="shell">
        <div className="statement-split">
          <SplitHeading
            id="about-heading"
            className="section-heading"
            text={about.heading}
          />

          <div className="statement-prose">
            {leadParagraph && <ScrollScrubStatement text={leadParagraph} />}
            {restParagraphs.map((paragraph, index) => (
              <ScrollReveal key={index} delayMs={index * 90}>
                <p>{paragraph}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>

        <div
          ref={grid.ref}
          onPointerMove={grid.onPointerMove}
          className={`stat-cards reveal-grid ${grid.revealed ? 'is-revealed' : ''}`}
          aria-label="Selected engineering highlights"
        >
          {proofPoints.map((point, index) => (
            <article
              key={point.label}
              className="stat-card spotlight-card reveal-item"
              style={{ transitionDelay: `${index * 75}ms` }}
            >
              <AnimatedMetric value={point.value} className="stat-card__num" />
              <div>
                <h3 className="stat-card__label">{point.label}</h3>
                <p className="stat-card__ctx">{point.context}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
