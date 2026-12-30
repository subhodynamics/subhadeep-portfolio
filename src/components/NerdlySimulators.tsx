import { useEffect, useId, useMemo, useRef, useState } from 'react';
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
          data-hear="tap"
          data-hear-emphasis="subtle"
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
              data-hear="select"
              data-hear-emphasis="subtle"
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
  if (kind === 'jasper-concurrency') {
    return <JasperConcurrencyVisual />;
  }
  return <QuotaCalculatorVisual />;
}

type JasperMode = 'unpaged' | 'batched' | 'paged';
type JasperScale = '766k' | '1.04m';
type SemaphorePlacement = 'inside' | 'outside';
type ConcurrencyLevel = '1' | '2' | '4';

const POD_LIMIT_MB = 4096;
const CHART_MAX_MB = 6800;
const CHART_LEFT = 56;
const CHART_RIGHT = 620;
const CHART_TOP = 20;
const CHART_BOTTOM = 184;
const CHART_W = CHART_RIGHT - CHART_LEFT;
const CHART_H = CHART_BOTTOM - CHART_TOP;
const SAMPLE_STEPS = 72;

interface JasperProfile {
  peakMb: number;
  peakLabel: string;
  steadyMb: string;
  runtimeLabel: string;
  cellsLabel: string;
  diskPeakMb: number;
  diskLabel: string;
  statusLabel: string;
  statusTone: 'mint' | 'amber' | 'vermilion';
  totalPages: number;
  totalRows: number;
  outputLabel: string;
  caption: string;
}

const JASPER_PROFILES: Record<JasperScale, Record<JasperMode, JasperProfile>> = {
  '766k': {
    unpaged: {
      peakMb: 4856,
      peakLabel: '4,856 MB',
      steadyMb: '0 to 4.86 GB',
      runtimeLabel: '180 s',
      cellsLabel: '13.8M cells in RAM',
      diskPeakMb: 0,
      diskLabel: '0 MB',
      statusLabel: 'Exceeds 4 GiB pod limit',
      statusTone: 'vermilion',
      totalPages: 1,
      totalRows: 766174,
      outputLabel: '44.8 MB XLSX',
      caption:
        'JPA StoredProcedureQuery triggers PostgreSQL FETCH ALL upfront (~0.8 GB), then ignorePagination holds all 13.8M cells on one giant JRPrintPage.',
    },
    batched: {
      peakMb: 4047,
      peakLabel: '4,047 MB',
      steadyMb: '0 to 4.05 GB',
      runtimeLabel: '255 s',
      cellsLabel: '13.8M cells in RAM',
      diskPeakMb: 0,
      diskLabel: '0 MB',
      statusLabel: '99% of 4 GiB ceiling',
      statusTone: 'amber',
      totalPages: 1,
      totalRows: 766174,
      outputLabel: '44,833,853 B (identical)',
      caption:
        'FETCH FORWARD 5000 removes the upfront JDBC buffer (-17% heap), yet JasperReports still builds one unpaged 13.8M-cell grid in memory.',
    },
    paged: {
      peakMb: 201,
      peakLabel: '201 MB',
      steadyMb: '60-200 MB flat',
      runtimeLabel: '300 s (+67%)',
      cellsLabel: '2 pages in RAM',
      diskPeakMb: 456,
      diskLabel: '456 MB (deleted)',
      statusLabel: 'Bounded (96% lower)',
      statusTone: 'mint',
      totalPages: 154,
      totalRows: 766174,
      outputLabel: '44,833,853 B (identical)',
      caption:
        'Runtime pagination (5,000 rows/page) + JRSwapFileVirtualizer keeps only 2 active pages in RAM and flushes completed pages to temporary swap disk.',
    },
  },
  '1.04m': {
    unpaged: {
      peakMb: 6590,
      peakLabel: '6+ GB (est.)',
      steadyMb: 'Climbs past 4 GiB',
      runtimeLabel: 'OOMKilled',
      cellsLabel: '18.7M cells (est.)',
      diskPeakMb: 0,
      diskLabel: '0 MB',
      statusLabel: 'OOMKilled at ~62%',
      statusTone: 'vermilion',
      totalPages: 1,
      totalRows: 1040000,
      outputLabel: 'Aborted',
      caption:
        'At 1.04M rows, unpaged cell retention plus FETCH ALL climbs past the 4,096 MiB Kubernetes container limit before export completes.',
    },
    batched: {
      peakMb: 5520,
      peakLabel: '5.5 GB (est.)',
      steadyMb: 'Climbs past 4 GiB',
      runtimeLabel: 'OOMKilled',
      cellsLabel: '18.7M cells (est.)',
      diskPeakMb: 0,
      diskLabel: '0 MB',
      statusLabel: 'OOMKilled at ~74%',
      statusTone: 'vermilion',
      totalPages: 1,
      totalRows: 1040000,
      outputLabel: 'Aborted',
      caption:
        'Even without FETCH ALL, 1.04M rows on a single unpaged JRPrintPage still cross the 4 GiB pod boundary.',
    },
    paged: {
      peakMb: 302,
      peakLabel: '302 MB',
      steadyMb: '80-175 MB flat',
      runtimeLabel: '488 s',
      cellsLabel: '2 pages in RAM',
      diskPeakMb: 620,
      diskLabel: '620 MB (deleted)',
      statusLabel: 'Bounded (1.04M succeeds)',
      statusTone: 'mint',
      totalPages: 208,
      totalRows: 1040000,
      outputLabel: '59 MB XLSX (valid)',
      caption:
        '36% more rows still hold a flat 80-175 MB working set (302 MB peak). Completed pages stream onto 620 MB of temp disk and clean up in finally.',
    },
  },
};

