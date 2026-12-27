import { useState } from 'react';
import type { NavItem, ProfileData } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import type { ThemeMode } from '../utils/theme';
import { useCopyStatus } from '../utils/useCopyStatus';
import { AnimatedAvatar, type AvatarMood } from './AnimatedAvatar';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  MailIcon,
  MoonIcon,
  SunIcon,
} from './Icons';

interface HeroSectionProps {
  identity: ProfileData['identity'];
  links: ProfileData['links'];
  navigation: NavItem[];
  activeId: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

export function HeroSection({
  identity,
  links,
  navigation,
  activeId,
  theme,
  onToggleTheme,
  onNavigate,
}: HeroSectionProps) {
  const { status: copyStatus, copy } = useCopyStatus();
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('idle');

  const github = links.social.find((s) => s.id === 'github');
  const linkedin = links.social.find((s) => s.id === 'linkedin');

  const handleCopyEmail = () =>
    copy(
      identity.email,
      () => setAvatarMood('wink'),
      () => setAvatarMood('idle'),
    );

  return (
    <aside className="rail" aria-label="Profile and section index">
      <div className="rail__sticky">
        <div className="rail__identity">
          <AnimatedAvatar name={identity.name} mood={avatarMood} />

          <div className="rail__titles">
            <h1 className="rail__name">{identity.name}</h1>
            <p className="rail__role">{identity.currentRoleLine}</p>
            <p className="rail__sub">{identity.headline}</p>
          </div>
        </div>

        <p className="rail__lead-mobile">{identity.subheadline}</p>

        <nav className="rail__nav" aria-label="Section index">
          {navigation.map((item) => {
            const current = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={current ? 'location' : undefined}
                className={`rail__nav-link ${current ? 'is-active' : ''}`}
                onClick={(e) => handleSpaLinkClick(e, item.href, onNavigate)}
              >
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="rail__actions">
          <div className="rail__email-group">
            <a
              href={`mailto:${identity.email}`}
              className="btn-prominent"
              onPointerEnter={() => setAvatarMood('happy')}
              onPointerLeave={() => setAvatarMood('idle')}
            >
              <MailIcon size={15} />
              <span>Email me</span>
            </a>

            <button
              type="button"
              className={`btn-tinted btn-icon-only ${copyStatus === 'copied' ? 'is-copied' : ''}`}
              onClick={handleCopyEmail}
              onPointerEnter={() => setAvatarMood('curious')}
              onPointerLeave={() => {
                if (copyStatus === 'idle') setAvatarMood('idle');
              }}
              aria-label={
                copyStatus === 'copied'
                  ? 'Email address copied'
                  : copyStatus === 'error'
                    ? `Could not copy email automatically. Email is ${identity.email}`
                    : `Copy ${identity.email}`
              }
              title={copyStatus === 'copied' ? 'Copied' : `Copy ${identity.email}`}
            >
              {copyStatus === 'copied' ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
              {copyStatus === 'copied'
                ? 'Email address copied to clipboard.'
                : copyStatus === 'error'
                  ? `Could not copy email automatically. Email is ${identity.email}.`
                  : ''}
            </span>

            <button
              type="button"
              className="btn-tinted btn-icon-only"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            </button>
          </div>

          <div className="rail__links">
            {github && (
              <a
                href={github.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link text-link--quiet"
              >
                <span>GitHub</span>
                <ArrowUpRightIcon size={12} />
              </a>
            )}
            {linkedin && (
              <a
                href={linkedin.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link text-link--quiet"
              >
                <span>LinkedIn</span>
                <ArrowUpRightIcon size={12} />
              </a>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
