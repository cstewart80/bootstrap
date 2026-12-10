import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// These URLs match the live site's www-to-apex and .html-to-clean-URL redirects.
export const searchOrigin = 'https://golden-wings-robyn.com';
const errorPages = new Set(['404.html', 'flight-delay.html']);
const canonicalAliases = new Set(['home.html']);
const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1];
const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function prepareSearch(output, pages) {
  const urls = [];
  const excluded = [];
  for (const name of [...pages].sort()) {
    const path = join(output, name);
    let html = readFileSync(path, 'utf8');
    const canonical = searchOrigin + (name === 'index.html' || canonicalAliases.has(name)
      ? '/'
      : '/' + encodeURIComponent(name.slice(0, -5)));
    // Change only metadata in the generated package, leaving the Studio export untouched.
    html = html.replace(/<link\b[^>]*>/gi, tag => attribute(tag, 'rel')?.toLowerCase() === 'canonical' ? '' : tag);
    html = html.replace(/<meta\b[^>]*>/gi, tag => attribute(tag, 'property')?.toLowerCase() === 'og:url' ? '' : tag);
    const additions = [`<link rel="canonical" href="${canonical}">`, `<meta property="og:url" content="${canonical}">`];
    if (errorPages.has(name)) additions.push('<meta name="robots" content="noindex,follow">');
    if (!/<\/head\s*>/i.test(html)) throw new Error(`Missing head end tag in ${name}`);
    html = html.replace(/<\/head\s*>/i, additions.join('\n') + '\n</head>');
    writeFileSync(path, html);
    const noindex = [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) =>
      ['robots', 'googlebot'].includes(attribute(tag, 'name')?.toLowerCase()) && /\b(noindex|none)\b/i.test(attribute(tag, 'content') || ''));
    if (noindex) excluded.push(name);
    else if (!canonicalAliases.has(name)) urls.push(canonical);
  }
  urls.sort((a, b) => a === searchOrigin + '/' ? -1 : b === searchOrigin + '/' ? 1 : a.localeCompare(b));
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(url => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n') + '\n</urlset>\n';
  writeFileSync(join(output, 'sitemap.xml'), sitemap);
  const robotsPath = join(output, 'robots.txt');
  const robots = existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8').replace(/^Sitemap:.*$/gmi, '').trim() : 'User-agent: *\nAllow: /';
  writeFileSync(robotsPath, `${robots}\n\nSitemap: ${searchOrigin}/sitemap.xml\n`);
  return { origin: searchOrigin, sitemapUrls: urls.length, excluded, urls };
}
