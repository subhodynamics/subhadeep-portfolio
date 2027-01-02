import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { ExperienceHighlight, ExperienceItem } from '../data/profile';
import type { NerdlyArticleMeta } from '../data/nerdlyTypes';
import { handleSpaLinkClick } from '../utils/navigation';
import { play } from '../utils/sound';
import { CheckIcon, ChevronRightIcon } from './Icons';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  notes: NerdlyArticleMeta[];
  onNavigate: (href: string) => void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function useSceneStepper(stepCount: number, activeKey: string, intervalMs = 1550) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(() => (prefersReducedMotion() ? stepCount - 1 : 0));
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    setStep(prefersReducedMotion() ? stepCount - 1 : 0);
  }, [activeKey, stepCount]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || paused || !inView) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setStep((prev) => (prev + 1) % stepCount);
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [stepCount, intervalMs, paused, inView]);

  return {
    containerRef,
    step,
    setStep,
    pauseProps: {
      onPointerEnter: () => setPaused(true),
      onPointerLeave: () => setPaused(false),
      onFocusCapture: () => setPaused(true),
      onBlurCapture: () => setPaused(false),
    },
  };
}

const QUOTA_FRAMES = [
  {
    phase: 'Row Lock',
    pct: 64,
    reqs: '320,000',
    tone: 'mint' as const,
    pill: 'Batch allowed',
    detail: 'PostgreSQL row lock acquired · streaming split active',
    apiStatus: 'Web API: Healthy',
  },
  {
    phase: '80% Alert',
    pct: 82,
    reqs: '410,000',
    tone: 'amber' as const,
    pill: '80% alert sent',
    detail: 'Daily threshold alert fired · batch continues',
    apiStatus: 'Web API: Healthy',
  },
  {
    phase: '95% Warn',
    pct: 96,
    reqs: '480,000',
    tone: 'amber' as const,
    pill: '90% & 95% alerts',
    detail: 'Headroom low · 5 Spring Batch pipelines throttled',
    apiStatus: 'Web API: Healthy',
  },
  {
    phase: 'Fail-Closed',
    pct: 100,
    reqs: '500,000',
    tone: 'vermilion' as const,
    pill: '100% gate tripped',
    detail: 'Batch paused cleanly · zero vendor lockouts',
    apiStatus: 'Web API: Protected',
  },
];

const SCREENING_FRAMES = [
  {
    phase: 'Chunked Ingest',
    pill: '8,000-row chunks',
    activeStep: 0,
    retention: '90d',
    retentionPct: 28,
    runnerState: '4 partitioned pipelines streaming',
  },
  {
    phase: 'JSONB Store',
    pill: 'API + Batch unified',
    activeStep: 1,
    retention: '180d',
    retentionPct: 54,
    runnerState: 'Consolidated into PostgreSQL JSONB',
  },
  {
    phase: '360d History',
    pill: '360-day retention',
    activeStep: 2,
    retention: '360d',
    retentionPct: 100,
    runnerState: '4× compliance history indexed',
  },
  {
    phase: '1-Action Run',
    pill: 'ShedLock + Retry',
    activeStep: 3,
    retention: '360d',
    retentionPct: 100,
    runnerState: 'Single-action run · 0 duplicate jobs',
  },
];

const INGESTION_FRAMES = [
  {
    phase: 'GCS Stream',
    pill: '~10K × 46 cols',
    activeTier: 0,
    footerNote: 'Excel BLOB streamed to staging',
  },
  {
    phase: 'Service APIs',
    pill: '15+ Okta APIs',
    activeTier: 1,
    footerNote: 'Spring Boot orchestration decoupled',
  },
  {
    phase: 'Data APIs',
    pill: 'Postgres + Oracle',
    activeTier: 2,
    footerNote: 'Cloud PostgreSQL & on-prem Oracle synced',
  },
  {
    phase: 'CI & Refactor',
    pill: '500 → 153 LOC',
    activeTier: 3,
    footerNote: '~70% smaller strategy · JUnit 5 + SonarQube pass',
  },
];

