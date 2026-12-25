import type { ProfileData } from '../data/profile';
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
    <footer className="site-footer">
      <span className="site-footer__brand">{footer.domain}</span>

      <nav className="site-footer__links" aria-label="Footer links">
        <a href={`mailto:${email}`}>{email}</a>
        {github && (
          <a href={github.href} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        )}
        {linkedin && (
          <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        )}
        <a
          href="/nerdly"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/nerdly');
          }}
        >
          Nerdly
        </a>
        <a
          href={footer.noteLinkHref}
          target="_blank"
          rel="noopener noreferrer"
          className="site-footer__ext"
        >
          <span>{footer.noteLinkLabel}</span>
          <ArrowUpRightIcon size={12} />
        </a>
      </nav>
    </footer>
  );
}
