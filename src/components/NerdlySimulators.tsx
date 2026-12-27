import { useEffect, useState } from 'react';
import type {
  ArticleSimulation,
  PipelineSimulation,
  SectionVisualKind,
} from '../data/nerdlyTypes';
import { SegmentedControl } from './SegmentedControl';

type EdgeMode = 'active' | 'hibernating' | 'legacy';
type RoomPreset = '50' | '100' | '250';

const FORWARD_ACTIVE_PATH = 'M 122 80 L 166 80 L 274 80 L 318 80 L 434 80 L 478 80';
const BROADCAST_RETURN_PATH = 'M 376 112 C 376 154, 140 154, 68 112';
const HIBERNATE_EDGE_PATH = 'M 122 80 L 166 80';
const LEGACY_PATH = 'M 122 80 L 166 80 L 274 80 L 318 80 L 434 80 L 478 80';

function FourfoldEdgeDiagram({ title }: { title: string }) {
  const [mode, setMode] = useState<EdgeMode>('active');

  const caption =
    mode === 'active'
      ? 'Player message wakes the room in tens of ms, writes once to SQLite, and broadcasts free.'
      : mode === 'hibernating'
        ? 'After ~10s idle, Cloudflare evicts room RAM (0 GB-s) while keeping 4 WebSockets open.'
        : 'Socket.IO relies on Engine.IO heartbeats, sticky Node processes, and Redis to scale.';

  const metrics =
    mode === 'active'
      ? [
          { label: 'Incoming billing', value: '20 msgs = 1 req' },
          { label: 'Outgoing broadcast', value: 'Free (0 reqs)' },
          { label: 'SQLite persistence', value: '1 write / turn' },
        ]
      : mode === 'hibernating'
        ? [
            { label: 'Idle compute', value: '0 GB-s' },
            { label: 'WebSocket state', value: 'Open at edge' },
            { label: 'Active timers', value: 'None (deadline ts)' },
          ]
        : [
            { label: 'Cold start (sleep)', value: '30-60s' },
            { label: 'Workers runtime', value: 'Incompatible' },
            { label: 'Free-tier risk', value: 'Auto-bill / cap' },
          ];

  return (
    <section className="sim-box" aria-label={title}>
      <div className="sim-box__head">
        <h2 className="sim-box__title">{title}</h2>

        <SegmentedControl<EdgeMode>
          ariaLabel="Select server architecture mode"
          options={[
            { value: 'active', label: 'Active turn' },
            { value: 'hibernating', label: 'Hibernating' },
            { value: 'legacy', label: 'Node + Socket.IO' },
          ]}
          value={mode}
          onChange={setMode}
        />
      </div>

      <p className="sim-box__caption">{caption}</p>

      <div className="arch-diagram">
        <div className="arch-svg-scroll">
          {mode === 'legacy' ? (
            <svg
              viewBox="0 0 600 184"
              className="arch-svg"
              role="img"
              aria-label="Legacy Node.js and Socket.IO stack: Client -> Engine.IO -> Node.js Process -> Redis Pub/Sub"
            >
              <line
                x1="122"
                y1="80"
                x2="478"
                y2="80"
                stroke="var(--signal-blue)"
                strokeWidth="2"
                strokeOpacity="0.7"
                strokeDasharray="4 4"
              />

              <circle r="4" fill="var(--signal-blue)" className="arch-pulse">
                <animateMotion dur="2.8s" repeatCount="indefinite" path={LEGACY_PATH} />
              </circle>

              <g transform="translate(14, 48)">
                <rect width="108" height="64" rx="10" className="arch-node arch-node--blue" />
                <text x="54" y="27" textAnchor="middle" className="arch-node__title">
                  Client UI
                </text>
                <text x="54" y="45" textAnchor="middle" className="arch-node__sub">
                  socket.io-client
                </text>
              </g>

              <g transform="translate(166, 48)">
                <rect width="108" height="64" rx="10" className="arch-node arch-node--blue" />
                <text x="54" y="27" textAnchor="middle" className="arch-node__title">
                  Engine.IO
                </text>
                <text x="54" y="45" textAnchor="middle" className="arch-node__sub">
                  Polling + ping
                </text>
              </g>

              <g transform="translate(318, 48)">
                <rect width="116" height="64" rx="10" className="arch-node arch-node--blue" />
                <text x="58" y="27" textAnchor="middle" className="arch-node__title">
                  Node.js Server
                </text>
                <text x="58" y="45" textAnchor="middle" className="arch-node__sub">
                  Sticky sessions
                </text>
              </g>

              <g transform="translate(478, 48)">
                <rect width="108" height="64" rx="10" className="arch-node" />
                <text x="54" y="27" textAnchor="middle" className="arch-node__title">
                  Redis Pub/Sub
                </text>
                <text x="54" y="45" textAnchor="middle" className="arch-node__sub">
                  Multi-node sync
                </text>
              </g>

              <text x="300" y="152" textAnchor="middle" className="arch-node__sub">
                Always-on RAM or 30-60s container wake; crosses $5/mo Fly.io cap on spikes
              </text>
            </svg>
          ) : (
            <svg
              viewBox="0 0 600 184"
              className="arch-svg"
              role="img"
              aria-label="Cloudflare architecture: Vercel Client -> Edge Worker -> Room Durable Object -> SQLite Storage"
            >
              <line
                x1="122"
                y1="80"
                x2="274"
                y2="80"
                stroke="var(--signal-green)"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
              <line
                x1="274"
                y1="80"
                x2="478"
                y2="80"
                stroke={mode === 'active' ? 'var(--signal-green)' : 'var(--rule-strong)'}
                strokeWidth={mode === 'active' ? '2' : '1.25'}
                strokeDasharray={mode === 'hibernating' ? '4 4' : undefined}
              />

              {mode === 'active' && (
                <>
                  <path
                    d={BROADCAST_RETURN_PATH}
                    fill="none"
                    stroke="var(--signal-green)"
                    strokeWidth="1.5"
                    strokeOpacity="0.65"
                    strokeDasharray="4 3"
                  />
                  <circle r="4" fill="var(--signal-green)" className="arch-pulse">
                    <animateMotion
                      dur="2.4s"
                      repeatCount="indefinite"
                      path={FORWARD_ACTIVE_PATH}
                    />
                  </circle>
                  <circle r="3.5" fill="var(--signal-green)" className="arch-pulse">
                    <animateMotion
                      dur="2.4s"
                      begin="1.2s"
                      repeatCount="indefinite"
                      path={BROADCAST_RETURN_PATH}
                    />
                  </circle>
                </>
              )}

              {mode === 'hibernating' && (
                <circle r="3.5" fill="var(--signal-green)" className="arch-pulse">
                  <animateMotion dur="2s" repeatCount="indefinite" path={HIBERNATE_EDGE_PATH} />
                </circle>
              )}

              <g transform="translate(14, 48)">
                <rect width="108" height="64" rx="10" className="arch-node arch-node--live" />
                <text x="54" y="27" textAnchor="middle" className="arch-node__title">
                  Vercel SPA
                </text>
                <text x="54" y="45" textAnchor="middle" className="arch-node__sub">
                  wss:// native WS
                </text>
              </g>

              <g transform="translate(166, 48)">
                <rect width="108" height="64" rx="10" className="arch-node arch-node--live" />
                <text x="54" y="27" textAnchor="middle" className="arch-node__title">
                  Edge Worker
                </text>
                <text x="54" y="45" textAnchor="middle" className="arch-node__sub">
                  {mode === 'hibernating' ? 'Holds 4 sockets' : 'Route by room'}
                </text>
              </g>

              <g transform="translate(318, 48)">
                <rect
                  width="116"
                  height="64"
                  rx="10"
                  className={`arch-node ${
                    mode === 'active' ? 'arch-node--live' : 'arch-node--dim'
                  }`}
                />
                <text x="58" y="27" textAnchor="middle" className="arch-node__title">
                  Room DO
                </text>
                <text x="58" y="45" textAnchor="middle" className="arch-node__sub">
                  {mode === 'hibernating' ? 'RAM evicted' : '1 thread / room'}
                </text>
              </g>

              <g transform="translate(478, 48)">
                <rect width="108" height="64" rx="10" className="arch-node arch-node--live" />
                <text x="54" y="27" textAnchor="middle" className="arch-node__title">
                  SQLite Storage
                </text>
                <text x="54" y="45" textAnchor="middle" className="arch-node__sub">
                  {mode === 'hibernating' ? 'Deadline saved' : '1 write / turn'}
                </text>
              </g>

              <text x="225" y="160" textAnchor="middle" className="arch-node__sub">
                {mode === 'active'
                  ? 'Outbound broadcasts to 4 players = 0 billed requests'
                  : 'Sockets stay open at edge with 0 GB-s compute until next move'}
              </text>
            </svg>
          )}
        </div>
      </div>

      <dl className="sim-metrics">
        {metrics.map((metric) => (
          <div key={metric.label} className="sim-metric">
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const HIBERNATION_STEPS = [
  {
    step: '01',
    title: 'Move arrives',
    detail:
      'A player sends a JSON move frame over wss://. Edge routing wakes the room object and restores which seat sent the message.',
    ramPercent: 85,
    ramLabel: 'Active in RAM',
    socketLabel: '4 open sockets',
    timerLabel: 'Clock checked',
    hibernating: false,
  },
  {
    step: '02',
    title: 'Deadline & SQLite write',
    detail:
      'Instead of holding a background timer, the room checks the deadline timestamp, writes one row to SQLite, and broadcasts free.',
    ramPercent: 95,
    ramLabel: '1 SQLite write',
    socketLabel: '4 broadcasts (0 reqs)',
    timerLabel: 'Deadline saved',
    hibernating: false,
  },
  {
    step: '03',
    title: '~10s idle: hibernate',
    detail:
      'With no incoming frames for ~10 seconds, Cloudflare evicts the room from RAM while holding all 4 WebSockets open at the edge.',
    ramPercent: 0,
    ramLabel: '0 GB-s (evicted)',
    socketLabel: '4 open at edge',
    timerLabel: 'No timers running',
    hibernating: true,
  },
  {
    step: '04',
    title: 'Next turn wakes room',
    detail:
      'The next WebSocket message wakes the room in tens of milliseconds, reloads the saved state from SQLite, and resumes play.',
    ramPercent: 80,
    ramLabel: 'Warm in tens of ms',
    socketLabel: '4 open sockets',
    timerLabel: 'State restored',
    hibernating: false,
  },
];

function HibernationCycleVisual() {
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % HIBERNATION_STEPS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [playing]);

  const current = HIBERNATION_STEPS[activeStep];

  return (
    <div className="sim-box" aria-label="WebSocket hibernation and deadline lifecycle">
      <div className="sim-box__head">
        <h3 className="sim-box__title">Interactive lifecycle: Turn, hibernation, and wake-up</h3>
        <button
          type="button"
          className="btn-tinted btn-sm"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
        >
          {playing ? 'Pause cycle' : 'Play cycle'}
        </button>
      </div>

      <div className="hib-steps" role="tablist" aria-label="Hibernation lifecycle steps">
        {HIBERNATION_STEPS.map((item, idx) => {
          const isCurrent = idx === activeStep;
          return (
            <button
              key={item.step}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`hib-step ${isCurrent ? 'is-current' : ''} ${
                item.hibernating && isCurrent ? 'is-sleeping' : ''
              }`}
              onClick={() => {
                setPlaying(false);
                setActiveStep(idx);
              }}
            >
              <span className="hib-step__num">{item.step}</span>
              <span className="hib-step__title">{item.title}</span>
            </button>
          );
        })}
      </div>

      <p className="sim-box__caption">{current.detail}</p>

      <div className="hib-telemetry">
        <div className="hib-meter">
          <div className="hib-meter__top">
            <span>Durable Object RAM</span>
            <span className="hib-meter__val">{current.ramLabel}</span>
          </div>
          <div className="hib-meter__track" aria-hidden="true">
            <div
              className={`hib-meter__fill ${current.hibernating ? 'is-idle' : ''}`}
              style={{ width: `${current.ramPercent}%` }}
            />
          </div>
        </div>

        <dl className="sim-metrics">
          <div className="sim-metric">
            <dt>WebSocket links</dt>
            <dd>{current.socketLabel}</dd>
          </div>
          <div className="sim-metric">
            <dt>5s UNO deadline</dt>
            <dd>{current.timerLabel}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

const ROOM_PRESETS: Record<
  RoomPreset,
  { rooms: number; players: number; billedReqs: number; sqliteWrites: number }
> = {
  '50': { rooms: 50, players: 200, billedReqs: 1500, sqliteWrites: 15000 },
  '100': { rooms: 100, players: 400, billedReqs: 3000, sqliteWrites: 30000 },
  '250': { rooms: 250, players: 1000, billedReqs: 7500, sqliteWrites: 75000 },
};

function QuotaCalculatorVisual() {
  const [preset, setPreset] = useState<RoomPreset>('100');
  const data = ROOM_PRESETS[preset];

  const reqPct = (data.billedReqs / 100000) * 100;
  const writePct = (data.sqliteWrites / 100000) * 100;

  return (
    <div className="sim-box" aria-label="Interactive Cloudflare free-tier quota estimator">
      <div className="sim-box__head">
        <h3 className="sim-box__title">Quota headroom by concurrent rooms</h3>

        <SegmentedControl<RoomPreset>
          ariaLabel="Select concurrent room count"
          options={[
            { value: '50', label: '50 rooms' },
            { value: '100', label: '100 rooms' },
            { value: '250', label: '250 rooms' },
          ]}
          value={preset}
          onChange={setPreset}
        />
      </div>

      <p className="sim-box__caption">
        Illustrative daily usage for {data.rooms} rooms (~{data.players} players), assuming 300
        turns/room/day and 2 incoming messages/turn. Outbound broadcasts are free.
      </p>

      <div className="quota-bars">
        <div className="quota-bar">
          <div className="quota-bar__head">
            <span>Billed requests (20:1 WebSocket discount)</span>
            <span className="quota-bar__nums">
              {data.billedReqs.toLocaleString()} / 100,000 ({reqPct.toFixed(1)}%)
            </span>
          </div>
          <div className="hib-meter__track" aria-hidden="true">
            <div className="hib-meter__fill" style={{ width: `${reqPct}%` }} />
          </div>
        </div>

        <div className="quota-bar">
          <div className="quota-bar__head">
            <span>SQLite row writes (1 write per turn)</span>
            <span className="quota-bar__nums">
              {data.sqliteWrites.toLocaleString()} / 100,000 ({writePct.toFixed(1)}%)
            </span>
          </div>
          <div className="hib-meter__track" aria-hidden="true">
            <div
              className={`hib-meter__fill ${writePct >= 70 ? 'is-warn' : ''}`}
              style={{ width: `${writePct}%` }}
            />
          </div>
        </div>
      </div>

      <dl className="sim-metrics">
        <div className="sim-metric">
          <dt>Daily compute quota</dt>
          <dd>13,000 GB-s/day</dd>
        </div>
        <div className="sim-metric">
          <dt>SQLite read / disk cap</dt>
          <dd>5M reads · 5 GB</dd>
        </div>
        <div className="sim-metric">
          <dt>Monthly bill ceiling</dt>
          <dd>$0 hard cutoff</dd>
        </div>
      </dl>
    </div>
  );
}

export function NerdlySectionVisual({ kind }: { kind: SectionVisualKind }) {
  if (kind === 'hibernation-cycle') {
    return <HibernationCycleVisual />;
  }
  return <QuotaCalculatorVisual />;
}

function PipelineSimulator({ simulation }: { simulation: PipelineSimulation }) {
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

export function NerdlySimulator({ simulation }: { simulation: ArticleSimulation }) {
  if (simulation.kind === 'fourfold-edge') {
    return <FourfoldEdgeDiagram title={simulation.title} />;
  }

  return <PipelineSimulator simulation={simulation} />;
}
