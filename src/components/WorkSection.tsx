import type { FlagshipProject, UtilityProject } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import { play } from '../utils/sound';
import { ArrowUpRightIcon, ChevronRightIcon } from './Icons';
import { SlimyDiagram, WeLinkDiagram } from './RepoDiagrams';

interface WorkSectionProps {
  projects: FlagshipProject[];
  utilities: UtilityProject[];
  onNavigate: (href: string) => void;
}

const PROJECT_TONES = ['tone-mint', 'tone-vermilion'] as const;
const UTILITY_TONES = ['tone-amber', 'tone-mint'] as const;

export function WorkSection({ projects, utilities, onNavigate }: WorkSectionProps) {
  return (
    <section id="work" className="zine-section" aria-labelledby="work-heading">
      <div className="zine-section__head">
        <h2 id="work-heading" className="zine-section__title">
          Selected work
        </h2>
      </div>

      <div className="zine-work-grid">
        {projects.map((project, idx) => (
          <article
            key={project.id}
            className={`zine-project-card ${PROJECT_TONES[idx % PROJECT_TONES.length]}`}
          >
            <div className="zine-project-card__stripe">
              <span className="zine-project-card__coverage">{project.coverage}</span>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="zine-project-card__live"
              >
                <span>{project.domain}</span>
                <ArrowUpRightIcon size={14} />
              </a>
            </div>

            <div className="zine-project-card__body">
              <div className="zine-project-card__head">
                <h3 className="zine-project-card__name">{project.name}</h3>
              </div>

              <p className="zine-project-card__summary">{project.summary}</p>

              <div className="zine-project-card__links">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zine-btn zine-btn--small zine-btn--primary"
                  data-hear="tap"
                  data-hear-emphasis="subtle"
                >
                  <span>Visit site</span>
                  <ArrowUpRightIcon size={14} />
                </a>
                <a
                  href={project.secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zine-btn zine-btn--small zine-btn--secondary"
                  data-hear="tap"
                  data-hear-emphasis="subtle"
                >
                  <span>{project.secondaryLabel}</span>
                  <ArrowUpRightIcon size={14} />
                </a>
                {project.nerdlySlug && (
                  <a
                    href={`/nerdly/${project.nerdlySlug}`}
                    className="zine-btn zine-btn--small zine-btn--ghost"
                    data-hear="navigate"
                    data-hear-emphasis="subtle"
                    onClick={(e) =>
                      handleSpaLinkClick(e, `/nerdly/${project.nerdlySlug}`, onNavigate)
                    }
                  >
                    <span>Architecture note</span>
                    <ChevronRightIcon size={14} />
                  </a>
                )}
              </div>

              <details
                className="zine-disclosure"
                onToggle={(e) =>
                  play(e.currentTarget.open ? 'open' : 'close', {
                    el: e.currentTarget,
                    emphasis: 'subtle',
                  })
                }
              >
                <summary className="zine-disclosure__summary">
                  <ChevronRightIcon size={15} className="zine-disclosure__chevron" />
                  <span>Engineering details</span>
                  <span className="zine-disclosure__hint">
                    {project.stack.slice(0, 3).join(' · ')}
                  </span>
                </summary>

                <div className="zine-disclosure__body">
                  <dl className="zine-spec-notes">
                    {project.highlights.map((highlight) => (
                      <div key={highlight.id} className="zine-spec-notes__row">
                        <dt className="zine-spec-notes__term">
                          <span>{highlight.area}</span>
                          <span className="zine-spec-notes__metric">{highlight.metric}</span>
                        </dt>
                        <dd className="zine-spec-notes__detail">{highlight.detail}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="zine-stack-pills">
                    {project.stack.map((tech) => (
                      <span key={tech} className="zine-mini-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </details>
            </div>
          </article>
        ))}

        {utilities.map((item, idx) => (
          <article
            key={item.id}
            className={`zine-project-card zine-project-card--utility ${UTILITY_TONES[idx % UTILITY_TONES.length]}`}
          >
            <div className="zine-project-card__stripe">
              <span className="zine-project-card__coverage">{item.category}</span>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="zine-project-card__live"
              >
                <span>GitHub</span>
                <ArrowUpRightIcon size={14} />
              </a>
            </div>

            <div className="zine-project-card__body">
              <h3 className="zine-project-card__name zine-project-card__name--sm">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zine-project-card__title-link"
                >
                  <span>{item.name}</span>
                  <ArrowUpRightIcon size={16} />
                </a>
              </h3>

              <p className="zine-project-card__summary">{item.summary}</p>

              <details
                className="zine-disclosure"
                open={item.id === 'slimy'}
                onToggle={(e) =>
                  play(e.currentTarget.open ? 'open' : 'close', {
                    el: e.currentTarget,
                    emphasis: 'subtle',
                  })
                }
              >
                <summary className="zine-disclosure__summary">
                  <ChevronRightIcon size={15} className="zine-disclosure__chevron" />
                  <span>Request flow &amp; notes</span>
                  <span className="zine-disclosure__hint">
                    {item.stack.slice(0, 3).join(' · ')}
                  </span>
                </summary>

                <div className="zine-disclosure__body">
                  {item.id === 'welink' ? <WeLinkDiagram /> : <SlimyDiagram />}

                  <ul className="zine-bullet-list">
                    {item.highlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>

                  <div className="zine-stack-pills">
                    {item.stack.map((tech) => (
                      <span key={tech} className="zine-mini-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
