import type { NavItem } from '../data/profile';
import {
  ExperienceTabIcon,
  HomeTabIcon,
  NotesTabIcon,
  WorkTabIcon,
} from './Icons';

interface TopNavProps {
  items: NavItem[];
  activeId: string;
  currentPath: string;
  onNavigate: (href: string) => void;
}

function renderTabIcon(id: string) {
  if (id === 'work') return <WorkTabIcon />;
  if (id === 'experience') return <ExperienceTabIcon />;
  if (id === 'nerdly') return <NotesTabIcon />;
  return <HomeTabIcon />;
}

export function TopNav({
  items,
  activeId,
  currentPath,
  onNavigate,
}: TopNavProps) {
  const isNerdly = currentPath === '/nerdly' || currentPath.startsWith('/nerdly/');

  const isCurrent = (item: NavItem) => {
    if (item.href === '/nerdly') return isNerdly;
    if (isNerdly) return false;
    return activeId === item.id;
  };

  return (
    <nav
      className={`floating-nav ${isNerdly ? 'floating-nav--nerdly' : ''}`}
      aria-label="Primary navigation"
    >
      <div className="floating-nav__pill">
        {items.map((item) => {
          const current = isCurrent(item);
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={current ? 'page' : undefined}
              className={`floating-nav__item ${current ? 'is-active' : ''}`}
              onClick={(e) => {
                if (
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey ||
                  e.altKey ||
                  e.button !== 0
                ) {
                  return;
                }
                e.preventDefault();
                onNavigate(item.href);
              }}
            >
              <span className="floating-nav__icon">{renderTabIcon(item.id)}</span>
              <span className="floating-nav__label">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
