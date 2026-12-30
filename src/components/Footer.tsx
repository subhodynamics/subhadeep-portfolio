import type { ProfileData } from '../data/profile';
import { handleSpaLinkClick } from '../utils/navigation';
import { ArrowUpRightIcon } from './Icons';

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
    <footer className="zine-footer">
      <div className="zine-footer__inner">
        <div className="zine-footer__cta">
          <p className="zine-footer__title">
            Want to talk systems, databases, or backend roles?
          </p>
          <p className="zine-footer__sub">
            I work on financial data pipelines at TCS and write engineering notes on Nerdly. Write
            anytime.
          </p>
          <a
            href={`mailto:${email}`}
            className="zine-footer__email-btn"
            data-hear="send"
            data-hear-emphasis="subtle"
          >
            <span>{email}</span>
            <ArrowUpRightIcon size={20} />
          </a>
        </div>

        <div className="zine-footer__bar">
          <span className="zine-footer__brand">{footer.domain}</span>

          <nav className="zine-footer__links" aria-label="Footer links">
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
      </div>
    </footer>
  );
}
