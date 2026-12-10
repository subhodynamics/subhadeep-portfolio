import type { FlagshipProject } from '../data/profile';
import { ArrowUpRightIcon } from './Icons';
import {
  ScrollReveal,
  ScrollScrubStatement,
  SplitHeading,
  useMagneticButton,
  useRevealGrid,
} from './Kinetic';

interface FlagshipProjectSectionProps {
  project: FlagshipProject;
}

export function FlagshipProjectSection({ project }: FlagshipProjectSectionProps) {
  const grid = useRevealGrid<HTMLDivElement>();
  const liveMag = useMagneticButton<HTMLAnchorElement>();

  return (
    <section id="onspot" className="case-band" aria-labelledby="onspot-heading">
      <div className="shell">
        <div className="case-header">
          <div>
            <div className="case-title-row">
              <SplitHeading
                id="onspot-heading"
                className="section-heading"
                text={project.name}
              />
              <span className="case-pill">
                <span className="live-dot" aria-hidden="true" />
                <span>{project.coverage}</span>
              </span>
            </div>

            <ScrollScrubStatement
              text={`“${project.tagline}”`}
              className="case-tagline"
            />
            <ScrollReveal delayMs={80}>
              <p className="case-summary">{project.summary}</p>
            </ScrollReveal>
          </div>

          <ScrollReveal className="case-side" delayMs={120}>
            <div className="case-actions">
              <a
                ref={liveMag.ref}
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-primary btn-magnetic"
                onPointerMove={liveMag.onPointerMove}
                onPointerLeave={liveMag.onPointerLeave}
              >
                <span>Live App ({project.domain})</span>
                <ArrowUpRightIcon />
              </a>
              <a
                href={project.architectureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-secondary"
              >
                <span>Architecture (/nerdly)</span>
                <ArrowUpRightIcon />
              </a>
            </div>

            <ul className="case-stack" aria-label="OnSpot technology stack">
              {project.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>

        <div
          ref={grid.ref}
          onPointerMove={grid.onPointerMove}
          className={`case-grid reveal-grid ${grid.revealed ? 'is-revealed' : ''}`}
        >
          {project.highlights.map((highlight, index) => (
            <article
              key={highlight.id}
              className="case-card spotlight-card reveal-item"
              style={{ transitionDelay: `${index * 75}ms` }}
            >
              <div className="case-card__top">
                <h3 className="case-card__area">{highlight.area}</h3>
                <span className="case-card__metric">{highlight.metric}</span>
              </div>
              <p className="case-card__detail">{highlight.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
