import { useState } from 'react';
import type { NavItem, ProfileData } from '../data/profile';
import { AnimatedAvatar, type AvatarMood } from './AnimatedAvatar';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  MailIcon,
} from './Icons';

interface HeroSectionProps {
  identity: ProfileData['identity'];
  links: ProfileData['links'];
  navigation: NavItem[];
  activeId: string;
  onNavigate: (href: string) => void;
}

export function HeroSection({
  identity,
  links,
  navigation,
  activeId,
  onNavigate,
}: HeroSectionProps) {
  const [copied, setCopied] = useState(false);
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('idle');

  const github = links.social.find((s) => s.id === 'github');
  const linkedin = links.social.find((s) => s.id === 'linkedin');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      setAvatarMood('wink');
      window.setTimeout(() => {
        setCopied(false);
        setAvatarMood('idle');
      }, 1800);
    } catch {
      // Clipboard API unavailable; mailto link remains usable
    }
  };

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
                <span>{item.label}</span>
                {item.href === '/nerdly' && <ArrowUpRightIcon size={13} />}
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
              className="btn-tinted btn-icon-only"
              onClick={handleCopyEmail}
              onPointerEnter={() => setAvatarMood('curious')}
              onPointerLeave={() => {
                if (!copied) setAvatarMood('idle');
              }}
              aria-label={copied ? 'Email address copied' : `Copy ${identity.email}`}
              title={copied ? 'Copied' : `Copy ${identity.email}`}
            >
              {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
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
            <a
              href="/nerdly"
              className="text-link text-link--quiet rail__notes-mobile"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/nerdly');
              }}
            >
              <span>Nerdly</span>
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
