import type { ProfileData } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import { ArrowUpRightIcon, ChevronRightIcon } from './Icons';

interface FooterProps {
  footer: ProfileData['footer'];
  email: string;
  social: ProfileData['links']['social'];
  onNavigate: (href: string) => void;
}

export function Footer({ footer, email, social, onNavigate }: FooterProps) {
  const github = social.find((s) => s.id === 'github');
  const linkedin = social.find((s) => s.id === 'linkedin');

  return (
    <>
      <section className="fly-horizon" aria-label="Contact call to action">
        <div className="fly-horizon__inner">
          <h2 className="fly-horizon__title">
            Want to talk systems, databases, or backend roles?
          </h2>
          <p className="fly-horizon__sub">
            I build backend services at TCS and write engineering notes on Nerdly. Write
            anytime.
          </p>
          <div className="fly-horizon__actions">
            <a
              href={`mailto:${email}`}
              className="fly-btn fly-btn--primary fly-btn--lg group"
              data-hear="send"
              data-hear-emphasis="subtle"
            >
              <span>{email}</span>
              <span className="fly-btn__arrows" aria-hidden="true">
                <ChevronRightIcon size={15} />
              </span>
            </a>
          </div>
        </div>
      </section>

      <footer className="fly-footer">
        <div className="fly-footer__inner">
          <span className="fly-footer__brand">{footer.domain}</span>

          <nav className="fly-footer__links" aria-label="Footer links">
            {github && (
              <a
                href={github.href}
                target="_blank"
                rel="noopener noreferrer"
                data-hear="tap"
                data-hear-emphasis="subtle"
              >
                GitHub
              </a>
            )}
            {linkedin && (
              <a
                href={linkedin.href}
                target="_blank"
                rel="noopener noreferrer"
                data-hear="tap"
                data-hear-emphasis="subtle"
              >
                LinkedIn
              </a>
            )}
            <a
              href="/nerdly"
              data-hear="navigate"
              data-hear-emphasis="subtle"
              onClick={(e) => handleSpaLinkClick(e, '/nerdly', onNavigate)}
            >
              Nerdly
            </a>
            <a
              href={footer.noteLinkHref}
              target="_blank"
              rel="noopener noreferrer"
              data-hear="tap"
              data-hear-emphasis="subtle"
            >
              <span>{footer.noteLinkLabel}</span>
              <ArrowUpRightIcon size={13} />
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