function sampleHeapMb(mode: JasperMode, scale: JasperScale, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const profile = JASPER_PROFILES[scale][mode];
  const baseJvm = 57;

  if (mode === 'unpaged') {
    const jdbcJump = scale === '766k' ? 810 : 1090;
    const rampEnd = profile.peakMb - baseJvm - jdbcJump;
    const fetchCurve = clamped < 0.14 ? (clamped / 0.14) * jdbcJump : jdbcJump;
    const cellProgress = clamped < 0.14 ? 0 : (clamped - 0.14) / 0.86;
    return baseJvm + fetchCurve + Math.pow(cellProgress, 0.96) * rampEnd;
  }

  if (mode === 'batched') {
    const rampEnd = profile.peakMb - baseJvm;
    const batchRipple = Math.sin(clamped * Math.PI * 18) * 35;
    return Math.max(baseJvm, baseJvm + clamped * rampEnd + (clamped > 0.04 ? batchRipple : 0));
  }

  // Paged + JRSwapFileVirtualizer: fast rise to 2-page window, then flat sawtooth
  const steadyFloor = scale === '766k' ? 95 : 115;
  const steadyCeil = scale === '766k' ? 196 : 230;
  const warmUp = Math.min(1, clamped / 0.08);
  const sawPeriod = scale === '766k' ? 14 : 18;
  const saw = ((clamped * sawPeriod) % 1);
  const spikePeak = clamped > 0.9 ? ((clamped - 0.9) / 0.1) * (profile.peakMb - steadyCeil) : 0;
  const activeMb = steadyFloor + saw * (steadyCeil - steadyFloor) + spikePeak;
  return baseJvm + warmUp * (activeMb - baseJvm);
}

function toChartX(t: number): number {
  return CHART_LEFT + t * CHART_W;
}

function toChartY(mb: number): number {
  return CHART_BOTTOM - (Math.min(mb, CHART_MAX_MB) / CHART_MAX_MB) * CHART_H;
}

