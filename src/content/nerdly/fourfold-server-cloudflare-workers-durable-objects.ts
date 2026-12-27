import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  simulation: {
    kind: 'fourfold-edge',
    title: 'Interactive architecture: Cloudflare Workers + Durable Objects vs. Node.js',
  },
  sections: [
    {
      heading: 'Hard caps versus surprise bills',
      paragraphs: [
        'I needed to host a 4-player turn-based game (a Ludo and Uno hybrid) targeting roughly 100 concurrent rooms, or about 400 simultaneous players, on a strict $0/month budget with zero risk of a surprise invoice.',
        'Most free hosting tiers break on either automatic billing or connection limits. Fly.io includes a $5/month free allowance, but crossing $5.00 by even one cent upgrades the account to pay-as-you-go, drops the $5 credit, and bills the full month from the first cent. At $0.12/GB for outbound traffic in India, a sudden spike can burn through that buffer quickly.',
        'Other free tiers fail before billing becomes an issue. Standard free container hosts put idle servers to sleep, causing 30-60 second cold starts when players try to join a match. Managed real-time layers such as Supabase Realtime cap free projects at 200 concurrent connections, which is half of what 100 active 4-player rooms need.',
        'Cloudflare Workers Free avoids both traps by enforcing hard daily quotas instead of charging a credit card. If traffic hits a daily cap, requests stop until the quota resets the next day and the monthly bill stays $0.',
      ],
    },
    {
      heading: 'Comparison of six free hosting options',
      paragraphs: [
        'Before rewriting the backend, I evaluated five other platforms that might host or replace a Node.js and Socket.IO server. Keeping Socket.IO unchanged was the main reason to consider container hosts such as Fly.io, Koyeb, and Oracle Cloud.',
        'Every rejected platform either carried automatic overage billing, capped connections below 400 players, closed new signups, or required manual server administration.',
      ],
      table: {
        caption: 'Comparison of six free hosting options for a 100-room multiplayer game server',
        headers: ['Platform', 'Free allowance', 'Trade-off or limit', 'Verdict'],
        rows: [
          [
            'Fly.io',
            '$5/month allowance',
            'Card required; crossing $5.00 auto-upgrades, drops the credit, and bills from $0 ($0.12/GB India egress)',
            'Rejected',
          ],
          [
            'Koyeb',
            '1 GB RAM, high WebSocket limits',
            'Self-serve signups locked during its transition into Mistral',
            'Blocked',
          ],
          [
            'Supabase Realtime',
            '200 concurrent connections, 100 msg/s',
            'Covers half of the ~400 players needed for 100 rooms',
            'Rejected',
          ],
          [
            'AWS Amplify',
            'Basic $0 tier',
            'Built for static sites, SSR, and short HTTP APIs rather than stateful game sockets',
            'Incompatible',
          ],
          [
            'Oracle Cloud Always Free',
            'ARM and AMD VMs at $0',
            'Requires manual SSH, Docker or PM2, and reverse proxy setup; signup rejects many Indian cards',
            'Rejected',
          ],
          [
            'Cloudflare Workers + DO',
            '100k req/day, 13k GB-s/day, 5 GB SQLite',
            'Hard daily cutoff instead of auto-billing; requires native WebSockets instead of Socket.IO',
            'Selected',
          ],
        ],
      },
    },
    {
      heading: 'Socket.IO incompatibilities on Workers',
      paragraphs: [
        'Socket.IO works well on a single Node.js VPS, yet it cannot run inside Cloudflare Workers because it is not a raw WebSocket connection.',
        'Under the hood, Socket.IO wraps connections in a custom protocol called Engine.IO. It adds its own message framing, heartbeats, acknowledgments, and HTTP long-polling fallback, and its server library expects a long-lived Node.js process with sticky sessions and Redis Pub/Sub once you scale past one machine.',
        'Replacing Socket.IO with the browser built-in WebSocket API and plain JSON messages ({ type, payload }) drops the Node.js and Redis layers. Each game room can then run directly inside its own Cloudflare Durable Object.',
      ],
      code: [
        'Before: socket.io-client -> Engine.IO framing & polling -> Node.js + sticky sessions + Redis',
        'After:  native WebSocket -> JSON { type, payload }      -> Edge Worker -> Game Room DO',
      ].join('\n'),
    },
    {
      heading: 'Edge routing and per-room isolation',
      paragraphs: [
        'The React frontend stays on Vercel and opens a secure WebSocket connection (wss://) directly to Cloudflare Workers. Because WebSocket upgrades skip browser CORS preflight checks, cross-origin connections work cleanly once the Worker validates the Origin header.',
        'An edge Worker routes incoming traffic before any room wakes up. Uptime checks to the health route return 200 OK straight from the edge without waking any game rooms, while WebSocket upgrade requests read the room code and forward the player to that room’s dedicated Durable Object.',
        'Hashing each room code to its own Durable Object gives every match an isolated, single-threaded instance, so a busy or crashing room never stalls other active games. Because Workers spin up in milliseconds during the TLS handshake and idle rooms wake on the next player message, a 5-minute keep-alive pinger is unnecessary.',
      ],
      code: [
        'Health check      -> Edge Worker returns 200 OK (0 room wake-ups)',
        'WebSocket upgrade -> Room code lookup -> Single-threaded Durable Object per room',
      ].join('\n'),
    },
    {
      heading: 'WebSocket hibernation, deadlines, and SQLite state',
      paragraphs: [
        'Keeping 400 sockets open on an ordinary server consumes memory and compute even while players are just thinking about their next move. Cloudflare’s WebSocket Hibernation API avoids that waste by separating the open TCP connection from the running JavaScript object.',
        'After roughly 10 seconds with no incoming messages, Cloudflare evicts the idle room from RAM while holding all four WebSocket connections open at the edge. Compute billing drops to zero between turns, and the room reloads in tens of milliseconds when someone plays a card or rolls.',
        'Active timers such as setTimeout or setInterval block hibernation, so timed game rules cannot rely on background timers. Instead of scheduling a timer for a 5-second callout window, the room stores a deadline timestamp and checks the server clock when the next message arrives.',
        'Because the Workers Free plan pairs Durable Objects with embedded SQLite storage, each room persists its state in a single table row (one write per turn). That state survives hibernation wake-ups and gets deleted once a match ends so storage stays near zero.',
      ],
      visual: 'hibernation-cycle',
    },
    {
      heading: 'Free-tier quotas and room capacity',
      paragraphs: [
        'Cloudflare’s free quotas stretch well for turn-based games because outgoing broadcasts are free and incoming WebSocket messages count at a 20:1 discount. Twenty incoming player messages count as 1 request against the 100,000/day limit, leaving headroom for roughly 2,000,000 incoming game actions per day.',
        'Compute duration is capped at 13,000 GB-s/day, which WebSocket Hibernation protects by dropping idle compute to zero between moves. Embedded SQLite allows 5 GB total storage, 5,000,000 row reads/day, and 100,000 row writes/day, which maps to 100,000 saved turns per day.',
        'Real-time logs and telemetry get 0.5 GB/day in the Cloudflare dashboard. Trading Socket.IO for native WebSockets removes container cold starts and multi-server scaling plumbing while keeping 100 concurrent rooms under a hard $0 ceiling.',
      ],
      visual: 'quota-calculator',
    },
  ],
};

export default article;
