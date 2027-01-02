import { useEffect, useRef, useState } from 'react';
import type { FlagshipProject, UtilityProject } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import { play } from '../utils/sound';
import { ArrowUpRightIcon, CheckIcon, ChevronRightIcon } from './Icons';
import { SlimyDiagram, WeLinkDiagram } from './RepoDiagrams';

interface WorkSectionProps {
  projects: FlagshipProject[];
  utilities: UtilityProject[];
  onNavigate: (href: string) => void;
}

const ONSPOT_PINS = [
  { city: 'Bengaluru', left: '42%', top: '62%', count: '24 spots' },
  { city: 'Mumbai', left: '22%', top: '34%', count: '16 spots' },
  { city: 'Hyderabad', left: '54%', top: '46%', count: '13 spots' },
  { city: 'Kolkata', left: '72%', top: '28%', count: '12 spots' },
] as const;

const FOURFOLD_TURNS = [
  { seat: 'Seat 1 · You', move: '3-Color Combo deployed', timerPct: 82 },
  { seat: 'Seat 2 · Bot AI', move: '280ms capture check', timerPct: 36 },
  { seat: 'Seat 3 · Guest', move: '3-Shield defense active', timerPct: 64 },
  { seat: 'Seat 4 · Bot AI', move: 'UNO! 5s window open', timerPct: 24 },
] as const;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function useCycleIndex(length: number, intervalMs: number) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [idx, setIdx] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !inView) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setIdx((prev) => (prev + 1) % length);
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [length, intervalMs, inView]);

  return { ref, idx };
}

