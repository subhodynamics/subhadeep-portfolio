import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { profile } from './data/profile';
import { updateDocumentSeo } from './data/seoHead';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FlagshipProjectSection } from './components/FlagshipProjectSection';
import { UtilitiesSection } from './components/UtilitiesSection';
import { StackSection } from './components/StackSection';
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
        <section className="nerdly-band">
          <div className="shell">
            <div className="nerdly-empty">
              <p>Could not load Nerdly right now. A recent deployment may require a refresh.</p>
              <button
                type="button"
                className="btn-pill-primary"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

type Theme = 'dark' | 'light';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem('sp-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function applyThemeToDom(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'light' ? '#F5F5F7' : '#000000');
  }
  try {
    window.localStorage.setItem('sp-theme', theme);
  } catch {
    // Ignore storage access errors
  }
}

export function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeId, setActiveId] = useState<string>('about');
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );
  const themeRef = useRef<Theme>(theme);
  const fallbackTimerRef = useRef<number | null>(null);

  themeRef.current = theme;

  const isNerdly = currentPath === '/nerdly' || currentPath.startsWith('/nerdly/');
  const articleSlug = currentPath.startsWith('/nerdly/')
    ? currentPath.slice('/nerdly/'.length)
    : undefined;

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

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
        title: `${profile.identity.name} — ${profile.identity.headline}`,
        description:
          'Backend and full-stack software engineer building financial data pipelines, Java and Spring Boot services, and fast web apps.',
        canonicalPath: '/',
        ogType: 'website',
        ogImagePath: '/og/default.png',
        ogImageAlt: `${profile.identity.name} — ${profile.identity.headline}`,
      });
    }
  }, [isNerdly]);

  const toggleTheme = useCallback(() => {
    const nextTheme: Theme = themeRef.current === 'dark' ? 'light' : 'dark';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    const startViewTransition = (
      document as Document & {
        startViewTransition?: (update: () => void) => unknown;
      }
    ).startViewTransition;

    if (startViewTransition) {
      startViewTransition.call(document, () => {
        flushSync(() => {
          setTheme(nextTheme);
        });
        applyThemeToDom(nextTheme);
      });
      return;
    }

    // Smooth CSS transition fallback when View Transitions API is unavailable
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
    }
    document.documentElement.classList.add('theme-transitioning');
    setTheme(nextTheme);
    fallbackTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
      fallbackTimerRef.current = null;
    }, 520);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key.toLowerCase() === 't') {
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTheme]);

  useEffect(() => {
    if (isNerdly) return;

    const sectionIds = profile.navigation
      .filter((item) => item.href.startsWith('/#'))
      .map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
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
            document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
          }, 40);
        });
      } else {
        window.history.replaceState({}, '', href);
        document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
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
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <TopNav
        monogram={profile.identity.monogram}
        domain={profile.identity.domain}
        email={profile.identity.email}
        items={profile.navigation}
        activeId={activeId}
        currentPath={currentPath}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />

      <main id="main-content" data-glisse-backdrop="">
        {isNerdly ? (
          <NerdlyErrorBoundary>
            <Suspense
              fallback={
                <section className="nerdly-band">
                  <div className="shell">
                    <p className="nerdly-loading" role="status">
                      Loading Nerdly…
                    </p>
                  </div>
                </section>
              }
            >
              <NerdlyPage slug={articleSlug} onNavigate={navigate} />
            </Suspense>
          </NerdlyErrorBoundary>
        ) : (
          <>
            <HeroSection identity={profile.identity} links={profile.links} />
            <AboutSection about={profile.about} proofPoints={profile.heroProofPoints} />
            <ExperienceSection experience={profile.experience} />
            <FlagshipProjectSection project={profile.flagshipProject} />
            <UtilitiesSection utilities={profile.utilities} />
            <StackSection stack={profile.stack} education={profile.education} />
          </>
        )}
      </main>

      <Footer
        footer={profile.footer}
        email={profile.identity.email}
        navigation={profile.navigation}
        onNavigate={navigate}
      />
    </>
  );
}

export default App;
