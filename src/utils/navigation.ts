import type { MouseEvent } from 'react';

export function handleSpaLinkClick(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate: (target: string) => void,
) {
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }
  event.preventDefault();
  onNavigate(href);
}
