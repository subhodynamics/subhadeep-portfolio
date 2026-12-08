import { useState } from 'react';
import type { HeroProofPoint, ProfileData, SocialLink } from '../data/profile';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from './Icons';
import { AnimatedAvatar, type AvatarMood } from './AnimatedAvatar';

interface HeroSectionProps {
  identity: ProfileData['identity'];
  links: ProfileData['links'];
  proofPoints: HeroProofPoint[];
}

function renderSocialIcon(id: SocialLink['id']) {
  if (id === 'github') return <GitHubIcon />;
  if (id === 'linkedin') return <LinkedInIcon />;
  return <MailIcon />;
}

export function HeroSection({ identity, links, proofPoints }: HeroSectionProps) {
  const [copied, setCopied] = useState(false);
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('idle');

  const resetAvatar = () => {
    setAvatarMood('idle');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      setAvatarMood('wink');
      window.setTimeout(() => {
        setCopied(false);
        resetAvatar();
      }, 1800);
    } catch {
      // Clipboard API unavailable; mailto link stays usable
    }
  };

  return (
    <section id="top" className="hero-wrap" aria-labelledby="hero-name">
      <div className="container">
        <div className="hero hero-animate">
          <div>
            <div className="hero__status">
              <span className="live-dot" aria-hidden="true" />
              <span>
                {identity.currentRoleLine} · {identity.location}
              </span>
            </div>

            <h1 id="hero-name" className="hero__name">
              {identity.name}
            </h1>
            <p className="hero__headline">{identity.headline}</p>
            <p className="hero__subheadline">{identity.subheadline}</p>

            <div className="hero__actions">
              <a
                href={links.featuredProject.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                onPointerEnter={() => {
                  setAvatarMood('happy');
                }}
                onPointerLeave={resetAvatar}
              >
                <span>{links.featuredProject.domain}</span>
                <ArrowUpRightIcon />
              </a>

              {links.social.map((item) => {
                if (item.id === 'email') {
                  return (
                    <div key={item.id} className="email-group">
                      <a
                        href={item.href}
                        className="btn-secondary"
                        onPointerEnter={() => {
                          setAvatarMood('curious');
                        }}
                        onPointerLeave={resetAvatar}
                      >
                        {renderSocialIcon(item.id)}
                        <span>{item.handle}</span>
                      </a>
                      <button
                        type="button"
                        className="email-copy-btn"
                        onClick={handleCopyEmail}
                        onPointerEnter={() => {
                          setAvatarMood('curious');
                        }}
                        onPointerLeave={() => {
                          if (!copied) resetAvatar();
                        }}
                        data-copied={copied ? 'true' : 'false'}
                        aria-label={copied ? 'Email copied to clipboard' : `Copy ${identity.email}`}
                        title={copied ? 'Copied' : `Copy ${identity.email}`}
                      >
                        {copied ? <CheckIcon /> : <CopyIcon />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="btn-secondary"
                    onPointerEnter={() => {
                      setAvatarMood('curious');
                    }}
                    onPointerLeave={resetAvatar}
                  >
                    {renderSocialIcon(item.id)}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          <AnimatedAvatar
            name={identity.name}
            mood={avatarMood}
          />
        </div>

        <div className="hero-outcomes" aria-label="Selected engineering outcomes">
          {proofPoints.map((point) => (
            <div key={point.label} className="hero-outcomes__item">
              <span className="hero-outcomes__val">{point.value}</span>
              <div>
                <p className="hero-outcomes__label">{point.label}</p>
                <p className="hero-outcomes__ctx">{point.context}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
