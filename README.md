# subhadeep-portfolio

Personal portfolio and technical notes site for Subhadeep Pathak (`https://www.subhadeep.in`), built with React 18, TypeScript, and Vite 6. The application serves a single-page portfolio at `/` alongside a lazy-loaded writing reader at `/nerdly` and `/nerdly/<slug>`, with static HTML metadata and PNG Open Graph cards generated at build time.

## Local development

Prerequisites: Node.js and npm (`package-lock.json` is committed in the repository root).

1. Install dependencies:

   ```sh
   npm install
   ```

2. Start the Vite development server:

   ```sh
   npm run dev
   ```

   The `dev` script in `package.json` runs `vite --host`, so the server listens on both `localhost` and your local network IP for testing on phones or tablets.

3. Type-check, compile the production bundle, and generate static SEO routes and images:

   ```sh
   npm run build
   ```

4. Preview the compiled `dist/` output locally (add `-- --host` to expose it on your LAN):

   ```sh
   npm run preview
   ```

`npm run build` runs `tsc -b && vite build` with `es2020` as the JS target and CSS minification enabled in `vite.config.ts`. During the build, `nerdlySeoPlugin` reads font files from `node_modules/@fontsource/jost` and `node_modules/@fontsource/jetbrains-mono` to render OG images; running `npm run build` therefore requires installed dependencies.

## Repository layout

| Path | Role |
|---|---|
| `index.html` | Root HTML template and default Open Graph / Twitter metadata |
| `src/App.tsx` | Client-side router (`/`, `/nerdly/<slug>`, and 404 fallback), scroll spy, and lazy article boundary |
| `src/data/profile.ts` | Identity, links, TCS experience, flagship projects, utilities, stack, and education |
| `src/data/nerdlyIndex.ts` | Metadata, abstracts, key mechanisms, and book chapter lists for `/nerdly` |
| `src/data/nerdlyLoader.ts` | Dynamic importer mapping each slug to its module under `src/content/nerdly/` |
| `src/data/seoHead.ts` | Client-side `<head>` updater for route changes after initial load |
| `src/content/nerdly/` | Individual article modules with sections, code snippets, and optional simulators |
| `src/components/` | Portfolio sections, `NerdlyPage` reader, SVG diagrams, and `AnimatedAvatar` |
| `src/styles/tokens.css` | Light and dark color tokens, typography stacks, spacing, and contrast overrides |
| `src/styles/global.css` | Responsive layout, floating navigation, disclosure panels, and reader styles |
| `src/utils/` | Shared SPA link click and clipboard status helpers |
| `scripts/nerdlySeoPlugin.ts` | Vite build plugin that renders `dist/og/*.png`, per-route HTML, and `dist/sitemap.xml` |
| `vercel.json` | Vercel clean URLs, SPA fallback rewrite, and `Cache-Control` headers |

## Updating portfolio and Nerdly content

All portfolio copy and project entries live in `src/data/profile.ts`. Editing projects, experience highlights, stack categories, or social URLs in that file updates the rendered sections at `/` without changing component code.

Adding a new note under `/nerdly` takes two files:

1. Add a metadata entry to `nerdlyIndex` in `src/data/nerdlyIndex.ts` with a unique `id` and `slug`.
2. Create `src/content/nerdly/<slug>.ts` exporting a default `NerdlyArticleContent` object (`src/data/nerdlyTypes.ts`).

`src/data/nerdlyLoader.ts` discovers files under `src/content/nerdly/*.ts` with `import.meta.glob`, so `/` and `/nerdly` do not download article bodies until a reader opens a note. `scripts/nerdlySeoPlugin.ts` reads `nerdlyIndex` during `npm run build` to emit `dist/nerdly/<slug>.html`, `dist/og/<slug>.png`, and the matching `<url>` entry in `dist/sitemap.xml`.

## Build output and deployment

`nerdlySeoPlugin` in `scripts/nerdlySeoPlugin.ts` runs only when `apply: 'build'` is active. For `/`, `/nerdly`, and every entry in `nerdlyIndex`, it builds a `1200x630` SVG layout with Satori, rasterizes it to PNG with `@resvg/resvg-js`, rewrites the route's `<title>`, canonical link, and social meta tags in a dedicated `.html` file, and writes `dist/sitemap.xml`.

The repository is configured for Vercel in `vercel.json` with `cleanUrls: true` and `trailingSlash: false`, so `/nerdly/<slug>` serves the pre-rendered HTML file directly to crawlers while unknown client paths fall back to `/index.html`. Immutable assets under `/assets/` carry a 1-year `Cache-Control` header (`max-age=31536000, immutable`), while `/og/` images and `/favicon.svg` cache for 1 day (`max-age=86400`).
