import { useEffect } from 'react';

const DEFAULT_TITLE = 'FrameCraft Studio';
const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, '');

function ensureTag(selector, create) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  return el;
}

const metaByName = (name) =>
  ensureTag(`meta[name="${name}"]`, () => {
    const el = document.createElement('meta');
    el.setAttribute('name', name);
    return el;
  });

const metaByProperty = (property) =>
  ensureTag(`meta[property="${property}"]`, () => {
    const el = document.createElement('meta');
    el.setAttribute('property', property);
    return el;
  });

const canonicalLink = () =>
  ensureTag('link[rel="canonical"]', () => {
    const el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    return el;
  });

// Per-page head management for the SPA: title, description, canonical, Open Graph/Twitter and optional noindex.
// Previous values are restored on unmount. Note: crawlers that do not run JavaScript will not see these tags.
export function useSeo({ title, description, image, noindex = false } = {}) {
  useEffect(() => {
    const finalTitle = title || DEFAULT_TITLE;
    const origin = SITE_URL || window.location.origin;
    const url = `${origin}${window.location.pathname}`;

    const entries = [
      [metaByName('description'), 'content', description],
      [metaByProperty('og:title'), 'content', finalTitle],
      [metaByProperty('og:description'), 'content', description],
      [metaByProperty('og:type'), 'content', 'website'],
      [metaByProperty('og:url'), 'content', noindex ? null : url],
      [metaByProperty('og:image'), 'content', image],
      [metaByName('twitter:card'), 'content', image ? 'summary_large_image' : 'summary'],
      [metaByName('robots'), 'content', noindex ? 'noindex, nofollow' : null],
      [canonicalLink(), 'href', noindex ? null : url],
    ];

    const previousTitle = document.title;
    document.title = finalTitle;
    const previous = entries.map(([el, attr]) => el.getAttribute(attr));
    entries.forEach(([el, attr, value]) => {
      if (value) el.setAttribute(attr, value);
    });

    return () => {
      document.title = previousTitle;
      entries.forEach(([el, attr], index) => {
        if (previous[index] === null) el.removeAttribute(attr);
        else el.setAttribute(attr, previous[index]);
      });
    };
  }, [title, description, image, noindex]);
}
