const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|bingpreview|linkedinbot|twitterbot|slackbot|discordbot|whatsapp|telegrambot|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|go-http-client/i;

const SLUG_RE = /^[a-z0-9-]{1,100}$/;

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function redisPipeline(config, commands) {
  const response = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!response.ok) {
    throw new Error(`Upstash pipeline error: ${response.status}`);
  }

  return response.json();
}

function parseIntResult(entry) {
  const raw = entry?.result;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function setNoStoreHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
}

function parseSlugs(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const unique = new Set();
  for (const part of raw.split(',')) {
    const clean = part.trim().toLowerCase();
    if (SLUG_RE.test(clean)) {
      unique.add(clean);
      if (unique.size >= 50) break;
    }
  }
  return [...unique];
}

export default async function handler(req, res) {
  setNoStoreHeaders(res);

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const config = getRedisConfig();
  if (!config) {
    res.status(200).json({
      configured: false,
      portfolio: null,
      total: null,
      articles: {},
    });
    return;
  }

  try {
    if (req.method === 'GET') {
      const scope = typeof req.query?.scope === 'string' ? req.query.scope : 'portfolio';
      const slugs = parseSlugs(req.query?.slugs);

      if (scope === 'portfolio') {
        const results = await redisPipeline(config, [['GET', 'views:v1:portfolio']]);
        res.status(200).json({
          configured: true,
          portfolio: parseIntResult(results[0]),
        });
        return;
      }

      const commands = [['GET', 'views:v1:nerdly:total']];
      for (const slug of slugs) {
        commands.push(['GET', `views:v1:nerdly:article:${slug}`]);
      }

      const results = await redisPipeline(config, commands);
      const total = parseIntResult(results[0]);
      const articles = {};
      slugs.forEach((slug, idx) => {
        articles[slug] = parseIntResult(results[idx + 1]);
      });

      res.status(200).json({
        configured: true,
        total,
        articles,
      });
      return;
    }

    // POST /api/views
    const body =
      typeof req.body === 'string'
        ? JSON.parse(req.body || '{}')
        : (req.body ?? {});

    const target = body.target;
    const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
    const ua = typeof req.headers?.['user-agent'] === 'string' ? req.headers['user-agent'] : '';
    const isBot = BOT_UA_RE.test(ua);

    if (target === 'portfolio') {
      const cmd = isBot ? ['GET', 'views:v1:portfolio'] : ['INCR', 'views:v1:portfolio'];
      const results = await redisPipeline(config, [cmd]);
      res.status(200).json({
        configured: true,
        portfolio: parseIntResult(results[0]),
      });
      return;
    }

    if (target === 'nerdly') {
      const op = isBot ? 'GET' : 'INCR';
      if (slug) {
        if (!SLUG_RE.test(slug)) {
          res.status(400).json({ error: 'Invalid article slug' });
          return;
        }
        const results = await redisPipeline(config, [
          [op, `views:v1:nerdly:article:${slug}`],
          [op, 'views:v1:nerdly:total'],
        ]);
        res.status(200).json({
          configured: true,
          slug,
          count: parseIntResult(results[0]),
          total: parseIntResult(results[1]),
        });
        return;
      }

      const results = await redisPipeline(config, [[op, 'views:v1:nerdly:total']]);
      res.status(200).json({
        configured: true,
        total: parseIntResult(results[0]),
      });
      return;
    }

    res.status(400).json({ error: 'Invalid target' });
  } catch {
    res.status(200).json({
      configured: false,
      portfolio: null,
      total: null,
      articles: {},
    });
  }
}