function buildCurveGeometry(mode: JasperMode, scale: JasperScale, progress: number) {
  const clamped = Math.max(0.001, Math.min(1, progress));
  const points: { x: number; y: number; mb: number; t: number }[] = [];

  for (let i = 0; i <= SAMPLE_STEPS; i++) {
    const t = (i / SAMPLE_STEPS) * clamped;
    const mb = sampleHeapMb(mode, scale, t);
    points.push({ x: toChartX(t), y: toChartY(mb), mb, t });
  }

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${CHART_BOTTOM} L ${CHART_LEFT} ${CHART_BOTTOM} Z`;

  return { linePath, areaPath, last };
}

function buildFullGhostPath(mode: JasperMode, scale: JasperScale): string {
  const pts: string[] = [];
  for (let i = 0; i <= SAMPLE_STEPS; i++) {
    const t = i / SAMPLE_STEPS;
    const mb = sampleHeapMb(mode, scale, t);
    pts.push(`${i === 0 ? 'M' : 'L'} ${toChartX(t).toFixed(1)} ${toChartY(mb).toFixed(1)}`);
  }
  return pts.join(' ');
}

function JasperHeapSimulator({ title }: { title: string }) {
  const [mode, setMode] = useState<JasperMode>('paged');
  const [scale, setScale] = useState<JasperScale>('766k');
  const [progress, setProgress] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.02;
  });
  const [playing, setPlaying] = useState<boolean>(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const hasAutoPlayedRef = useRef(false);
  const containerRef = useRef<HTMLElement | null>(null);
  const scrubberId = useId();
  const clipId = useId();

  const profile = JASPER_PROFILES[scale][mode];

  // Auto-play once on first scroll into view unless prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasAutoPlayedRef.current = true;
      setProgress(1);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setPlaying(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          if (!hasAutoPlayedRef.current) {
            hasAutoPlayedRef.current = true;
            setProgress(0.02);
            setPlaying(true);
          }
        } else {
          setPlaying(false);
        }
      },
      { threshold: 0.28 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause animation when browser tab is backgrounded
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Smooth rAF timeline driver
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTime = performance.now();
    const durationMs = 4200;

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      const next = Math.min(1, progressRef.current + dt / durationMs);
      progressRef.current = next;
      setProgress(next);

      if (next >= 1) {
        setPlaying(false);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing]);

  const activeGeom = useMemo(
    () => buildCurveGeometry(mode, scale, progress),
    [mode, scale, progress],
  );
  const ghostBaselinePath = useMemo(() => buildFullGhostPath('unpaged', scale), [scale]);

  const podLimitY = toChartY(POD_LIMIT_MB);
  const currentMb = Math.round(activeGeom.last.mb);
  const isOomBreached = currentMb > POD_LIMIT_MB;
  const rowsProcessed = Math.round(progress * profile.totalRows);
  const currentPage =
    mode === 'paged' ? Math.max(1, Math.min(profile.totalPages, Math.ceil(progress * profile.totalPages))) : 1;
  const swappedPages = mode === 'paged' ? Math.max(0, currentPage - 2) : 0;
  const currentDiskMb =
    mode === 'paged'
      ? progress >= 0.995
        ? profile.diskPeakMb
        : Math.round(progress * profile.diskPeakMb)
      : 0;
  const diskCleaned = mode === 'paged' && progress >= 0.995;

  const swapSamplePages = useMemo(() => {
    if (mode !== 'paged' || swappedPages <= 0) return [];
    const maxTiles = 6;
    const start = Math.max(1, swappedPages - maxTiles + 1);
    const items: number[] = [];
    for (let p = start; p <= swappedPages; p++) {
      items.push(p);
    }
    return items;
  }, [mode, swappedPages]);

  const handleModeChange = (nextMode: JasperMode) => {
    setMode(nextMode);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(0.02);
      setPlaying(true);
    } else {
      setProgress(1);
      setPlaying(false);
    }
  };

  const handleScaleChange = (nextScale: JasperScale) => {
    setScale(nextScale);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(0.02);
      setPlaying(true);
    } else {
      setProgress(1);
      setPlaying(false);
    }
  };

  const handlePlayToggle = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (progress >= 0.995) {
      setProgress(0.02);
    }
    setPlaying(true);
  };

  const strokeColor =
    mode === 'paged'
      ? 'var(--signal-green)'
      : mode === 'batched'
        ? 'var(--pop-amber)'
        : 'var(--signal-blue)';

  const fillTint =
    mode === 'paged'
      ? 'var(--accent-tint)'
      : mode === 'batched'
        ? 'var(--pop-amber-soft)'
        : 'var(--pop-vermilion-soft)';

  return (
    <section ref={containerRef} className="sim-box sim-box--jasper" aria-label={title}>
      <div className="sim-box__head">
        <h2 className="sim-box__title">{title}</h2>

        <div className="jasper-controls">
          <SegmentedControl<JasperScale>
            ariaLabel="Select dataset row count"
            options={[
              { value: '766k', label: '766k rows' },
              { value: '1.04m', label: '1.04M rows' },
            ]}
            value={scale}
            onChange={handleScaleChange}
          />
        </div>
      </div>

      <div className="jasper-mode-row">
        <SegmentedControl<JasperMode>
          ariaLabel="Select export memory architecture"
          options={[
            { value: 'unpaged', label: 'Unpaged (FETCH ALL)' },
            { value: 'batched', label: 'Batched Cursor' },
            { value: 'paged', label: 'Paged + Swap' },
          ]}
          value={mode}
          onChange={handleModeChange}
        />

        <span className={`jasper-status-badge is-${profile.statusTone}`}>
          {isOomBreached ? 'POD > 4 GiB (OOM)' : profile.statusLabel}
        </span>
      </div>

      <p className="sim-box__caption">{profile.caption}</p>

      <div className="jasper-scrubber">
        <button
          type="button"
          className="btn-tinted btn-sm jasper-play-btn"
          data-hear="tap"
          data-hear-emphasis="subtle"
          onClick={handlePlayToggle}
        >
          {playing ? 'Pause' : progress >= 0.995 ? 'Replay' : 'Play export'}
        </button>

        <div className="jasper-slider-wrap">
          <label htmlFor={scrubberId} className="sr-only">
            Scrub export progress
          </label>
          <input
            id={scrubberId}
            type="range"
            min={2}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              setPlaying(false);
              setProgress(Number(e.target.value) / 100);
            }}
            className="jasper-range"
          />
        </div>

        <span className="jasper-scrub-readout">
          {rowsProcessed.toLocaleString()} rows ({Math.round(progress * 100)}%)
        </span>
      </div>

      <div className="arch-diagram jasper-chart-card">
        <div className="arch-svg-scroll">
          <svg
            viewBox="0 0 640 218"
            className="arch-svg jasper-svg"
            role="img"
            aria-label={`JVM heap chart showing ${profile.peakLabel} peak heap for ${scale} rows`}
          >
            <defs>
              <clipPath id={clipId}>
                <rect
                  x={CHART_LEFT}
                  y={CHART_TOP}
                  width={CHART_W}
                  height={podLimitY - CHART_TOP}
                />
              </clipPath>
            </defs>

            {/* OOM Danger zone above 4,096 MiB */}
            <rect
              x={CHART_LEFT}
              y={CHART_TOP}
              width={CHART_W}
              height={podLimitY - CHART_TOP}
              className="jasper-oom-zone"
            />

            {/* Grid lines */}
            {[0, 2000, 4096, 6000].map((mb) => {
              const y = toChartY(mb);
              const isLimit = mb === 4096;
              return (
                <g key={mb}>
                  <line
                    x1={CHART_LEFT}
                    y1={y}
                    x2={CHART_RIGHT}
                    y2={y}
                    className={isLimit ? 'jasper-limit-line' : 'jasper-grid-line'}
                  />
                  <text
                    x={CHART_LEFT - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className={isLimit ? 'jasper-axis-label is-limit' : 'jasper-axis-label'}
                  >
                    {isLimit ? '4 GiB' : `${mb / 1000} GB`}
                  </text>
                </g>
              );
            })}

            <text
              x={CHART_LEFT + 8}
              y={podLimitY - 6}
              textAnchor="start"
              className="jasper-limit-tag"
            >
              Pod limit: 4,096 MiB (OOMKilled above)
            </text>

            {/* Ghosted baseline ramp for visual comparison */}
            {mode !== 'unpaged' && (
              <path
                d={ghostBaselinePath}
                fill="none"
                className="jasper-ghost-line"
              />
            )}

            {/* Active heap area & curve */}
            <path d={activeGeom.areaPath} fill={fillTint} fillOpacity="0.55" />
            <path
              d={activeGeom.linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* OOM breach highlight inside danger zone */}
            {isOomBreached && (
              <path
                d={activeGeom.areaPath}
                clipPath={`url(#${clipId})`}
                fill="var(--pop-vermilion)"
                fillOpacity="0.28"
              />
            )}

            {/* Vertical scrub cursor & live point */}
            <line
              x1={activeGeom.last.x}
              y1={CHART_TOP}
              x2={activeGeom.last.x}
              y2={CHART_BOTTOM}
              className="jasper-cursor-line"
            />
            <circle
              cx={activeGeom.last.x}
              cy={activeGeom.last.y}
              r="5.5"
              fill={isOomBreached ? 'var(--pop-vermilion)' : strokeColor}
              stroke="var(--ink)"
              strokeWidth="2"
            />

            {/* Floating heap pill */}
            <g
              transform={`translate(${Math.min(CHART_RIGHT - 122, Math.max(CHART_LEFT + 6, activeGeom.last.x - 56))}, ${Math.max(CHART_TOP + 6, activeGeom.last.y - 32)})`}
            >
              <rect width="114" height="24" rx="12" className="jasper-readout-pill" />
              <text x="57" y="15.5" textAnchor="middle" className="jasper-readout-text">
                {currentMb >= 1024
                  ? `${(currentMb / 1024).toFixed(2)} GB heap`
                  : `${currentMb} MB heap`}
              </text>
            </g>

            {/* X-axis labels */}
            <text x={CHART_LEFT} y={204} textAnchor="start" className="jasper-axis-label">
              0%
            </text>
            <text x={CHART_LEFT + CHART_W / 2} y={204} textAnchor="middle" className="jasper-axis-label">
              50% ({Math.round(profile.totalRows / 2000)}k rows)
            </text>
            <text x={CHART_RIGHT} y={204} textAnchor="end" className="jasper-axis-label">
              100% ({scale})
            </text>
          </svg>
        </div>

        {/* 3-stage pipeline mechanism trace */}
        <div className="jasper-pipeline-stage" aria-label="Memory and disk page window trace">
          <div className="jasper-stage-card">
            <span className="jasper-stage-card__k">1. PostgreSQL Cursor</span>
            <strong className="jasper-stage-card__v">
              {mode === 'unpaged' ? 'FETCH ALL' : 'FETCH FORWARD 5000'}
            </strong>
            <span className="jasper-stage-card__sub">
              {mode === 'unpaged'
                ? 'All rows buffered in JDBC before Jasper starts'
                : '5,000 rows per round-trip via RefCursorBatchDataSource'}
            </span>
          </div>

          <div className="jasper-stage-card jasper-stage-card--ram">
            <div className="jasper-stage-card__top">
              <span className="jasper-stage-card__k">2. JVM Heap Window</span>
              <span className="jasper-stage-card__badge">
                {mode === 'paged' ? 'Max 2 pages' : '1 giant page'}
              </span>
            </div>

            {mode === 'paged' ? (
              <div className="jasper-ram-slots" aria-label="Active 2-page RAM window">
                <div key={`slot-prev-${Math.max(1, currentPage - 1)}`} className="jasper-page-tile is-active">
                  <span>P{Math.max(1, currentPage - 1)}</span>
                  <small>5k rows</small>
                </div>
                {currentPage > 1 && (
                  <div key={`slot-cur-${currentPage}`} className="jasper-page-tile is-writing">
                    <span>P{currentPage}</span>
                    <small>filling</small>
                  </div>
                )}
              </div>
            ) : (
              <div className="jasper-mono-bar">
                <div
                  className={`jasper-mono-bar__fill ${isOomBreached ? 'is-oom' : ''}`}
                  style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }}
                />
                <span className="jasper-mono-bar__label">
                  Page 1: {(rowsProcessed * 18).toLocaleString()} cells
                </span>
              </div>
            )}
          </div>

          <div className="jasper-stage-card">
            <div className="jasper-stage-card__top">
              <span className="jasper-stage-card__k">3. Swap Disk / XLSX</span>
              <span className="jasper-stage-card__badge">
                {diskCleaned ? 'Cleaned in finally' : `${currentDiskMb} MB`}
              </span>
            </div>

            {mode === 'paged' ? (
              <div className="jasper-swap-tray" aria-label="Pages serialized to disk">
                {swapSamplePages.length === 0 ? (
                  <span className="jasper-stage-card__sub">Waiting for page 3 eviction...</span>
                ) : (
                  <>
                    {swappedPages > swapSamplePages.length && (
                      <span className="jasper-swap-more">+{swappedPages - swapSamplePages.length}</span>
                    )}
                    {swapSamplePages.map((p) => (
                      <span key={p} className="jasper-swap-chip">
                        P{p}
                      </span>
                    ))}
                  </>
                )}
              </div>
            ) : (
              <span className="jasper-stage-card__sub">
                Virtualizer disabled (0 MB swap used)
              </span>
            )}
          </div>
        </div>
      </div>

      <dl className="sim-metrics">
        <div className="sim-metric">
          <dt>Peak JVM heap</dt>
          <dd>{profile.peakLabel}</dd>
        </div>
        <div className="sim-metric">
          <dt>Steady heap</dt>
          <dd>{profile.steadyMb}</dd>
        </div>
        <div className="sim-metric">
          <dt>Live cells</dt>
          <dd>{profile.cellsLabel}</dd>
        </div>
        <div className="sim-metric">
          <dt>Temp disk</dt>
          <dd>{profile.diskLabel}</dd>
        </div>
        <div className="sim-metric">
          <dt>Runtime / output</dt>
          <dd>
            {profile.runtimeLabel} · {profile.outputLabel}
          </dd>
        </div>
      </dl>
    </section>
  );
}

