import { useState } from 'react';
import { Button, Glass } from 'glisse';
import type { ProfileData, SocialLink } from '../data/profile';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from './Icons';
import { AnimatedAvatar, type AvatarMood } from './AnimatedAvatar';
import { HeroParallax, SplitHeading, useMagneticButton } from './Kinetic';

interface HeroSectionProps {
  identity: ProfileData['identity'];
  links: ProfileData['links'];
}

function renderSocialIcon(id: SocialLink['id']) {
  if (id === 'github') return <GitHubIcon />;
  if (id === 'linkedin') return <LinkedInIcon />;
  return <MailIcon />;
}

export function HeroSection({ identity, links }: HeroSectionProps) {
  const [copied, setCopied] = useState(false);
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('idle');
  const primaryMag = useMagneticButton<HTMLAnchorElement>();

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
    <section id="top" className="hero-band" aria-labelledby="hero-name">
      <div className="shell">
        <div className="hero-grid">
          <div>
            <Glass
              variant="regular"
              interactive
              className="hero-badge"
              style={{ borderRadius: 999 }}
            >
              <span className="live-dot" aria-hidden="true" />
              <span>
                {identity.currentRoleLine} · {identity.location}
              </span>
            </Glass>

            <SplitHeading
              as="h1"
              id="hero-name"
              className="hero-title"
              text={identity.name}
            />
            <p className="hero-role hero-enter hero-enter--1">{identity.headline}</p>
            <p className="hero-lead hero-enter hero-enter--2">{identity.subheadline}</p>

            <div className="hero-actions hero-enter hero-enter--3">
              <a
                ref={primaryMag.ref}
                href={links.featuredProject.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-primary btn-magnetic"
                onPointerMove={primaryMag.onPointerMove}
                onPointerEnter={() => setAvatarMood('happy')}
                onPointerLeave={() => {
                  primaryMag.onPointerLeave();
                  setAvatarMood('idle');
                }}
              >
                <span>{links.featuredProject.domain}</span>
                <ArrowUpRightIcon />
              </a>

              {links.social.map((item) => {
                if (item.id === 'email') {
                  return (
                    <div key={item.id} className="email-pill-group">
                      <a
                        href={item.href}
                        className="btn-pill-secondary"
                        onPointerEnter={() => setAvatarMood('curious')}
                        onPointerLeave={() => setAvatarMood('idle')}
                      >
                        {renderSocialIcon(item.id)}
                        <span>{item.handle}</span>
                      </a>
                      <Button
                        size="lg"
                        icon={copied ? <CheckIcon size={null} /> : <CopyIcon size={null} />}
                        tint={copied ? 'var(--signal-live)' : undefined}
                        onClick={handleCopyEmail}
                        onPointerEnter={() => setAvatarMood('curious')}
                        onPointerLeave={() => {
                          if (!copied) setAvatarMood('idle');
                        }}
                        aria-label={copied ? 'Email copied' : `Copy ${identity.email}`}
                        title={copied ? 'Email copied' : `Copy ${identity.email}`}
                      />
                    </div>
                  );
                }

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="btn-pill-secondary"
                    onPointerEnter={() => setAvatarMood('curious')}
                    onPointerLeave={() => setAvatarMood('idle')}
                  >
                    {renderSocialIcon(item.id)}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="hero-avatar-slot">
            <HeroParallax>
              <AnimatedAvatar name={identity.name} mood={avatarMood} />
            </HeroParallax>
          </div>
        </div>
      </div>
    </section>
  );
}
