import type { NavItem, ProfileData } from '../data/profile';

interface FooterProps {
  footer: ProfileData['footer'];
  navigation: NavItem[];
}

export function Footer({ footer, navigation }: FooterProps) {
  return (
    <footer>
      <div className="container">
        <div className="site-footer">
          <div className="site-footer__left">
            <span className="site-footer__domain">{footer.domain}</span>
            <span>
              {footer.notePrefix}{' '}
              <a
                href={footer.noteLinkHref}
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer__onspot"
              >
                {footer.noteLinkLabel}
              </a>
            </span>
          </div>

          <nav className="site-footer__nav" aria-label="Footer navigation">
            {navigation.map((item) => (
              <a key={item.id} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
