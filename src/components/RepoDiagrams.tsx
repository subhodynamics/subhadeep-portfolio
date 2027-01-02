import { useState } from 'react';
import { SegmentedControl } from './SegmentedControl';

type WeLinkRoute = 'primary' | 'fallback';
type SlimyRoute = 'write' | 'hit' | 'miss';

const WELINK_PRIMARY_PATH =
  'M 116 95 L 154 95 L 266 95 C 296 95, 296 48, 326 48 L 444 48 C 468 48, 468 95, 492 95';
const WELINK_FALLBACK_PATH =
  'M 116 95 L 154 95 L 266 95 C 296 95, 296 142, 326 142 L 444 142 C 468 142, 468 95, 492 95';

export function WeLinkDiagram() {
  const [route, setRoute] = useState<WeLinkRoute>('primary');
  const activeColor = route === 'primary' ? 'var(--signal-green)' : 'var(--signal-blue)';
  const activePath = route === 'primary' ? WELINK_PRIMARY_PATH : WELINK_FALLBACK_PATH;

  return (
    <div className="arch-diagram" aria-label="Interactive WeLink extraction pipeline diagram">
      <div className="arch-diagram__bar">
        <span className="arch-diagram__caption">
          {route === 'primary'
            ? 'Primary path: Groq openai/gpt-oss-20b extraction'
            : 'Fallback path: Deterministic Cheerio + JSON-LD parser'}
        </span>

        <SegmentedControl<WeLinkRoute>
          ariaLabel="Select WeLink execution path"
          options={[
            { value: 'primary', label: 'Primary' },
            { value: 'fallback', label: 'Fallback' },
          ]}
          value={route}
          onChange={setRoute}
        />
      </div>

      <div className="arch-svg-scroll">
        <svg
          viewBox="0 0 600 190"
          className="arch-svg"
          role="img"
          aria-label="WeLink pipeline: Client POST /api/v1/profile -> scraper.js -> Groq LLM or Cheerio fallback -> Normalized ProfileResponse JSON"
        >
          <defs>
            <path id="welink-path-primary" d={WELINK_PRIMARY_PATH} />
            <path id="welink-path-fallback" d={WELINK_FALLBACK_PATH} />
          </defs>

          <use
            href="#welink-path-primary"
            fill="none"
            stroke={route === 'primary' ? 'var(--signal-green)' : 'var(--rule-strong)'}
            strokeWidth={route === 'primary' ? '2.25' : '1.25'}
            strokeOpacity={route === 'primary' ? '0.9' : '0.45'}
          />
          <use
            href="#welink-path-fallback"
            fill="none"
            stroke={route === 'fallback' ? 'var(--signal-blue)' : 'var(--rule-strong)'}
            strokeWidth={route === 'fallback' ? '2.25' : '1.25'}
            strokeOpacity={route === 'fallback' ? '0.9' : '0.45'}
            strokeDasharray={route === 'fallback' ? undefined : '4 4'}
          />

          <g key={route} className="arch-pulse">
            <circle r="8" fill={activeColor} fillOpacity="0.22">
              <animateMotion dur="2.6s" calcMode="paced" repeatCount="indefinite" path={activePath} />
            </circle>
            <circle r="3.8" fill={activeColor}>
              <animateMotion dur="2.6s" calcMode="paced" repeatCount="indefinite" path={activePath} />
            </circle>
          </g>

          <g transform="translate(12, 65)">
            <rect width="104" height="60" rx="12" className="arch-node" />
            <text x="52" y="25" textAnchor="middle" className="arch-node__title">
              POST /profile
            </text>
            <text x="52" y="43" textAnchor="middle" className="arch-node__sub">
              URL + Cookie
            </text>
          </g>

          <g transform="translate(154, 65)">
            <rect width="112" height="60" rx="12" className="arch-node" />
            <text x="56" y="25" textAnchor="middle" className="arch-node__title">
              scraper.js
            </text>
            <text x="56" y="43" textAnchor="middle" className="arch-node__sub">
              25s · ≤60k chars
            </text>
          </g>

          <g transform="translate(326, 18)">
            <rect
              width="120"
              height="60"
              rx="12"
              className={`arch-node ${route === 'primary' ? 'arch-node--live' : 'arch-node--dim'}`}
            />
            <text x="60" y="25" textAnchor="middle" className="arch-node__title">
              Groq LLM
            </text>
            <text x="60" y="43" textAnchor="middle" className="arch-node__sub">
              gpt-oss-20b
            </text>
          </g>

          <g transform="translate(326, 112)">
            <rect
              width="120"
              height="60"
              rx="12"
              className={`arch-node ${route === 'fallback' ? 'arch-node--blue' : 'arch-node--dim'}`}
            />
            <text x="60" y="25" textAnchor="middle" className="arch-node__title">
              Cheerio
            </text>
            <text x="60" y="43" textAnchor="middle" className="arch-node__sub">
              JSON-LD · Meta
            </text>
          </g>

          <g transform="translate(492, 65)">
            <rect width="96" height="60" rx="12" className="arch-node" />
            <text x="48" y="25" textAnchor="middle" className="arch-node__title">
              JSON Schema
            </text>
            <text x="48" y="43" textAnchor="middle" className="arch-node__sub">
              ProfileResponse
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function SlimyDiagram() {
  const [route, setRoute] = useState<SlimyRoute>('hit');

  const activeMotionPath =
    route === 'write'
      ? 'M 116 95 L 268 95 C 296 95, 296 48, 326 48 L 386 48 L 386 142 L 444 142 L 494 95'
      : route === 'hit'
        ? 'M 116 95 L 268 95 C 296 95, 296 142, 326 142 L 444 142 L 494 95'
        : 'M 116 95 L 268 95 C 296 95, 296 142, 326 142 L 386 142 L 386 48 L 444 48 L 494 95';

  const activeColor = route === 'hit' ? 'var(--signal-green)' : 'var(--signal-blue)';

  return (
    <div className="arch-diagram" aria-label="Interactive Slimy URL shortener caching diagram">
      <div className="arch-diagram__bar">
        <span className="arch-diagram__caption">
          {route === 'write'
            ? 'POST /v1/url: Base62 hash + collision check → Postgres + 24h Redis'
            : route === 'hit'
              ? 'GET /v1/url/{id}: Redis cache hit skips PostgreSQL lookup'
              : 'GET /v1/url/{id}: Cache miss → Postgres click_count + 1 → warm Redis'}
        </span>

        <SegmentedControl<SlimyRoute>
          ariaLabel="Select Slimy operation mode"
          options={[
            { value: 'hit', label: 'Hit' },
            { value: 'miss', label: 'Miss' },
            { value: 'write', label: 'Write' },
          ]}
          value={route}
          onChange={setRoute}
        />
      </div>

      <div className="arch-svg-scroll">
        <svg
          viewBox="0 0 600 190"
          className="arch-svg"
          role="img"
          aria-label="Slimy architecture: UrlController -> HashLogic / ExpanderService -> PostgreSQL and Redis 24h cache"
        >
          <line x1="116" y1="95" x2="154" y2="95" stroke="var(--rule-strong)" strokeWidth="1.5" />
          <path
            d="M 268 95 C 296 95, 296 48, 326 48"
            fill="none"
            stroke={route === 'write' || route === 'miss' ? 'var(--signal-blue)' : 'var(--rule-strong)'}
            strokeWidth={route === 'write' || route === 'miss' ? '2.25' : '1.25'}
            strokeDasharray={route === 'hit' ? '4 4' : undefined}
          />
          <path
            d="M 268 95 C 296 95, 296 142, 326 142"
            fill="none"
            stroke={route === 'hit' || route === 'miss' ? 'var(--signal-green)' : 'var(--rule-strong)'}
            strokeWidth={route === 'hit' || route === 'miss' ? '2.25' : '1.25'}
          />
          <path
            d="M 444 48 L 494 95"
            fill="none"
            stroke={route === 'write' || route === 'miss' ? 'var(--signal-blue)' : 'var(--rule-strong)'}
            strokeWidth={route === 'write' || route === 'miss' ? '2' : '1.25'}
          />
          <path
            d="M 444 142 L 494 95"
            fill="none"
            stroke={route === 'hit' ? 'var(--signal-green)' : 'var(--rule-strong)'}
            strokeWidth={route === 'hit' ? '2' : '1.25'}
          />
          <line
            x1="386"
            y1="78"
            x2="386"
            y2="112"
            stroke={route === 'write' || route === 'miss' ? 'var(--signal-blue)' : 'var(--rule-strong)'}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          <g key={route} className="arch-pulse">
            <circle r="8" fill={activeColor} fillOpacity="0.22">
              <animateMotion dur="2.8s" calcMode="paced" repeatCount="indefinite" path={activeMotionPath} />
            </circle>
            <circle r="3.8" fill={activeColor}>
              <animateMotion dur="2.8s" calcMode="paced" repeatCount="indefinite" path={activeMotionPath} />
            </circle>
          </g>

          <g transform="translate(12, 65)">
            <rect width="104" height="60" rx="12" className="arch-node" />
            <text x="52" y="25" textAnchor="middle" className="arch-node__title">
              {route === 'write' ? 'POST /v1/url' : 'GET /v1/url'}
            </text>
            <text x="52" y="43" textAnchor="middle" className="arch-node__sub">
              UrlController
            </text>
          </g>

          <g transform="translate(154, 65)">
            <rect width="114" height="60" rx="12" className="arch-node" />
            <text x="57" y="25" textAnchor="middle" className="arch-node__title">
              {route === 'write' ? 'HashLogic' : 'ExpanderService'}
            </text>
            <text x="57" y="43" textAnchor="middle" className="arch-node__sub">
              {route === 'write' ? 'Base62 + Check' : 'Cache-first'}
            </text>
          </g>

          <g transform="translate(326, 18)">
            <rect
              width="118"
              height="60"
              rx="12"
              className={`arch-node ${
                route === 'write' || route === 'miss' ? 'arch-node--blue' : 'arch-node--dim'
              }`}
            />
            <text x="59" y="25" textAnchor="middle" className="arch-node__title">
              PostgreSQL
            </text>
            <text x="59" y="43" textAnchor="middle" className="arch-node__sub">
              {route === 'miss' ? 'click_count + 1' : 'url_mappings'}
            </text>
          </g>

          <g transform="translate(326, 112)">
            <rect
              width="118"
              height="60"
              rx="12"
              className={`arch-node ${
                route === 'hit' || route === 'write' ? 'arch-node--live' : 'arch-node--blue'
              }`}
            />
            <text x="59" y="25" textAnchor="middle" className="arch-node__title">
              Redis Cache
            </text>
            <text x="59" y="43" textAnchor="middle" className="arch-node__sub">
              {route === 'hit' ? 'HIT · <1ms' : route === 'miss' ? 'MISS → Warm' : 'TTL 86,400s'}
            </text>
          </g>

          <g transform="translate(494, 65)">
            <rect width="94" height="60" rx="12" className="arch-node" />
            <text x="47" y="25" textAnchor="middle" className="arch-node__title">
              UrlResponse
            </text>
            <text x="47" y="43" textAnchor="middle" className="arch-node__sub">
              {route === 'write' ? 'shortUrl' : 'longUrl'}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
