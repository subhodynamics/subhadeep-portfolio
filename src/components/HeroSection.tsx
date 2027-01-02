import { useState, type MouseEvent } from 'react';
import type { NavItem, ProfileData } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import { play, useSound } from '../utils/sound';
import type { ThemeMode } from '../utils/theme';
import { useCopyStatus } from '../utils/useCopyStatus';
import { AnimatedAvatar, type AvatarMood } from './AnimatedAvatar';
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  MailIcon,
  MoonIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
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
  const { soundEnabled, toggleSound } = useSound();
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('idle');

  const github = links.social.find((s) => s.id === 'github');
  const linkedin = links.social.find((s) => s.id === 'linkedin');
  const nameParts = identity.name.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');

  const handleCopyEmail = (e: MouseEvent<HTMLButtonElement>) => {
    const target = e.currentTarget;
    copy(
      identity.email,
      () => {
        setAvatarMood('wink');
        play('success', { el: target, emphasis: 'subtle' });
      },
      () => setAvatarMood('idle'),
      () => play('error', { el: target }),
    );
  };

  const handleThemeClick = (e: MouseEvent<HTMLButtonElement>) => {
    const nextCue = theme === 'dark' ? 'on' : 'off';
    onToggleTheme();
    play(nextCue, { el: e.currentTarget, emphasis: 'subtle' });
  };

  return (
    <header className="fly-hero" aria-label="Profile masthead">
      <div className="fly-hero__atmos" aria-hidden="true" />

      <div className="fly-hero__inner">
        <div className="fly-navbar">
          <a
            href="/#top"
            className="fly-wordmark"
            data-hear="tap"
            data-hear-emphasis="subtle"
            onClick={(e) => handleSpaLinkClick(e, '/#top', onNavigate)}
          >
            <span className="fly-wordmark__dot" aria-hidden="true" />
            <span>{identity.domain}</span>
          </a>

          <nav className="fly-desktop-nav" aria-label="Section index">
            {navigation.map((item) => {
              const current = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={current ? 'location' : undefined}
                  className={`fly-nav-item ${current ? 'is-active' : ''}`}
                  data-hear="select"
                  data-hear-emphasis="subtle"
                  onClick={(e) => handleSpaLinkClick(e, item.href, onNavigate)}
                >
                  <span>{item.label}</span>
                  <span className="fly-nav-item__glow" aria-hidden="true" />
                </a>
              );
            })}
          </nav>

          <div className="fly-navbar__controls">
            <button
              type="button"
              className={`fly-control-btn ${soundEnabled ? 'is-on' : ''}`}
              aria-pressed={soundEnabled}
              onClick={(e) => toggleSound(e.currentTarget)}
              aria-label={soundEnabled ? 'Turn UI sounds off' : 'Turn UI sounds on'}
              title={soundEnabled ? 'Sound on' : 'Sound off'}
            >
              {soundEnabled ? <VolumeOnIcon size={16} /> : <VolumeOffIcon size={16} />}
              <span className="fly-control-btn__label">{soundEnabled ? 'Sound on' : 'Sound'}</span>
            </button>

            <button
              type="button"
              className="fly-control-btn"
              onClick={handleThemeClick}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
              <span className="fly-control-btn__label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        <div className="fly-hero__stage">
          <div className="fly-hero__copy">
            <h1 className="fly-hero__name">
              {firstName}{' '}
              <span className="fly-hero__name-accent">
                {lastName}
                <svg
                  className="fly-hero__underline"
                  viewBox="0 0 220 14"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10.5C68 3.5 152 2.5 217 8.5"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <div className="fly-hero__status-row">
              <span className="fly-status-pill">
                <span className="fly-status-pill__dot" aria-hidden="true" />
                <span>{identity.currentRoleLine}</span>
              </span>
            </div>

            <p className="fly-hero__headline">{identity.headline}</p>
            <p className="fly-hero__lead">{identity.subheadline}</p>

            <div className="fly-hero__actions">
              <a
                href={`mailto:${identity.email}`}
                className="fly-btn fly-btn--primary group"
                data-hear="send"
                data-hear-emphasis="subtle"
                onPointerEnter={() => setAvatarMood('happy')}
                onPointerLeave={() => setAvatarMood('idle')}
              >
                <MailIcon size={17} />
                <span>Email me</span>
                <span className="fly-btn__arrows" aria-hidden="true">
                  <ChevronRightIcon size={14} />
                </span>
              </a>

              <button
                type="button"
                className={`fly-btn fly-btn--secondary ${copyStatus === 'copied' ? 'is-copied' : ''}`}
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
                {copyStatus === 'copied' ? <CheckIcon size={17} /> : <CopyIcon size={17} />}
                <span>{copyStatus === 'copied' ? 'Copied!' : 'Copy email'}</span>
              </button>

              <span className="sr-only" role="status" aria-live="polite">
                {copyStatus === 'copied'
                  ? 'Email address copied to clipboard.'
                  : copyStatus === 'error'
                    ? `Could not copy email automatically. Email is ${identity.email}.`
                    : ''}
              </span>
            </div>

            <div className="fly-hero__socials">
              {github && (
                <a
                  href={github.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fly-social-link"
                  data-hear="tap"
                  data-hear-emphasis="subtle"
                >
                  <span>GitHub</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              )}
              {linkedin && (
                <a
                  href={linkedin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fly-social-link"
                  data-hear="tap"
                  data-hear-emphasis="subtle"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              )}
            </div>
          </div>

          <div className="fly-hero__visual">
            <div className="fly-portrait-halo">
              <AnimatedAvatar name={identity.name} mood={avatarMood} />
              <div className="fly-portrait-caption">
                <span className="fly-portrait-caption__dot" aria-hidden="true" />
                <span>Click portrait to wink</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
