import type { FlagshipProject, UtilityProject } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import { ArrowUpRightIcon, ChevronRightIcon } from './Icons';
import { SlimyDiagram, WeLinkDiagram } from './RepoDiagrams';

interface WorkSectionProps {
  projects: FlagshipProject[];
  utilities: UtilityProject[];
  onNavigate: (href: string) => void;
}

export function WorkSection({ projects, utilities, onNavigate }: WorkSectionProps) {
  return (
    <section id="work" className="section" aria-labelledby="work-heading">
      <h2 id="work-heading" className="section__title">
        Selected work
      </h2>

      <div className="work-list">
        {projects.map((project) => (
          <article key={project.id} className="work-item">
            <div className="work-item__head">
              <div className="work-item__title-group">
                <h3 className="work-item__name">{project.name}</h3>
                <span className="work-item__meta">{project.coverage}</span>
              </div>

              <div className="work-item__links">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link text-link--quiet"
                >
                  <span>{project.domain}</span>
                  <ArrowUpRightIcon size={13} />
                </a>
                <a
                  href={project.secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link text-link--quiet"
                >
                  <span>{project.secondaryLabel}</span>
                  <ArrowUpRightIcon size={13} />
                </a>
                {project.nerdlySlug && (
                  <a
                    href={`/nerdly/${project.nerdlySlug}`}
                    className="text-link text-link--quiet"
                    onClick={(e) =>
                      handleSpaLinkClick(e, `/nerdly/${project.nerdlySlug}`, onNavigate)
                    }
                  >
                    <span>Architecture note</span>
                    <ChevronRightIcon size={13} />
                  </a>
                )}
              </div>
            </div>

            <p className="work-item__summary">{project.summary}</p>

            <details className="disclosure">
              <summary className="disclosure__summary">
                <ChevronRightIcon size={14} className="disclosure__chevron" />
                <span>Engineering details</span>
                <span className="disclosure__hint">{project.stack.slice(0, 3).join(' · ')}</span>
              </summary>

              <div className="disclosure__body">
                <dl className="spec-notes">
                  {project.highlights.map((highlight) => (
                    <div key={highlight.id} className="spec-notes__row">
                      <dt className="spec-notes__term">
                        <span>{highlight.area}</span>
                        <span className="spec-notes__metric">{highlight.metric}</span>
                      </dt>
                      <dd className="spec-notes__detail">{highlight.detail}</dd>
                    </div>
                  ))}
                </dl>

                <p className="work-item__stack">
                  <span className="work-item__stack-label">Stack:</span>{' '}
                  {project.stack.join(' · ')}
                </p>
              </div>
            </details>
          </article>
        ))}

        {utilities.map((item) => (
          <article key={item.id} className="work-item">
            <div className="work-item__head">
              <div className="work-item__title-group">
                <h3 className="work-item__name">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="work-item__title-link"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                </h3>
                <span className="work-item__meta">{item.category}</span>
              </div>

              <div className="work-item__links">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link text-link--quiet"
                >
                  <span>GitHub</span>
                  <ArrowUpRightIcon size={13} />
                </a>
              </div>
            </div>

            <p className="work-item__summary">{item.summary}</p>

            <details className="disclosure" open={item.id === 'slimy'}>
              <summary className="disclosure__summary">
                <ChevronRightIcon size={14} className="disclosure__chevron" />
                <span>Inspect request flow &amp; notes</span>
                <span className="disclosure__hint">{item.stack.slice(0, 3).join(' · ')}</span>
              </summary>

              <div className="disclosure__body">
                {item.id === 'welink' ? <WeLinkDiagram /> : <SlimyDiagram />}

                <ul className="plain-list">
                  {item.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>

                <p className="work-item__stack">
                  <span className="work-item__stack-label">Stack:</span>{' '}
                  {item.stack.join(' · ')}
                </p>
              </div>
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}
