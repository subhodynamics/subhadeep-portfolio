import { useState } from 'react';
import { Button, Glass, Sheet, Switch } from 'glisse';
import type { NavItem } from '../data/profile';
import { MenuIcon, MoonIcon, SunIcon } from './Icons';

interface TopNavProps {
  monogram: string;
  domain: string;
  email: string;
  items: NavItem[];
  activeId: string;
  currentPath: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

export function TopNav({
  monogram,
  domain,
  email,
  items,
  activeId,
  currentPath,
  theme,
  onToggleTheme,
  onNavigate,
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isCurrentItem = (item: NavItem) => {
    if (item.href === '/nerdly') {
      return currentPath.startsWith('/nerdly');
    }
    return !currentPath.startsWith('/nerdly') && activeId === item.id;
  };

  return (
    <>
      <header className="site-nav" data-glisse-refraction="off">
        <div className="shell">
          <div className="site-nav__inner">
          <a
            href="/"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              onNavigate('/');
            }}
          >
            <span className="nav-brand__mark" aria-hidden="true">
              {monogram}
            </span>
            <span>{domain}</span>
          </a>

          <Glass variant="regular" className="nav-glass-pill">
            <nav className="nav-links" aria-label="Primary navigation">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isCurrentItem(item) ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </Glass>

          <div className="nav-actions">
            <a href={`mailto:${email}`} className="nav-cta">
              <span>{email}</span>
            </a>

            <Button
              size="lg"
              icon={theme === 'dark' ? <SunIcon size={null} /> : <MoonIcon size={null} />}
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Toggle theme (shortcut: T)"
            />

            <span className="nav-mobile-trigger">
              <Button
                size="lg"
                icon={<MenuIcon size={null} />}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              />
            </span>
          </div>
          </div>
        </div>
      </header>

      <Sheet
        open={menuOpen}
        onOpenChange={setMenuOpen}
        title={domain}
        closeButton
        data-glisse-refraction="off"
        className="mobile-sheet"
      >
        <nav aria-label="Mobile navigation" className="sheet-nav">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={isCurrentItem(item) ? 'true' : undefined}
              className="sheet-nav__link"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                onNavigate(item.href);
              }}
            >
              <span>{item.label}</span>
              <span className="sheet-nav__hint" aria-hidden="true">
                {item.href}
              </span>
            </a>
          ))}
        </nav>

        <div className="sheet-footer">
          <div className="sheet-theme-row">
            <span className="sheet-theme-row__label">Light theme</span>
            <Switch
              aria-label="Toggle light theme"
              checked={theme === 'light'}
              onCheckedChange={() => onToggleTheme()}
            />
          </div>

          <a href={`mailto:${email}`} className="btn-pill-primary" style={{ width: '100%' }}>
            <span>{email}</span>
          </a>
        </div>
      </Sheet>
    </>
  );
}