function ExperienceScene({ highlight }: { highlight: ExperienceHighlight }) {
  const { containerRef, step, setStep, pauseProps } = useSceneStepper(4, highlight.id, 1650);

  if (highlight.id === 'quota-rate-limiter') {
    const frame = QUOTA_FRAMES[step];
    return (
      <div
        ref={containerRef}
        className="fly-scene fly-scene--mint"
        aria-label="Animated 4-phase daily quota rate limiter flow"
        {...pauseProps}
      >
        <div className="fly-scene__stage">
          <div className="fly-vignette-card">
            <div className="fly-vignette-card__head">
              <span className="fly-vignette-card__title">4-Phase Quota Gate</span>
              <span className={`fly-live-pill is-${frame.tone}`}>
                <span className="fly-live-pill__dot" aria-hidden="true" />
                <span>{frame.pill}</span>
              </span>
            </div>

            <div className="fly-quota-meter">
              <div className="fly-quota-meter__row">
                <span>Daily vendor cap</span>
                <span className="fly-mono-num">{frame.reqs} / 500,000</span>
              </div>
              <div className="fly-quota-meter__track">
                <span
                  className={`fly-quota-meter__fill is-${frame.tone}`}
                  style={{ width: `${frame.pct}%` }}
                />
                <span
                  className={`fly-quota-meter__marker ${frame.pct >= 80 ? 'is-hit' : ''}`}
                  style={{ left: '80%' }}
                />
                <span
                  className={`fly-quota-meter__marker ${frame.pct >= 90 ? 'is-hit' : ''}`}
                  style={{ left: '90%' }}
                />
                <span
                  className={`fly-quota-meter__marker ${frame.pct >= 95 ? 'is-hit' : ''}`}
                  style={{ left: '95%' }}
                />
              </div>
              <div className="fly-quota-meter__thresholds">
                <span className={frame.pct >= 80 ? 'is-reached' : ''}>80%</span>
                <span className={frame.pct >= 90 ? 'is-reached' : ''}>90%</span>
                <span className={frame.pct >= 95 ? 'is-reached' : ''}>95%</span>
                <span className={frame.pct >= 100 ? 'is-reached' : ''}>100% gate</span>
              </div>
            </div>

            <div className="fly-scene-steps" role="group" aria-label="Quota gate phases">
              {QUOTA_FRAMES.map((item, idx) => (
                <button
                  key={item.phase}
                  type="button"
                  className={`fly-scene-step ${step === idx ? 'is-active' : ''}`}
                  onClick={() => setStep(idx)}
                >
                  <span className="fly-scene-step__num">0{idx + 1}</span>
                  <span>{item.phase}</span>
                </button>
              ))}
            </div>

            <div className="fly-scene-status-bar">
              <span className="fly-scene-status-bar__text">{frame.detail}</span>
              <span className="fly-scene-status-bar__ok">
                <CheckIcon size={11} />
                <span>{frame.apiStatus}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (highlight.id === 'unified-screening-history') {
    const frame = SCREENING_FRAMES[step];
    return (
      <div
        ref={containerRef}
        className="fly-scene fly-scene--coral"
        aria-label="Animated unified screening history and runner flow"
        {...pauseProps}
      >
        <div className="fly-scene__stage">
          <div className="fly-vignette-card">
            <div className="fly-vignette-card__head">
              <span className="fly-vignette-card__title">Unified Screening Store</span>
              <span className="fly-live-pill is-mint">
                <span className="fly-live-pill__dot" aria-hidden="true" />
                <span>{frame.pill}</span>
              </span>
            </div>

            <div className="fly-pipeline-rows">
              <div className={`fly-pipeline-row ${frame.activeStep === 0 ? 'is-pulsing' : ''}`}>
                <span className="fly-pipeline-row__label">4 partitioned pipelines</span>
                <span className="fly-pipeline-row__tag">8,000-row chunks</span>
                <span className="fly-row-sweep" aria-hidden="true" />
              </div>

              <div className={`fly-pipeline-row ${frame.activeStep === 1 ? 'is-pulsing' : ''}`}>
                <span className="fly-pipeline-row__label">PostgreSQL JSONB store</span>
                <span className="fly-pipeline-row__tag">API + Batch</span>
                <span className="fly-row-sweep" aria-hidden="true" />
              </div>

              <div className={`fly-pipeline-row ${frame.activeStep === 3 ? 'is-pulsing' : ''}`}>
                <span className="fly-pipeline-row__label">Monthly &amp; ad-hoc runner</span>
                <span className="fly-pipeline-row__tag">ShedLock · Retry</span>
                <span className="fly-row-sweep" aria-hidden="true" />
              </div>
            </div>

            <div className="fly-retention-bar">
              <div className="fly-retention-bar__top">
                <span>Compliance window</span>
                <span className="fly-mono-num">90d → {frame.retention}</span>
              </div>
              <div className="fly-quota-meter__track">
                <span
                  className="fly-quota-meter__fill is-mint"
                  style={{ width: `${frame.retentionPct}%` }}
                />
              </div>
            </div>

            <div className="fly-scene-steps" role="group" aria-label="Screening pipeline stages">
              {SCREENING_FRAMES.map((item, idx) => (
                <button
                  key={item.phase}
                  type="button"
                  className={`fly-scene-step ${step === idx ? 'is-active' : ''}`}
                  onClick={() => setStep(idx)}
                >
                  <span className="fly-scene-step__num">0{idx + 1}</span>
                  <span>{item.phase}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const frame = INGESTION_FRAMES[step];
  return (
    <div
      ref={containerRef}
      className="fly-scene fly-scene--amber"
      aria-label="Animated hybrid Excel ingestion and Spring Boot service flow"
      {...pauseProps}
    >
      <div className="fly-scene__stage">
        <div className="fly-vignette-card">
          <div className="fly-vignette-card__head">
            <span className="fly-vignette-card__title">Hybrid Ingestion Flow</span>
            <span className="fly-live-pill is-mint">
              <span className="fly-live-pill__dot" aria-hidden="true" />
              <span>{frame.pill}</span>
            </span>
          </div>

          <div className="fly-pipeline-rows">
            <div className={`fly-pipeline-row ${frame.activeTier === 0 ? 'is-pulsing' : ''}`}>
              <span className="fly-pipeline-row__label">React UI → GCS BLOB stream</span>
              <span className="fly-pipeline-row__tag">~10K × 46 cols</span>
              <span className="fly-row-sweep" aria-hidden="true" />
            </div>
            <div className={`fly-pipeline-row ${frame.activeTier === 1 ? 'is-pulsing' : ''}`}>
              <span className="fly-pipeline-row__label">Okta Spring Boot Service APIs</span>
              <span className="fly-pipeline-row__tag">15+ REST APIs</span>
              <span className="fly-row-sweep" aria-hidden="true" />
            </div>
            <div className={`fly-pipeline-row ${frame.activeTier === 2 ? 'is-pulsing' : ''}`}>
              <span className="fly-pipeline-row__label">Data APIs (Postgres &amp; Oracle)</span>
              <span className="fly-pipeline-row__tag">Decoupled DB</span>
              <span className="fly-row-sweep" aria-hidden="true" />
            </div>
          </div>

          <div className="fly-scene-steps" role="group" aria-label="Ingestion architecture layers">
            {INGESTION_FRAMES.map((item, idx) => (
              <button
                key={item.phase}
                type="button"
                className={`fly-scene-step ${step === idx ? 'is-active' : ''}`}
                onClick={() => setStep(idx)}
              >
                <span className="fly-scene-step__num">0{idx + 1}</span>
                <span>{item.phase}</span>
              </button>
            ))}
          </div>

          <div className="fly-scene-status-bar">
            <span className="fly-scene-status-bar__text">{frame.footerNote}</span>
            <span className="fly-scene-status-bar__ok">
              <CheckIcon size={11} />
              <span>CI Gates Pass</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExperienceSection({
  experience,
  notes,
  onNavigate,
}: ExperienceSectionProps) {
  const allNotes = notes.filter((n) => n.kind !== 'book');
  const featuredNotes = allNotes.slice(0, 5);
  const primaryExp = experience[0];
  const [activeTabId, setActiveTabId] = useState<string>(
    primaryExp?.highlights[0]?.id ?? 'quota-rate-limiter',
  );

  const handleSelectTab = (id: string, el: HTMLButtonElement) => {
    setActiveTabId(id);
    play('select', { el, emphasis: 'subtle' });
  };

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    highlights: ExperienceHighlight[],
    index: number,
  ) => {
    let nextIndex = -1;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % highlights.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + highlights.length) % highlights.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = highlights.length - 1;
    if (nextIndex === -1) return;

    e.preventDefault();
    const next = highlights[nextIndex];
    setActiveTabId(next.id);
    const btn = document.getElementById(`exp-tab-${next.id}`);
    if (btn instanceof HTMLButtonElement) {
      btn.focus();
      play('select', { el: btn, emphasis: 'subtle' });
    }
  };

  return (
    <section id="experience" className="fly-section fly-section--white" aria-labelledby="experience-heading">
      <div className="fly-container">
        <header className="fly-section-head">
          <h2 id="experience-heading" className="fly-section-head__title">
            Experience
          </h2>
          {primaryExp && (
            <div className="fly-section-head__subrow">
              <p className="fly-section-head__sub">
                {primaryExp.role} at {primaryExp.company} · {primaryExp.period} · {primaryExp.location} ·{' '}
                {primaryExp.context}
              </p>
              {primaryExp.recognition && (
                <span className="fly-award-pill">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z" />
                  </svg>
                  <span>{primaryExp.recognition}</span>
                </span>
              )}
            </div>
          )}
        </header>

        {experience.map((item) => {
          const activeHighlight =
            item.highlights.find((h) => h.id === activeTabId) ?? item.highlights[0];

          return (
            <div key={item.id} className="fly-feature-stage">
              <div
                className="fly-tabs"
                role="tablist"
                aria-label="Engineering highlights at TCS"
              >
                {item.highlights.map((highlight, idx) => {
                  const selected = highlight.id === activeHighlight.id;
                  return (
                    <button
                      key={highlight.id}
                      id={`exp-tab-${highlight.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`exp-panel-${highlight.id}`}
                      tabIndex={selected ? 0 : -1}
                      className={`fly-tab ${selected ? 'is-active' : ''}`}
                      onClick={(e) => handleSelectTab(highlight.id, e.currentTarget)}
                      onKeyDown={(e) => handleTabKeyDown(e, item.highlights, idx)}
                    >
                      <span className="fly-tab__title">{highlight.area}</span>
                      <span className="fly-tab__metric">{highlight.metric}</span>
                    </button>
                  );
                })}
              </div>

              <div
                key={activeHighlight.id}
                id={`exp-panel-${activeHighlight.id}`}
                role="tabpanel"
                aria-labelledby={`exp-tab-${activeHighlight.id}`}
                className="fly-feature-panel"
              >
                <ExperienceScene highlight={activeHighlight} />

                <div className="fly-feature-copy">
                  <span className="fly-metric-pill">{activeHighlight.metric}</span>
                  <h3 className="fly-feature-copy__title">{activeHighlight.area}</h3>
                  <p className="fly-feature-copy__lead">{activeHighlight.improved}</p>

                  <div className="fly-hairline-list">
                    <details
                      className="fly-disclosure"
                      open
                      onToggle={(e) =>
                        play(e.currentTarget.open ? 'open' : 'close', {
                          el: e.currentTarget,
                          emphasis: 'subtle',
                        })
                      }
                    >
                      <summary className="fly-disclosure__summary">
                        <ChevronRightIcon size={15} className="fly-disclosure__chevron" />
                        <span>What we built</span>
                      </summary>
                      <p className="fly-disclosure__text">{activeHighlight.built}</p>
                    </details>

                    {activeHighlight.before && (
                      <details
                        className="fly-disclosure"
                        onToggle={(e) =>
                          play(e.currentTarget.open ? 'open' : 'close', {
                            el: e.currentTarget,
                            emphasis: 'subtle',
                          })
                        }
                      >
                        <summary className="fly-disclosure__summary">
                          <ChevronRightIcon size={15} className="fly-disclosure__chevron" />
                          <span>Before &amp; constraint</span>
                        </summary>
                        <p className="fly-disclosure__text">{activeHighlight.before}</p>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="fly-notes-split" aria-labelledby="notes-preview-heading">
          <div className="fly-notes-split__aside">
            <h3 id="notes-preview-heading" className="fly-notes-split__title">
              Engineering notes
            </h3>
            <p className="fly-notes-split__desc">
              Deep dives into database internals, distributed systems, and runtime behavior.
            </p>
            <a
              href="/nerdly"
              className="fly-btn fly-btn--secondary fly-btn--small"
              data-hear="navigate"
              data-hear-emphasis="subtle"
              onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
            >
              <span>All {allNotes.length} notes &amp; reading log</span>
              <ChevronRightIcon size={14} />
            </a>
          </div>

          <ul className="fly-notes-list">
            {featuredNotes.map((note) => (
              <li key={note.id} className="fly-notes-list__item">
                <a
                  href={`/nerdly/${note.slug}`}
                  className="fly-note-row"
                  data-hear="navigate"
                  data-hear-emphasis="subtle"
                  onClick={(e) => handleSpaLinkClick(e, `/nerdly/${note.slug}`, onNavigate)}
                >
                  <span className="fly-note-row__title">{note.title}</span>
                  <span className="fly-note-row__meta">
                    <span className="fly-note-row__domain">{note.domain}</span>
                    <ChevronRightIcon size={16} className="fly-note-row__arrow" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
