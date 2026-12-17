import { useState } from 'react';
import { Toolbar } from 'glisse';
import type { ArticleSimulation } from '../data/nerdlyTypes';

export function NerdlySimulator({ simulation }: { simulation: ArticleSimulation }) {
  const [modeIndex, setModeIndex] = useState(0);
  const mode = simulation.modes[modeIndex] ?? simulation.modes[0];

  return (
    <section className="sim-box" aria-label={simulation.title}>
      <div className="sim-box__head">
        <div>
          <p className="sim-box__eyebrow">Interactive Pipeline</p>
          <h3 className="sim-box__title">{simulation.title}</h3>
        </div>

        <Toolbar
          aria-label="Select pipeline mode"
          className="sim-toolbar"
          items={[
            simulation.modes.map((m, idx) => ({
              label: m.label,
              pressed: idx === modeIndex,
              onSelect: () => setModeIndex(idx),
            })),
          ]}
        />
      </div>

      <p className="sim-box__caption">{mode.caption}</p>

      <div className="sim-pipeline" data-accent={mode.accent}>
        {mode.nodes.map((node, idx) => (
          <div key={`${mode.id}-${node.label}`} className="sim-pipeline__item">
            <div
              className={`sim-node ${
                node.active === false
                  ? 'sim-node--bypass'
                  : mode.accent === 'live'
                    ? 'sim-node--live'
                    : 'sim-node--blue'
              }`}
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              <span className="sim-node__title">{node.label}</span>
              <span className="sim-node__sub">{node.sub}</span>
            </div>
            {idx < mode.nodes.length - 1 && (
              <span className="sim-arrow" aria-hidden="true">
                →
              </span>
            )}
          </div>
        ))}
      </div>

      <dl className="sim-metrics">
        {mode.metrics.map((metric) => (
          <div key={metric.label} className="sim-metric">
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
