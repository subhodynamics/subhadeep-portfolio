import type { NavItem, ProfileData } from '../data/profile';
import { ArrowUpRightIcon, MailIcon } from './Icons';
import { ScrollReveal, ScrollScrubStatement } from './Kinetic';

interface FooterProps {
  footer: ProfileData['footer'];
  email: string;
  navigation: NavItem[];
  onNavigate: (href: string) => void;
}

export function Footer({ footer, email, navigation, onNavigate }: FooterProps) {
  return (
    <footer className="closing-band">
      <div className="shell">
        <div className="closing-cta">
          <ScrollScrubStatement
            as="h2"
            className="closing-cta__title"
            text="Let's build resilient systems."
          />

          <ScrollReveal className="case-actions" delayMs={80}>
            <a href={`mailto:${email}`} className="btn-pill-primary">
              <MailIcon />
              <span>{email}</span>
            </a>
            <a
              href={footer.noteLinkHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-secondary"
            >
              <span>{footer.noteLinkLabel}</span>
              <ArrowUpRightIcon />
            </a>
          </ScrollReveal>
        </div>

        <div className="footer-row">
          <div>
            <span className="footer-row__brand">{footer.domain}</span> · {footer.notePrefix}{' '}
            <a
              href={footer.noteLinkHref}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-row__link"
            >
              {footer.noteLinkLabel}
            </a>
          </div>

          <nav className="footer-row__nav" aria-label="Footer navigation">
            {navigation.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
