import { useEffect, useState } from 'react';
import { profile } from './data/profile';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FlagshipProjectSection } from './components/FlagshipProjectSection';
import { UtilitiesSection } from './components/UtilitiesSection';
import { WritingSection } from './components/WritingSection';
import { StackSection } from './components/StackSection';
import { Footer } from './components/Footer';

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

export function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeId, setActiveId] = useState<string>('about');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#FAF9F6' : '#09090B');
    }
    try {
      window.localStorage.setItem('sp-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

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
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const sectionIds = profile.navigation.map((item) => item.id);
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
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <TopNav
        monogram={profile.identity.monogram}
        domain={profile.identity.domain}
        items={profile.navigation}
        activeId={activeId}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main id="main-content">
        <HeroSection
          identity={profile.identity}
          links={profile.links}
          proofPoints={profile.heroProofPoints}
        />
        <AboutSection
          about={profile.about}
          educationLine={profile.identity.educationLine}
          location={profile.identity.location}
        />
        <ExperienceSection experience={profile.experience} />
        <FlagshipProjectSection project={profile.flagshipProject} />
        <UtilitiesSection utilities={profile.utilities} />
        <WritingSection writing={profile.writing} />
        <StackSection stack={profile.stack} />
      </main>

      <Footer footer={profile.footer} navigation={profile.navigation} />
    </>
  );
}

export default App;
