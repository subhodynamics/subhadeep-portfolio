import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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

interface PillRect {
  left: number;
  width: number;
  visible: boolean;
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
  const [activePill, setActivePill] = useState<PillRect>({ left: 0, width: 0, visible: false });
  const [hoverPill, setHoverPill] = useState<PillRect>({ left: 0, width: 0, visible: false });
  const [wobbleCycle, setWobbleCycle] = useState(0);
  const [pressedId, setPressedId] = useState<string | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const prevActiveKeyRef = useRef<string>('');

  const isCurrentItem = useCallback(
    (item: NavItem) => {
      if (item.href === '/nerdly') {
        return currentPath.startsWith('/nerdly');
      }
      return !currentPath.startsWith('/nerdly') && activeId === item.id;
    },
    [activeId, currentPath],
  );

  const currentNavId = items.find((item) => isCurrentItem(item))?.id ?? '';

  const measureLink = useCallback((id: string): PillRect => {
    const navEl = navRef.current;
    const linkEl = linkRefs.current[id];
    if (!navEl || !linkEl || navEl.offsetParent === null) {
      return { left: 0, width: 0, visible: false };
    }
    return {
      left: linkEl.offsetLeft,
      width: linkEl.offsetWidth,
      visible: linkEl.offsetWidth > 0,
    };
  }, []);

  useLayoutEffect(() => {
    const next = currentNavId ? measureLink(currentNavId) : { left: 0, width: 0, visible: false };
    setActivePill(next);

    if (prevActiveKeyRef.current && prevActiveKeyRef.current !== currentNavId && next.visible) {
      setWobbleCycle((c) => c + 1);
    }
    prevActiveKeyRef.current = currentNavId;
  }, [currentNavId, measureLink]);

  useEffect(() => {
    const updatePosition = () => {
      if (!currentNavId) return;
      setActivePill(measureLink(currentNavId));
    };

    window.addEventListener('resize', updatePosition);
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && navRef.current) {
      ro = new ResizeObserver(updatePosition);
      ro.observe(navRef.current);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(updatePosition).catch(() => {});
    }

    return () => {
      window.removeEventListener('resize', updatePosition);
      ro?.disconnect();
    };
  }, [currentNavId, measureLink]);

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

            <Glass variant="regular" interactive className="nav-glass-pill">
              <nav
                ref={navRef}
                className="nav-links"
                aria-label="Primary navigation"
                onPointerLeave={() => {
                  setHoverPill((prev) => ({ ...prev, visible: false }));
                  setPressedId(null);
                }}
              >
                <span
                  aria-hidden="true"
                  className={`nav-jelly-hover ${hoverPill.visible ? 'is-visible' : ''}`}
                  style={{
                    width: `${hoverPill.width}px`,
                    transform: `translate3d(${hoverPill.left}px, 0, 0)`,
                  }}
                />

                <span
                  aria-hidden="true"
                  className={`nav-jelly-active ${activePill.visible ? 'is-visible' : ''} ${
                    pressedId === currentNavId ? 'is-pressed' : ''
                  }`}
                  style={{
                    width: `${activePill.width}px`,
                    transform: `translate3d(${activePill.left}px, 0, 0)`,
                  }}
                >
                  <span key={wobbleCycle} className="nav-jelly-active__blob" />
                </span>

                {items.map((item) => {
                  const active = isCurrentItem(item);
                  return (
                    <a
                      key={item.id}
                      ref={(el) => {
                        linkRefs.current[item.id] = el;
                      }}
                      href={item.href}
                      aria-current={active ? 'true' : undefined}
                      onPointerEnter={() => setHoverPill(measureLink(item.id))}
                      onPointerDown={() => setPressedId(item.id)}
                      onPointerUp={() => setPressedId(null)}
                      onPointerCancel={() => setPressedId(null)}
                      onFocus={() => setHoverPill(measureLink(item.id))}
                      onBlur={() => setHoverPill((prev) => ({ ...prev, visible: false }))}
                      onClick={(e) => {
                        e.preventDefault();
                        setPressedId(null);
                        onNavigate(item.href);
                      }}
                    >
                      {item.label}
                    </a>
                  );
                })}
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
