import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSEO, origin, structuredData } from '../seo';
export default function SEO() {
  const { pathname } = useLocation();
  useEffect(() => {
    const route = getSEO(pathname);
    document.title = route.title;
    const meta = (key: string, content: string, property = false) => {
      const attribute = property ? 'property' : 'name';
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.append(element); }
      element.content = content;
    };
    meta('description', route.description);
    meta('robots', 'noindex' in route && route.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    for (const prefix of ['og', 'twitter']) {
      meta(`${prefix}:title`, route.title, prefix === 'og');
      meta(`${prefix}:description`, route.description, prefix === 'og');
      meta(`${prefix}:image`, `${origin}${'image' in route ? route.image : '/icon-512x512.png'}`, prefix === 'og');
    }
    meta('og:url', `${origin}${route.path}`, true);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${origin}${route.path}`;
    let schema = document.getElementById('seo-schema');
    if (!schema) { schema = document.createElement('script'); schema.id = 'seo-schema'; schema.setAttribute('type', 'application/ld+json'); document.head.append(schema); }
    schema.textContent = JSON.stringify(structuredData(pathname));
  }, [pathname]);
  return null;
}
