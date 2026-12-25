import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { nerdlyDescription, nerdlyIndex } from '../src/data/nerdlyIndex';

const SITE_ORIGIN = 'https://www.subhadeep.in';
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

interface OgCardInput {
  eyebrow: string;
  badge: string;
  title: string;
  description: string;
  chips: string[];
  footerMeta: string;
}

interface RouteSeoMeta {
  fileRelPath: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  title: string;
  description: string;
  ogImagePath: string;
  ogImageAlt: string;
  card: OgCardInput;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return escapeHtmlAttr(value).replace(/'/g, '&apos;');
}

function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const sliced = text.slice(0, maxChars - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const clean = lastSpace > maxChars * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${clean.trimEnd()}…`;
}

function buildRouteHtml(templateHtml: string, route: RouteSeoMeta): string {
  const canonicalUrl = `${SITE_ORIGIN}${route.canonicalPath}`;
  const ogImageUrl = `${SITE_ORIGIN}${route.ogImagePath}`;
  const titleEsc = escapeHtmlAttr(route.title);
  const descEsc = escapeHtmlAttr(route.description);
  const altEsc = escapeHtmlAttr(route.ogImageAlt);

  return templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${titleEsc}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${descEsc}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${route.ogType}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${titleEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${descEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${ogImageUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image:alt" content="${altEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${titleEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${descEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${ogImageUrl}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image:alt" content="${altEsc}" />`,
    );
}

function createSatoriCard(card: OgCardInput) {
  const titleSize = card.title.length > 52 ? 44 : 50;
  const description = truncateText(card.description, 150);
  const chips = card.chips.slice(0, 3);

  return {
    type: 'div',
    props: {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0B0D11',
        backgroundImage:
          'radial-gradient(circle at 86% 16%, rgba(102, 163, 255, 0.18), transparent 48%)',
        color: '#EFF2F7',
        fontFamily: 'Jost',
      },
      children: [
        // Inner framed panel
        {
          type: 'div',
          props: {
            style: {
              width: '1120px',
              height: '550px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '40px 44px',
              borderRadius: '24px',
              border: '1px solid rgba(239, 242, 247, 0.14)',
              backgroundColor: 'rgba(19, 22, 29, 0.92)',
            },
            children: [
              // Header row: Brand + Topic badge
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                width: '40px',
                                height: '40px',
                                borderRadius: '999px',
                                backgroundColor: '#66A3FF',
                                color: '#0B0D11',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontFamily: 'JetBrains Mono',
                                fontSize: '15px',
                                fontWeight: 500,
                              },
                              children: 'SP',
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontFamily: 'JetBrains Mono',
                                fontSize: '20px',
                                color: '#A0A8B8',
                              },
                              children: card.eyebrow,
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          padding: '8px 18px',
                          borderRadius: '999px',
                          border: '1px solid rgba(102, 163, 255, 0.38)',
                          backgroundColor: 'rgba(102, 163, 255, 0.13)',
                          color: '#66A3FF',
                          fontSize: '18px',
                          fontWeight: 500,
                        },
                        children: card.badge,
                      },
                    },
                  ],
                },
              },

              // Middle row: Title + Description
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '18px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontSize: `${titleSize}px`,
                          fontWeight: 600,
                          lineHeight: 1.14,
                          letterSpacing: '-0.025em',
                          color: '#EFF2F7',
                        },
                        children: card.title,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontSize: '24px',
                          fontWeight: 400,
                          lineHeight: 1.45,
                          color: '#A0A8B8',
                        },
                        children: description,
                      },
                    },
                  ],
                },
              },

              // Footer row: Chips + Read time / Author
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    paddingTop: '20px',
                    borderTop: '1px solid rgba(239, 242, 247, 0.11)',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        },
                        children: chips.map((chip) => ({
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              padding: '6px 14px',
                              borderRadius: '999px',
                              border: '1px solid rgba(239, 242, 247, 0.14)',
                              backgroundColor: '#171B24',
                              color: '#EFF2F7',
                              fontFamily: 'JetBrains Mono',
                              fontSize: '15px',
                            },
                            children: chip,
                          },
                        })),
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontFamily: 'JetBrains Mono',
                          fontSize: '17px',
                          color: '#7E8799',
                        },
                        children: card.footerMeta,
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  };
}

