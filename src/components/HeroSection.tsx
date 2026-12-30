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
    <header className="zine-hero" aria-label="Profile masthead">
      <div className="zine-hero__topbar">
        <a
          href="/#top"
          className="zine-wordmark"
          data-hear="tap"
          data-hear-emphasis="subtle"
          onClick={(e) => handleSpaLinkClick(e, '/#top', onNavigate)}
        >
          <span className="zine-wordmark__dot" aria-hidden="true" />
          <span>{identity.domain}</span>
        </a>

        <nav className="zine-desktop-nav" aria-label="Section index">
          {navigation.map((item) => {
            const current = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={current ? 'location' : undefined}
                className={`zine-nav-pill ${current ? 'is-active' : ''}`}
                data-hear="select"
                data-hear-emphasis="subtle"
                onClick={(e) => handleSpaLinkClick(e, item.href, onNavigate)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="zine-hero__controls">
          <button
            type="button"
            className={`zine-theme-toggle zine-sound-toggle ${soundEnabled ? 'is-on' : ''}`}
            aria-pressed={soundEnabled}
            onClick={(e) => toggleSound(e.currentTarget)}
            aria-label={soundEnabled ? 'Turn UI sounds off' : 'Turn UI sounds on'}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
          >
            {soundEnabled ? <VolumeOnIcon size={17} /> : <VolumeOffIcon size={17} />}
            <span>{soundEnabled ? 'Sound on' : 'Sound'}</span>
          </button>

          <button
            type="button"
            className="zine-theme-toggle"
            onClick={handleThemeClick}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      <div className="zine-hero__stage">
        <div className="zine-hero__copy">
          <div className="zine-hero__badges">
            <span className="zine-badge zine-badge--mint">
              <span className="zine-badge__pulse" aria-hidden="true" />
              {identity.currentRoleLine}
            </span>
          </div>

          <h1 className="zine-hero__name">
            {identity.name.split(' ')[0]}
            <br />
            <span className="zine-hero__name-accent">
              {identity.name.split(' ').slice(1).join(' ')}
            </span>
          </h1>

          <p className="zine-hero__headline">{identity.headline}</p>
          <p className="zine-hero__lead">{identity.subheadline}</p>

          <div className="zine-hero__actions">
            <a
              href={`mailto:${identity.email}`}
              className="zine-btn zine-btn--primary"
              data-hear="send"
              data-hear-emphasis="subtle"
              onPointerEnter={() => setAvatarMood('happy')}
              onPointerLeave={() => setAvatarMood('idle')}
            >
              <MailIcon size={17} />
              <span>Email me</span>
            </a>

            <button
              type="button"
              className={`zine-btn zine-btn--secondary ${copyStatus === 'copied' ? 'is-copied' : ''}`}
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

          <div className="zine-hero__socials">
            {github && (
              <a
                href={github.href}
                target="_blank"
                rel="noopener noreferrer"
                className="zine-social-chip"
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
                className="zine-social-chip"
                data-hear="tap"
                data-hear-emphasis="subtle"
              >
                <span>LinkedIn</span>
                <ArrowUpRightIcon size={14} />
              </a>
            )}
          </div>
        </div>

        <div className="zine-hero__visual">
          <div className="zine-card-back zine-card-back--mint" aria-hidden="true" />
          <div className="zine-avatar-card">
            <div className="zine-avatar-card__frame">
              <AnimatedAvatar name={identity.name} mood={avatarMood} />
            </div>

            <div className="zine-avatar-card__foot">
              <span className="zine-avatar-card__caption">Click to wink</span>
              <span className="zine-avatar-card__dot" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
