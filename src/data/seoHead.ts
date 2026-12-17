const SITE_ORIGIN = 'https://www.subhadeep.in';

export interface DocumentSeoInput {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogImagePath: string;
  ogImageAlt: string;
}

function setMetaAttr(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function updateDocumentSeo(input: DocumentSeoInput) {
  const canonicalUrl = `${SITE_ORIGIN}${input.canonicalPath}`;
  const ogImageUrl = `${SITE_ORIGIN}${input.ogImagePath}`;

  document.title = input.title;

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute('href', canonicalUrl);
  }

  setMetaAttr('meta[name="description"]', 'name', 'description', input.description);
  setMetaAttr('meta[property="og:type"]', 'property', 'og:type', input.ogType);
  setMetaAttr('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaAttr('meta[property="og:title"]', 'property', 'og:title', input.title);
  setMetaAttr('meta[property="og:description"]', 'property', 'og:description', input.description);
  setMetaAttr('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  setMetaAttr('meta[property="og:image:alt"]', 'property', 'og:image:alt', input.ogImageAlt);
  setMetaAttr('meta[name="twitter:title"]', 'name', 'twitter:title', input.title);
  setMetaAttr('meta[name="twitter:description"]', 'name', 'twitter:description', input.description);
  setMetaAttr('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
  setMetaAttr('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', input.ogImageAlt);
}