export function nerdlySeoPlugin(): Plugin {
  let rootDir = process.cwd();
  let outDir = 'dist';

  return {
    name: 'nerdly-seo-previews',
    apply: 'build',
    configResolved(resolved) {
      rootDir = resolved.root;
      outDir = resolved.build.outDir;
    },
    async closeBundle() {
      const distDir = path.resolve(rootDir, outDir);
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const templateHtml = fs.readFileSync(indexPath, 'utf8');
      const ogDir = path.join(distDir, 'og');
      fs.mkdirSync(ogDir, { recursive: true });

      const jost400 = fs.readFileSync(
        path.resolve(rootDir, 'node_modules/@fontsource/jost/files/jost-latin-400-normal.woff'),
      );
      const jost500 = fs.readFileSync(
        path.resolve(rootDir, 'node_modules/@fontsource/jost/files/jost-latin-500-normal.woff'),
      );
      const jost600 = fs.readFileSync(
        path.resolve(rootDir, 'node_modules/@fontsource/jost/files/jost-latin-600-normal.woff'),
      );
      const mono400 = fs.readFileSync(
        path.resolve(
          rootDir,
          'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff',
        ),
      );
      const mono500 = fs.readFileSync(
        path.resolve(
          rootDir,
          'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff',
        ),
      );

      const fonts = [
        { name: 'Jost', data: jost400, weight: 400 as const, style: 'normal' as const },
        { name: 'Jost', data: jost500, weight: 500 as const, style: 'normal' as const },
        { name: 'Jost', data: jost600, weight: 600 as const, style: 'normal' as const },
        { name: 'JetBrains Mono', data: mono400, weight: 400 as const, style: 'normal' as const },
        { name: 'JetBrains Mono', data: mono500, weight: 500 as const, style: 'normal' as const },
      ];

      const routes: RouteSeoMeta[] = [
        {
          fileRelPath: 'index.html',
          canonicalPath: '/',
          ogType: 'website',
          title: 'Subhadeep Pathak - Backend and Full-Stack Software Engineer',
          description:
            'Backend and full-stack software engineer building financial data pipelines, Java and Spring Boot services, and fast web apps.',
          ogImagePath: '/og/default.png',
          ogImageAlt: 'Subhadeep Pathak - Backend and Full-Stack Software Engineer',
          card: {
            eyebrow: 'subhadeep.in',
            badge: 'Portfolio & Notes',
            title: 'Subhadeep Pathak',
            description:
              'Backend and full-stack software engineer building financial data pipelines, Java and Spring Boot services, and fast web apps.',
            chips: ['Java', 'Spring Boot', 'PostgreSQL', 'React'],
            footerMeta: 'subhadeep.in',
          },
        },
        {
          fileRelPath: 'nerdly.html',
          canonicalPath: '/nerdly',
          ogType: 'website',
          title: 'Nerdly - Technical Writing · Subhadeep Pathak',
          description: nerdlyDescription,
          ogImagePath: '/og/nerdly.png',
          ogImageAlt: 'Nerdly - Technical Writing by Subhadeep Pathak',
          card: {
            eyebrow: 'subhadeep.in / nerdly',
            badge: `${nerdlyIndex.length} entries`,
            title: 'Nerdly',
            description: nerdlyDescription,
            chips: ['Distributed Systems', 'Database Internals', 'React', 'Design Patterns'],
            footerMeta: 'Subhadeep Pathak',
          },
        },
        ...nerdlyIndex.map((item) => ({
          fileRelPath: path.join('nerdly', `${item.slug}.html`),
          canonicalPath: `/nerdly/${item.slug}`,
          ogType: 'article' as const,
          title: `${item.title} - Nerdly · subhadeep.in`,
          description: item.abstract,
          ogImagePath: `/og/${item.slug}.png`,
          ogImageAlt: `${item.title} - ${item.domain}`,
          card: {
            eyebrow: 'subhadeep.in / nerdly',
            badge: item.domain,
            title: item.title,
            description: item.abstract,
            chips: item.keyMechanisms,
            footerMeta: `${item.readTime} · Subhadeep Pathak`,
          },
        })),
      ];

      for (const route of routes) {
        const svg = await satori(createSatoriCard(route.card) as Parameters<typeof satori>[0], {
          width: OG_WIDTH,
          height: OG_HEIGHT,
          fonts,
        });
        const pngBuffer = new Resvg(svg, {
          fitTo: { mode: 'width', value: OG_WIDTH },
        })
          .render()
          .asPng();

        const pngTarget = path.join(distDir, route.ogImagePath.replace(/^\//, ''));
        fs.mkdirSync(path.dirname(pngTarget), { recursive: true });
        fs.writeFileSync(pngTarget, pngBuffer);

        const htmlTarget = path.join(distDir, route.fileRelPath);
        fs.mkdirSync(path.dirname(htmlTarget), { recursive: true });
        fs.writeFileSync(htmlTarget, buildRouteHtml(templateHtml, route), 'utf8');
      }

      const sitemapUrls = routes
        .map(
          (route) =>
            `  <url>\n    <loc>${escapeXml(`${SITE_ORIGIN}${route.canonicalPath}`)}</loc>\n  </url>`,
        )
        .join('\n');

      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
    },
  };
}
