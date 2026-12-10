import type { UtilityProject } from '../data/profile';
import { ArrowUpRightIcon, GitHubIcon } from './Icons';
import { ScrollReveal, SplitHeading, useRevealGrid } from './Kinetic';
import { SlimyDiagram, WeLinkDiagram } from './RepoDiagrams';

interface UtilitiesSectionProps {
  utilities: UtilityProject[];
}

export function UtilitiesSection({ utilities }: UtilitiesSectionProps) {
  const grid = useRevealGrid<HTMLDivElement>();

  return (
    <section id="utilities" className="studio-band" aria-labelledby="utilities-heading">
      <div className="shell">
        <div className="studio-band__head">
          <SplitHeading
            id="utilities-heading"
            className="section-heading"
            text="Open Source"
          />
          <ScrollReveal delayMs={90}>
            <p className="studio-band__sub">
              Backend APIs and distributed caching systems—interactive request flows below.
            </p>
          </ScrollReveal>
        </div>

        <div
          ref={grid.ref}
          onPointerMove={grid.onPointerMove}
          className={`utilities-row reveal-grid ${grid.revealed ? 'is-revealed' : ''}`}
        >
          {utilities.map((item, index) => (
            <article
              key={item.id}
              className="utility-card spotlight-card reveal-item"
              style={{ transitionDelay: `${index * 90}ms` }}
            >
              <div className="utility-card__body">
                <div className="utility-card__top">
                  <p className="utility-card__cat">{item.category}</p>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="utility-card__repo"
                    aria-label={`View ${item.name} on GitHub`}
                  >
                    <GitHubIcon size={14} />
                    <span>GitHub</span>
                    <ArrowUpRightIcon size={13} />
                  </a>
                </div>

                <h3 className="utility-card__title">{item.name}</h3>
                <p className="utility-card__summary">{item.summary}</p>

                {item.id === 'welink' ? <WeLinkDiagram /> : <SlimyDiagram />}

                <ul className="repo-highlights">
                  {item.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <ul className="utility-card__chips" aria-label={`${item.name} stack`}>
                {item.stack.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