const CONCURRENCY_DATA: Record<
  ConcurrencyLevel,
  {
    reqPerMin: string;
    reqPct: number;
    latency: string;
    latencyPct: number;
    heapMb: number;
    diskMb: number;
    note: string;
  }
> = {
  '1': {
    reqPerMin: '0.21 req/min',
    reqPct: 72,
    latency: '282 s',
    latencyPct: 30,
    heapMb: 496,
    diskMb: 456,
    note: 'CPU sits idle during PostgreSQL cursor waits; lowest heap but underutilizes I/O overlap.',
  },
  '2': {
    reqPerMin: '0.29 req/min (+35%)',
    reqPct: 100,
    latency: '406-417 s',
    latencyPct: 44,
    heapMb: 651,
    diskMb: 896,
    note: 'Best 1-CPU throughput: one export waits on I/O while the other writes XLSX XML.',
  },
  '4': {
    reqPerMin: '0.25 req/min',
    reqPct: 86,
    latency: '872-945 s (3.3x)',
    latencyPct: 100,
    heapMb: 1036,
    diskMb: 1880,
    note: '1 CPU saturates: per-request latency jumps 3.3x, doubling heap and pushing temp disk to 1.88 GB.',
  },
};

function JasperConcurrencyVisual() {
  const [placement, setPlacement] = useState<SemaphorePlacement>('outside');
  const [workers, setWorkers] = useState<ConcurrencyLevel>('2');
  const bench = CONCURRENCY_DATA[workers];

  const poolSlots = Array.from({ length: 10 }, (_, idx) => {
    if (placement === 'inside') {
      // Waiting exports check out Hikari connections BEFORE hitting Semaphore(2)
      return idx < 2 ? 'active' : 'held-wait';
    }
    const activeCount = workers === '1' ? 1 : 2;
    if (idx < activeCount) return 'active';
    if (idx === activeCount) return 'fast-api';
    return 'idle';
  });

  return (
    <div className="sim-box" aria-label="Interactive semaphore placement and 1-CPU concurrency simulator">
      <div className="sim-box__head">
        <h3 className="sim-box__title">Interactive pool &amp; 1-CPU concurrency gate</h3>

        <SegmentedControl<SemaphorePlacement>
          ariaLabel="Select semaphore placement"
          options={[
            { value: 'outside', label: 'Before DB (Fixed)' },
            { value: 'inside', label: 'Inside @Transactional (Bug)' },
          ]}
          value={placement}
          onChange={setPlacement}
        />
      </div>

      <p className="sim-box__caption">
        {placement === 'inside'
          ? 'Acquiring Semaphore(2) inside a transaction forces queued exports to hold all 10 HikariCP connections idle until fast API reads hit a 2 s timeout.'
          : 'Acquiring Semaphore(2) in the service layer before opening a transaction keeps queued exports outside HikariCP, leaving 8 of 10 connections free.'}
      </p>

      <div className="pool-sim">
        <div className="pool-sim__lane">
          <div className="pool-sim__head">
            <span>HikariCP Pool (10 connections)</span>
            <span
              className={`jasper-status-badge ${
                placement === 'inside' ? 'is-vermilion' : 'is-mint'
              }`}
            >
              {placement === 'inside'
                ? '10/10 held · Fast API timeout (2 s)'
                : `${workers === '1' ? 1 : 2}/10 active · Fast API <5 ms`}
            </span>
          </div>

          <div className="pool-grid" aria-label="HikariCP connection slots">
            {poolSlots.map((state, idx) => (
              <div key={idx} className={`pool-slot is-${state}`}>
                <span className="pool-slot__id">C{idx + 1}</span>
                <span className="pool-slot__state">
                  {state === 'active'
                    ? 'Export'
                    : state === 'held-wait'
                      ? 'Blocked'
                      : state === 'fast-api'
                        ? 'Fast API'
                        : 'Idle'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pool-sim__bench">
          <div className="pool-sim__head">
            <span>1-CPU core saturation benchmark</span>
            <SegmentedControl<ConcurrencyLevel>
              ariaLabel="Select concurrent heavy exports"
              options={[
                { value: '1', label: '1 export' },
                { value: '2', label: '2 exports' },
                { value: '4', label: '4 exports' },
              ]}
              value={workers}
              onChange={setWorkers}
            />
          </div>

          <p className="pool-sim__note">{bench.note}</p>

          <div className="quota-bars">
            <div className="quota-bar">
              <div className="quota-bar__head">
                <span>Throughput</span>
                <span className="quota-bar__nums">{bench.reqPerMin}</span>
              </div>
              <div className="hib-meter__track" aria-hidden="true">
                <div
                  className="hib-meter__fill"
                  style={{ width: `${bench.reqPct}%` }}
                />
              </div>
            </div>

            <div className="quota-bar">
              <div className="quota-bar__head">
                <span>Time per request</span>
                <span className="quota-bar__nums">{bench.latency}</span>
              </div>
              <div className="hib-meter__track" aria-hidden="true">
                <div
                  className={`hib-meter__fill ${workers === '4' ? 'is-warn' : ''}`}
                  style={{ width: `${bench.latencyPct}%` }}
                />
              </div>
            </div>
          </div>

          <dl className="sim-metrics">
            <div className="sim-metric">
              <dt>Peak heap (total)</dt>
              <dd>{bench.heapMb.toLocaleString()} MB</dd>
            </div>
            <div className="sim-metric">
              <dt>Peak swap disk</dt>
              <dd>{bench.diskMb.toLocaleString()} MB</dd>
            </div>
            <div className="sim-metric">
              <dt>Semaphore(2) status</dt>
              <dd>{workers === '4' ? '2 running · 2 queued' : `${workers} running`}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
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
  if (simulation.kind === 'jasper-heap') {
    return <JasperHeapSimulator title={simulation.title} />;
  }

  return <PipelineSimulator simulation={simulation} />;
}
