import { useState } from 'react';
import type { ArticleSimulation } from '../data/nerdlyTypes';
import { SegmentedControl } from './SegmentedControl';

export function NerdlySimulator({ simulation }: { simulation: ArticleSimulation }) {
  const [modeIndex, setModeIndex] = useState(0);
  const mode = simulation.modes[modeIndex] ?? simulation.modes[0];

  return (
    <section className="sim-box" aria-label={simulation.title}>
      <div className="sim-box__head">
        <h2 className="sim-box__title">{simulation.title}</h2>

        <SegmentedControl
          ariaLabel="Select pipeline mode"
          options={simulation.modes.map((m, idx) => ({
            value: String(idx),
            label: m.label,
          }))}
          value={String(modeIndex)}
          onChange={(val) => setModeIndex(Number(val))}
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
