import type { FlagshipProject, ProjectHighlight } from '../data/profile';
import { ArrowUpRightIcon } from './Icons';

interface FlagshipProjectSectionProps {
  project: FlagshipProject;
}

function renderSchematic(id: ProjectHighlight['id']) {
  if (id === 'bundle') {
    return (
      <div className="schematic bundle-compare" aria-hidden="true">
        <div className="bundle-compare__row">
          <span className="bundle-compare__label">SDK + Eager</span>
          <div className="bundle-compare__track">
            <div className="bundle-compare__fill bundle-compare__fill--before" />
          </div>
          <span className="bundle-compare__size">411 kB</span>
        </div>
        <div className="bundle-compare__row">
          <span className="bundle-compare__label">PostgREST + Lazy</span>
          <div className="bundle-compare__track">
            <div className="bundle-compare__fill bundle-compare__fill--after" />
          </div>
          <span className="bundle-compare__size">197 kB</span>
        </div>
      </div>
    );
  }

  if (id === 'latency') {
    return (
      <div className="schematic flow-nodes" aria-hidden="true">
        <span className="flow-node">Coarse Geo</span>
        <span className="flow-arrow">→</span>
        <span className="flow-node flow-node--accent">2-Stage Cache</span>
        <span className="flow-arrow">→</span>
        <span className="flow-node">350ms INP Guard</span>
      </div>
    );
  }

  if (id === 'rls') {
    return (
      <div className="schematic flow-nodes" aria-hidden="true">
        <span className="flow-node">Zero-Auth POST</span>
        <span className="flow-arrow">→</span>
        <span className="flow-node flow-node--accent">RLS pending</span>
        <span className="flow-arrow">→</span>
        <span className="flow-node">Bounds + Dedup Index</span>
      </div>
    );
  }

  return (
    <div className="schematic flow-nodes" aria-hidden="true">
      <span className="flow-node">/&lt;city&gt;/&lt;spot&gt;</span>
      <span className="flow-arrow">→</span>
      <span className="flow-node flow-node--accent">api/render.js</span>
      <span className="flow-arrow">→</span>
      <span className="flow-node">OG + /sitemap.xml</span>
    </div>
  );
}

export function FlagshipProjectSection({ project }: FlagshipProjectSectionProps) {
  return (
    <section id="onspot" className="chapter" aria-labelledby="onspot-heading">
      <div className="container">
        <div className="onspot-header">
          <div>
            <div className="onspot-title-row">
              <h2 id="onspot-heading" className="onspot-title">
                {project.name}
              </h2>
              <span className="onspot-badge">
                <span className="live-dot" aria-hidden="true" />
                <span>{project.coverage}</span>
              </span>
            </div>

            <p className="onspot-tagline">&ldquo;{project.tagline}&rdquo;</p>
            <p className="onspot-summary">{project.summary}</p>
          </div>

          <div className="onspot-side">
            <div className="onspot-actions">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>Live App ({project.domain})</span>
                <ArrowUpRightIcon />
              </a>
              <a
                href={project.architectureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <span>Architecture (/nerdly)</span>
                <ArrowUpRightIcon />
              </a>
            </div>

            <ul className="onspot-stack" aria-label="OnSpot technology stack">
              {project.stack.map((tech) => (
                <li key={tech} className="tag">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bento">
          {project.highlights.map((highlight) => (
            <article key={highlight.id} className="bento__cell">
              <div className="bento__head">
                <h3 className="bento__area">{highlight.area}</h3>
                <span className="bento__metric">{highlight.metric}</span>
              </div>
              {renderSchematic(highlight.id)}
              <p className="bento__detail">{highlight.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