function ProjectVignette({ project }: { project: FlagshipProject }) {
  const { ref, idx } = useCycleIndex(4, 1800);

  if (project.id === 'onspot') {
    const activePin = ONSPOT_PINS[idx];
    return (
      <div ref={ref} className="fly-scene fly-scene--mint fly-scene--card" aria-hidden="true">
        <div className="fly-scene__stage">
          <div className="fly-mini-browser">
            <div className="fly-mini-browser__bar">
              <span className="fly-mini-browser__dots" />
              <span className="fly-mini-browser__url">{project.domain}</span>
              <span className="fly-live-pill is-mint">
                <CheckIcon size={11} />
                <span>197 kB JS</span>
              </span>
            </div>
            <div className="fly-mini-map">
              {ONSPOT_PINS.map((pin, pinIdx) => (
                <span
                  key={pin.city}
                  className={`fly-map-pin ${idx === pinIdx ? 'is-active' : ''}`}
                  style={{ left: pin.left, top: pin.top }}
                >
                  {idx === pinIdx && <span className="fly-map-pin__ping" />}
                  <span>{pin.city}</span>
                </span>
              ))}
              <span className="fly-mini-map__readout">
                {activePin.city} · {activePin.count}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeTurn = FOURFOLD_TURNS[idx];
  return (
    <div ref={ref} className="fly-scene fly-scene--coral fly-scene--card" aria-hidden="true">
      <div className="fly-scene__stage">
        <div className="fly-mini-browser">
          <div className="fly-mini-browser__bar">
            <span className="fly-mini-browser__dots" />
            <span className="fly-mini-browser__url">{project.domain}</span>
            <span className="fly-live-pill is-mint">
              <span className="fly-live-pill__dot" />
              <span>{activeTurn.seat}</span>
            </span>
          </div>
          <div className="fly-mini-board-wrap">
            <div className="fly-mini-board">
              <div className={`fly-board-stat ${idx === 0 ? 'is-lit' : ''}`}>
                <span>Deck</span>
                <strong>108 cards</strong>
              </div>
              <div className={`fly-board-stat ${idx === 2 ? 'is-lit' : ''}`}>
                <span>Track</span>
                <strong>15×15 grid</strong>
              </div>
              <div className={`fly-board-stat ${idx === 1 || idx === 3 ? 'is-lit' : ''}`}>
                <span>Turn loop</span>
                <strong>30s · 280ms AI</strong>
              </div>
            </div>
            <div className="fly-mini-board__tick">
              <span>{activeTurn.move}</span>
              <span className="fly-mini-board__bar">
                <span style={{ width: `${activeTurn.timerPct}%` }} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkSection({ projects, utilities, onNavigate }: WorkSectionProps) {
  return (
    <section id="work" className="fly-section fly-section--tint" aria-labelledby="work-heading">
      <div className="fly-container">
        <header className="fly-section-head">
          <h2 id="work-heading" className="fly-section-head__title">
            Selected work
          </h2>
          <p className="fly-section-head__sub">
            Production web apps, real-time multiplayer engines, and focused backend utilities.
          </p>
        </header>

        <div className="fly-work-grid">
          {projects.map((project) => (
            <article key={project.id} className="fly-work-card">
              <ProjectVignette project={project} />

              <div className="fly-work-card__body">
                <div className="fly-work-card__meta">
                  <span className="fly-metric-pill">{project.coverage}</span>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fly-inline-link"
                  >
                    <span>{project.domain}</span>
                    <ArrowUpRightIcon size={13} />
                  </a>
                </div>

                <h3 className="fly-work-card__name">{project.name}</h3>
                <p className="fly-work-card__summary">{project.summary}</p>

                <div className="fly-work-card__links">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fly-btn fly-btn--small fly-btn--primary"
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
                    className="fly-btn fly-btn--small fly-btn--secondary"
                    data-hear="tap"
                    data-hear-emphasis="subtle"
                  >
                    <span>{project.secondaryLabel}</span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                  {project.nerdlySlug && (
                    <a
                      href={`/nerdly/${project.nerdlySlug}`}
                      className="fly-btn fly-btn--small fly-btn--ghost"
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
                  className="fly-disclosure fly-disclosure--top-rule"
                  onToggle={(e) =>
                    play(e.currentTarget.open ? 'open' : 'close', {
                      el: e.currentTarget,
                      emphasis: 'subtle',
                    })
                  }
                >
                  <summary className="fly-disclosure__summary">
                    <ChevronRightIcon size={15} className="fly-disclosure__chevron" />
                    <span>Engineering details</span>
                    <span className="fly-disclosure__hint">
                      {project.stack.slice(0, 3).join(' · ')}
                    </span>
                  </summary>

                  <div className="fly-disclosure__body">
                    <dl className="fly-spec-notes">
                      {project.highlights.map((highlight) => (
                        <div key={highlight.id} className="fly-spec-notes__row">
                          <dt className="fly-spec-notes__term">
                            <span>{highlight.area}</span>
                            <span className="fly-spec-notes__metric">{highlight.metric}</span>
                          </dt>
                          <dd className="fly-spec-notes__detail">{highlight.detail}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="fly-stack-pills">
                      {project.stack.map((tech) => (
                        <span key={tech} className="fly-mini-pill">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </details>
              </div>
            </article>
          ))}

          {utilities.map((item) => (
            <article key={item.id} className="fly-work-card fly-work-card--utility">
              <div className="fly-utility-stage">
                {item.id === 'welink' ? <WeLinkDiagram /> : <SlimyDiagram />}
              </div>

              <div className="fly-work-card__body">
                <div className="fly-work-card__meta">
                  <span className="fly-metric-pill">{item.category}</span>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fly-inline-link"
                  >
                    <span>GitHub</span>
                    <ArrowUpRightIcon size={13} />
                  </a>
                </div>

                <h3 className="fly-work-card__name fly-work-card__name--sm">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fly-work-card__title-link"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRightIcon size={16} />
                  </a>
                </h3>

                <p className="fly-work-card__summary">{item.summary}</p>

                <details
                  className="fly-disclosure fly-disclosure--top-rule"
                  onToggle={(e) =>
                    play(e.currentTarget.open ? 'open' : 'close', {
                      el: e.currentTarget,
                      emphasis: 'subtle',
                    })
                  }
                >
                  <summary className="fly-disclosure__summary">
                    <ChevronRightIcon size={15} className="fly-disclosure__chevron" />
                    <span>Implementation notes</span>
                    <span className="fly-disclosure__hint">
                      {item.stack.slice(0, 3).join(' · ')}
                    </span>
                  </summary>

                  <div className="fly-disclosure__body">
                    <ul className="fly-bullet-list">
                      {item.highlights.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>

                    <div className="fly-stack-pills">
                      {item.stack.map((tech) => (
                        <span key={tech} className="fly-mini-pill">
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
      </div>
    </section>
  );
}
