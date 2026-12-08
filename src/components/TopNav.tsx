import { useState } from 'react';
import type { NavItem } from '../data/profile';
import { MoonIcon, SunIcon } from './Icons';

interface TopNavProps {
  monogram: string;
  domain: string;
  items: NavItem[];
  activeId: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function TopNav({
  monogram,
  domain,
  items,
  activeId,
  theme,
  onToggleTheme,
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="container">
        <div className="topbar__inner">
          <a href="#top" className="brand-mark" onClick={() => setMenuOpen(false)}>
            <span className="monogram" aria-hidden="true">
              {monogram}
            </span>
            <span className="brand-mark__domain">{domain}</span>
          </a>

          <nav className="topbar__nav" aria-label="Primary navigation">
            {items.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="topbar__link"
                aria-current={activeId === item.id ? 'true' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="topbar__actions">
            <button
              type="button"
              className="theme-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Toggle theme (shortcut: T)`}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              <span className="theme-btn__label">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            <button
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="mobile-drawer"
          >
            {items.map((item) => (
              <a
                key={item.id}
                href={item.href}
                aria-current={activeId === item.id ? 'true' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
