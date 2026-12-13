import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// These URLs match the live site's www-to-apex and .html-to-clean-URL redirects.
export const searchOrigin = 'https://golden-wings-robyn.com';
const noindexPages = new Set(['404.html', 'flight-delay.html', 'galleria.html', 'glamazon.html']);
const canonicalAliases = new Set(['home.html']);
const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1];
const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const cleanInternalHref = href => {
  const match = href.match(/^(?:https?:\/\/(?:www\.)?golden-wings-robyn\.com)?(\/(?!\/)[^?#]*?)\.html([?#].*)?$/i);
  if (!match || match[1].startsWith('/assets/')) return href;
  const [, rawPath, suffix = ''] = match;
  const cleanPath = rawPath === '/index' || canonicalAliases.has(rawPath.slice(1) + '.html') ? '/' : rawPath;
  return cleanPath + suffix;
};

export function prepareSearch(output, pages) {
  const urls = [];
  const videoEntries = new Map();
  const excluded = [];
  for (const name of [...pages].sort()) {
    const path = join(output, name);
    let html = readFileSync(path, 'utf8');
    const canonical = searchOrigin + (name === 'index.html' || canonicalAliases.has(name)
      ? '/'
      : '/' + name.slice(0, -5).split('/').map(encodeURIComponent).join('/'));
    // Change only metadata in the generated package, leaving the Studio export untouched.
    html = html.replace(/<link\b[^>]*>/gi, tag => attribute(tag, 'rel')?.toLowerCase() === 'canonical' ? '' : tag);
    html = html.replace(/<meta\b[^>]*>/gi, tag => {
      if (attribute(tag, 'property')?.toLowerCase() === 'og:url') return '';
      if (noindexPages.has(name) && attribute(tag, 'name')?.toLowerCase() === 'robots') return '';
      return tag;
    });
    const additions = [`<link rel="canonical" href="${canonical}">`, `<meta property="og:url" content="${canonical}">`];
    if (noindexPages.has(name)) additions.push('<meta name="robots" content="noindex,follow">');
    if (!/<\/head\s*>/i.test(html)) throw new Error(`Missing head end tag in ${name}`);
    html = html.replace(/<\/head\s*>/i, additions.join('\n') + '\n</head>');
    html = html.replace(/<a\b[^>]*>/gi, tag =>
      tag.replace(/\bhref=(["'])([^"']*)\1/i, (full, quote, href) => `href=${quote}${cleanInternalHref(href)}${quote}`));
    // The same source can play inline elsewhere. Only the dedicated page gets a video entry.
    if (/^(watch-.+|trailer|mobile-trailer)\.html$/.test(name)) {
      const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
      const og = key => attribute(tags.find(t => attribute(t, 'property') === 'og:' + key) || '', 'content');
      const [title, description, thumbnail, media] = ['title', 'description', 'image', 'video'].map(og);
      const players = html.match(/<(?:video|iframe)\b[^>]*>/gi) || [];
      if (!title || !description || !thumbnail || !media || players.length !== 1 ||
          new URL(attribute(players[0], 'src'), searchOrigin).href !== media) {
        throw new Error('Watch page metadata and player must match: ' + name);
      }
      for (const url of [media, thumbnail]) {
        const asset = new URL(url);
        if (asset.origin === searchOrigin && !existsSync(join(output, asset.pathname))) {
          throw new Error('Missing watch page asset: ' + url);
        }
      }
      const location = players[0].startsWith('<video') ? 'content_loc' : 'player_loc';
      const fields = { thumbnail_loc: thumbnail, title, description, [location]: media };
      const xml = Object.entries(fields).map(([tag, value]) =>
        '      <video:' + tag + '>' + escapeXml(value) + '</video:' + tag + '>'
      ).join('\n');
      videoEntries.set(canonical, '\n    <video:video>\n' + xml + '\n    </video:video>\n  ');
    }
    writeFileSync(path, html);
    const noindex = [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) =>
      ['robots', 'googlebot'].includes(attribute(tag, 'name')?.toLowerCase()) && /\b(noindex|none)\b/i.test(attribute(tag, 'content') || ''));
    if (noindex) excluded.push(name);
    else if (!canonicalAliases.has(name)) urls.push(canonical);
  }
  urls.sort((a, b) => a === searchOrigin + '/' ? -1 : b === searchOrigin + '/' ? 1 : a.localeCompare(b));
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'
    + urls.map(url => `  <url><loc>${escapeXml(url)}</loc>${videoEntries.get(url) || ''}</url>`).join('\n') + '\n</urlset>\n';
  writeFileSync(join(output, 'sitemap.xml'), sitemap);
  const robotsPath = join(output, 'robots.txt');
  const robots = existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8').replace(/^Sitemap:.*$/gmi, '').trim() : 'User-agent: *\nAllow: /';
  writeFileSync(robotsPath, `${robots}\n\nSitemap: ${searchOrigin}/sitemap.xml\n`);
  return { origin: searchOrigin, videoPages: videoEntries.size, sitemapUrls: urls.length, excluded, urls };
}
