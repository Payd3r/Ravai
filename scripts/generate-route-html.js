import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { render, seoRoutes, getSEO, origin, structuredData } from '../.seo-build/entry-server.js';
const dist = resolve('dist');
const base = readFileSync(resolve(dist, 'index.html'), 'utf8');
const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
for (const path of [...seoRoutes.map(route => route.path), '/404']) {
  const route = getSEO(path);
  const replacements = { description: route.description, robots: route.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large', 'og:title': route.title, 'og:description': route.description, 'og:url': `${origin}${path}`, 'og:image': `${origin}${route.image ?? '/icon-512x512.png'}`, 'twitter:title': route.title, 'twitter:description': route.description, 'twitter:image': `${origin}${route.image ?? '/icon-512x512.png'}` };
  let html = base.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(route.title)}</title>`).replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${origin}${path}" />`);
  for (const [key, value] of Object.entries(replacements)) html = html.replace(new RegExp(`<meta (?:name|property)="${key}"[^>]*>`), match => match.replace(/content="[^"]*"/, `content="${escape(value)}"`));
  if (path.startsWith('/projects/')) {
    for (const css of readdirSync(resolve(dist, 'assets')).filter(file => file.startsWith('ProjectDetail-') && file.endsWith('.css'))) html = html.replace('</head>', `<link rel="stylesheet" href="/assets/${css}" />\n</head>`);
  }
  const content = await render(path);
  html = html.replace('</head>', `<script id="seo-schema" type="application/ld+json">${JSON.stringify(structuredData(path)).replace(/</g, '\\u003c')}</script>\n</head>`).replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
  const output = resolve(dist, path === '/404' ? '404.html' : path === '/' ? 'index.html' : `${path.slice(1)}/index.html`);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html);
}
writeFileSync(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${seoRoutes.filter(route => !route.noindex).map(route => `  <url><loc>${origin}${route.path}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Prerendered ${seoRoutes.length} routes and a 404 page; generated sitemap.`);
