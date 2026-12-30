import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { profile } from './data/profile';
import { nerdlyIndex } from './data/nerdlyIndex';
import { updateDocumentSeo } from './data/seoHead';
import { handleSpaLinkClick } from './utils/navigation';
import { bind } from './utils/sound';
import { useTheme } from './utils/theme';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { WorkSection } from './components/WorkSection';
import { ExperienceSection } from './components/ExperienceSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';

const NerdlyPage = lazy(async () => {
  try {
    const mod = await import('./components/NerdlyPage');
    try {
      window.sessionStorage.removeItem('sp-chunk-reload');
    } catch {
      // Ignore storage errors
    }
    return mod;
  } catch (err) {
    try {
      const reloaded = window.sessionStorage.getItem('sp-chunk-reload');
      if (!reloaded) {
        window.sessionStorage.setItem('sp-chunk-reload', '1');
        window.location.reload();
        return new Promise<typeof import('./components/NerdlyPage')>(() => {});
      }
    } catch {
      // Ignore storage errors
    }
    throw err;
  }
});

class NerdlyErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="nerdly-empty">
          <p>Could not load Nerdly right now. A recent deployment may require a refresh.</p>
          <button
            type="button"
            className="btn-prominent"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

function scrollToHash(hashId: string) {
  if (hashId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
  }
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function App() {
  const [activeId, setActiveId] = useState<string>('home');
  const { theme, toggleTheme } = useTheme();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );

  const isKnownRoot = currentPath === '/';
  const isNerdly = currentPath === '/nerdly' || currentPath.startsWith('/nerdly/');
  const isNotFound = !isKnownRoot && !isNerdly;
  const articleSlug = currentPath.startsWith('/nerdly/')
    ? currentPath.slice('/nerdly/'.length)
    : undefined;

  useEffect(() => bind(), []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (isNotFound) {
      updateDocumentSeo({
        title: `Page not found - ${profile.identity.domain}`,
        description: `No page exists at ${currentPath}.`,
        canonicalPath: '/',
        ogType: 'website',
        ogImagePath: '/og/default.png',
        ogImageAlt: `${profile.identity.name} - ${profile.identity.headline}`,
      });
      return;
    }

    if (!isNerdly) {
      updateDocumentSeo({
        title: `${profile.identity.name} - ${profile.identity.headline}`,
        description:
          'Backend and full-stack software engineer building financial data pipelines, Java and Spring Boot services, and fast web apps.',
        canonicalPath: '/',
        ogType: 'website',
        ogImagePath: '/og/default.png',
        ogImageAlt: `${profile.identity.name} - ${profile.identity.headline}`,
      });
    }
  }, [currentPath, isNerdly, isNotFound]);

  useEffect(() => {
    if (isNerdly || isNotFound) return;

    const sectionIds = ['experience', 'work', 'about'] as const;
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;

      if (window.scrollY <= 48) {
        setActiveId('home');
        return;
      }

      const triggerY = Math.min(180, window.innerHeight * 0.25);
      let nextId = 'home';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          nextId = id;
        }
      }

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (atBottom) {
        nextId = 'about';
      }

      setActiveId(nextId);
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isNerdly, isNotFound]);

  const navigate = useCallback((href: string) => {
    if (href.startsWith('/#')) {
      const hashId = href.slice(2);
      setActiveId(hashId === 'top' ? 'home' : hashId);
      if (normalizePath(window.location.pathname) !== '/') {
        window.history.pushState({}, '', href);
        setCurrentPath('/');
        window.requestAnimationFrame(() => {
          window.setTimeout(() => scrollToHash(hashId), 40);
        });
      } else {
        window.history.replaceState({}, '', href === '/#top' ? '/' : href);
        scrollToHash(hashId);
      }
      return;
    }

    const nextPath = normalizePath(href);
    if (nextPath !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', nextPath);
      setCurrentPath(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <TopNav
        items={profile.navigation}
        activeId={activeId}
        currentPath={currentPath}
        onNavigate={navigate}
      />

      <main id="main-content">
        {isNotFound ? (
          <div className="pub-container">
            <section className="nerdly-empty" aria-labelledby="not-found-title">
              <h1 id="not-found-title" className="pub-masthead__title">
                Page not found
              </h1>
              <p>
                Nothing lives at <code>{currentPath}</code>.
              </p>
              <div className="work-item__links">
                <a
                  href="/"
                  className="btn-prominent"
                  onClick={(e) => handleSpaLinkClick(e, '/', navigate)}
                >
                  Go to portfolio
                </a>
                <a
                  href="/nerdly"
                  className="btn-tinted"
                  onClick={(e) => handleSpaLinkClick(e, '/nerdly', navigate)}
                >
                  Browse Nerdly
                </a>
              </div>
            </section>
          </div>
        ) : isNerdly ? (
          <NerdlyErrorBoundary>
            <Suspense
              fallback={
                <div className="pub-container">
                  <p className="nerdly-loading" role="status">
                    Loading Nerdly…
                  </p>
                </div>
              }
            >
              <NerdlyPage
                slug={articleSlug}
                email={profile.identity.email}
                theme={theme}
                onToggleTheme={toggleTheme}
                onNavigate={navigate}
              />
            </Suspense>
          </NerdlyErrorBoundary>
        ) : (
          <div className="zine-page">
            <div id="top-sentinel" className="scroll-top-sentinel" aria-hidden="true" />
            <HeroSection
              identity={profile.identity}
              links={profile.links}
              navigation={profile.navigation}
              activeId={activeId}
              theme={theme}
              onToggleTheme={toggleTheme}
              onNavigate={navigate}
            />

            <div className="zine-ticker" aria-hidden="true">
              <div className="zine-ticker__track">
                <span>JAVA &amp; SPRING BOOT</span>
                <span className="zine-ticker__dot" />
                <span>500K/DAY QUOTA GATE</span>
                <span className="zine-ticker__dot" />
                <span>POSTGRESQL MVCC &amp; JSONB</span>
                <span className="zine-ticker__dot" />
                <span>360-DAY SCREENING HISTORY</span>
                <span className="zine-ticker__dot" />
                <span>197 KB WEB APPS</span>
                <span className="zine-ticker__dot" />
                <span>KAFKA &amp; LUCENE INTERNALS</span>
                <span className="zine-ticker__dot" />
                <span>JAVA &amp; SPRING BOOT</span>
                <span className="zine-ticker__dot" />
                <span>500K/DAY QUOTA GATE</span>
                <span className="zine-ticker__dot" />
                <span>POSTGRESQL MVCC &amp; JSONB</span>
                <span className="zine-ticker__dot" />
                <span>360-DAY SCREENING HISTORY</span>
                <span className="zine-ticker__dot" />
                <span>197 KB WEB APPS</span>
                <span className="zine-ticker__dot" />
                <span>KAFKA &amp; LUCENE INTERNALS</span>
                <span className="zine-ticker__dot" />
              </div>
            </div>

            <div className="zine-canvas">
              <ExperienceSection
                experience={profile.experience}
                notes={nerdlyIndex}
                onNavigate={navigate}
              />
              <WorkSection
                projects={profile.projects}
                utilities={profile.utilities}
                onNavigate={navigate}
              />
              <AboutSection
                about={profile.about}
                stack={profile.stack}
                education={profile.education}
              />
            </div>

            <Footer
              footer={profile.footer}
              email={profile.identity.email}
              social={profile.links.social}
              onNavigate={navigate}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
