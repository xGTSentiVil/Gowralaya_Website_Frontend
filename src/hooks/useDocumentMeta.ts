import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getRouteMeta } from '../lib/seo';

/**
 * Keeps <title>, meta and JSON-LD correct as the visitor navigates.
 *
 * The prerendered HTML already carries the right tags for the entry URL — this
 * only takes over for client-side route changes, so the head never goes stale
 * (which matters for anything that reads the DOM after load, and for the
 * browser's own history/share UI).
 */
export function useDocumentMeta(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = getRouteMeta(pathname);

    document.title = meta.title;

    const set = (selector: string, attr: string, value: string) => {
      let el = document.head.querySelector<HTMLElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        // Rebuild the identifying attribute from the selector we were given.
        const m = selector.match(/\[(name|property)="([^"]+)"\]/);
        if (m) el.setAttribute(m[1], m[2]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    set('meta[name="description"]', 'content', meta.description);
    set('meta[name="keywords"]', 'content', meta.keywords ?? '');
    set('meta[property="og:title"]', 'content', meta.title);
    set('meta[property="og:description"]', 'content', meta.description);
    set('meta[property="og:url"]', 'content', meta.canonical);
    set('meta[property="og:image"]', 'content', meta.image);
    set('meta[property="og:image:alt"]', 'content', meta.imageAlt);
    set('meta[property="og:type"]', 'content', meta.ogType);
    set('meta[name="twitter:title"]', 'content', meta.title);
    set('meta[name="twitter:description"]', 'content', meta.description);
    set('meta[name="twitter:image"]', 'content', meta.image);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = meta.canonical;

    // Replace the route's structured data.
    document.head.querySelectorAll('script[data-seo-schema]').forEach((n) => n.remove());
    for (const block of meta.schema) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-schema', '');
      script.textContent = JSON.stringify(block);
      document.head.appendChild(script);
    }
  }, [pathname]);
}
