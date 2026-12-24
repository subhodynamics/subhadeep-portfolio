import {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
} from 'react';
import { Button, Glass, Sheet, Switch, TabBar } from 'glisse';
import type { NavItem } from '../data/profile';
import { ChevronRightIcon, MenuIcon, MoonIcon, SunIcon } from './Icons';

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
  const lastNavRef = useRef<{ href: string; at: number }>({ href: '', at: 0 });

  const triggerNavigate = useCallback(
    (href: string) => {
      const now = performance.now();
      if (lastNavRef.current.href === href && now - lastNavRef.current.at < 120) {
        return;
      }
      lastNavRef.current = { href, at: now };
      onNavigate(href);
    },
    [onNavigate],
  );

  const isCurrentItem = useCallback(
    (item: NavItem) => {
      if (item.href === '/nerdly') {
        return currentPath.startsWith('/nerdly');
      }
      return !currentPath.startsWith('/nerdly') && activeId === item.id;
    },
    [activeId, currentPath],
  );

  const currentNavId = items.find((item) => isCurrentItem(item))?.id ?? items[0]?.id ?? '';

  const TabNavLink = useMemo(
    () =>
      forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(
        function TabNavLink({ href = '/', onClick, ...props }, ref) {
          return (
            <a
              ref={ref}
              href={href}
              onClick={(e) => {
                onClick?.(e);
                if (
                  e.defaultPrevented ||
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey ||
                  e.altKey ||
                  e.button !== 0
                ) {
                  return;
                }
                e.preventDefault();
                triggerNavigate(href);
              }}
              {...props}
            />
          );
        },
      ),
    [triggerNavigate],
  );

  const tabItems = useMemo(
    () =>
      items.map((item) => ({
        value: item.id,
        label: item.label,
        href: item.href,
      })),
    [items],
  );

  return (
    <>
      <header className="site-nav">
        <div className="shell">
          <div className="site-nav__inner">
            <Glass
              variant="regular"
              interactive
              className="nav-brand-glass"
              style={{ borderRadius: 999 }}
            >
              <a
                href="/"
                className="nav-brand"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  setMenuOpen(false);
                  triggerNavigate('/');
                }}
              >
                <span className="nav-brand__mark" aria-hidden="true">
                  {monogram}
                </span>
                <span>{domain}</span>
              </a>
            </Glass>

            <div className="nav-tabbar-wrap">
              <TabBar
                aria-label="Primary navigation"
                items={tabItems}
                value={currentNavId}
                link={TabNavLink}
                onValueChange={(value) => {
                  const target = items.find((item) => item.id === value);
                  if (target) {
                    triggerNavigate(target.href);
                  }
                }}
              />
            </div>

            <div className="nav-actions">
              <a href={`mailto:${email}`} className="nav-cta">
                <span>{email}</span>
              </a>

              <Button
                size="lg"
                icon={theme === 'dark' ? <SunIcon size={null} /> : <MoonIcon size={null} />}
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                title="Toggle appearance (shortcut: T)"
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
        <nav aria-label="Mobile navigation" className="sheet-nav-group">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={isCurrentItem(item) ? 'true' : undefined}
              className="sheet-nav__link"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                setMenuOpen(false);
                triggerNavigate(item.href);
              }}
            >
              <span>{item.label}</span>
              <span className="sheet-nav__meta">
                <span className="sheet-nav__hint" aria-hidden="true">
                  {item.href}
                </span>
                <ChevronRightIcon size={15} className="sheet-nav__chevron" />
              </span>
            </a>
          ))}
        </nav>

        <div className="sheet-footer">
          <div className="sheet-settings-group">
            <div className="sheet-theme-row">
              <span className="sheet-theme-row__label">Light appearance</span>
              <Switch
                aria-label="Toggle light appearance"
                checked={theme === 'light'}
                onCheckedChange={() => onToggleTheme()}
              />
            </div>
          </div>

          <a href={`mailto:${email}`} className="btn-pill-primary" style={{ width: '100%' }}>
            <span>{email}</span>
          </a>
        </div>
      </Sheet>
    </>
  );
}
