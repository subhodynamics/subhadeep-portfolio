import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { profile } from './data/profile';
import { nerdlyIndex } from './data/nerdlyIndex';
import { updateDocumentSeo } from './data/seoHead';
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

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function App() {
  const [activeId, setActiveId] = useState<string>('home');
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );

  const isNerdly = currentPath === '/nerdly' || currentPath.startsWith('/nerdly/');
  const articleSlug = currentPath.startsWith('/nerdly/')
    ? currentPath.slice('/nerdly/'.length)
    : undefined;

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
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
  }, [isNerdly]);

  useEffect(() => {
    if (isNerdly) return;

    const sectionMap: { id: string; elId: string }[] = [
      { id: 'home', elId: 'top' },
      { id: 'work', elId: 'work' },
      { id: 'experience', elId: 'experience' },
      { id: 'experience', elId: 'about' },
    ];

    const targets = sectionMap
      .map((s) => ({ ...s, el: document.getElementById(s.elId) }))
      .filter((s): s is { id: string; elId: string; el: HTMLElement } => s.el !== null);

    if (targets.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const matched = targets.find((t) => t.el === visible[0].target);
          if (matched) setActiveId(matched.id);
        }
      },
      {
        rootMargin: '-18% 0px -64% 0px',
        threshold: 0,
      },
    );

    targets.forEach((t) => observer.observe(t.el));
    return () => observer.disconnect();
  }, [isNerdly]);

  const navigate = useCallback((href: string) => {
    if (href.startsWith('/#')) {
      const hashId = href.slice(2);
      if (normalizePath(window.location.pathname) !== '/') {
        window.history.pushState({}, '', href);
        setCurrentPath('/');
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            if (hashId === 'top') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
            }
          }, 40);
        });
      } else {
        window.history.replaceState({}, '', href === '/#top' ? '/' : href);
        if (hashId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
        }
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
        {isNerdly ? (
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
              <NerdlyPage slug={articleSlug} onNavigate={navigate} />
            </Suspense>
          </NerdlyErrorBoundary>
        ) : (
          <div className="portfolio-frame">
            <HeroSection
              identity={profile.identity}
              links={profile.links}
              navigation={profile.navigation}
              activeId={activeId}
              onNavigate={navigate}
            />

            <div className="portfolio-canvas">
              <div id="top" className="canvas-opening">
                <p className="canvas-statement">{profile.identity.subheadline}</p>
              </div>

              <WorkSection
                projects={profile.projects}
                utilities={profile.utilities}
              />
              <ExperienceSection
                experience={profile.experience}
                notes={nerdlyIndex}
                onNavigate={navigate}
              />
              <AboutSection
                about={profile.about}
                stack={profile.stack}
                education={profile.education}
              />
              <Footer
                footer={profile.footer}
                email={profile.identity.email}
                social={profile.links.social}
                onNavigate={navigate}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
