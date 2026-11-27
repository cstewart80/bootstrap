// Carries the SEO the original site had onto the pages in index.html/, reading the original from the crawl.
// Safe to run again after every Bootstrap Studio export (the conform script leaves heads alone; this fills them).
// Usage:  node handoff/migrate-seo.mjs [--dry-run] [--site <folder>]
//
// Per page: canonical (clean address), og:title, og:description, og:site_name, og:url, og:type, twitter:title,
// twitter:description, a page-specific share image, article dates and author on posts, structured data,
// the Google Analytics tag the original carried, and the six social profile links in the footer.
// Journey posts take their title and description from the original post. Top-level pages keep their current
// title and description (they were rewritten for the Stewardess to Sky Queen name) and gain the missing tags.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const dry = process.argv.includes('--dry-run');
const siteArg = process.argv.indexOf('--site');
const SITE = siteArg > -1 ? process.argv[siteArg + 1] : join(ROOT, 'index.html');
const RAW = join(ROOT, 'site-archive-raw');
const CRAWL = join(RAW, 'www.golden-wings-robyn.com');
const ORIGIN = 'https://golden-wings-robyn.com';
const GA_ID = 'G-L8LT5FCEL3';
const SITE_NAME = 'Golden Wings';
const SOCIAL = [
  ['YouTube', 'https://www.youtube.com/@GoldReelsUSA'],
  ['Facebook', 'https://www.facebook.com/goldenwingsdoc'],
  ['Instagram', 'https://instagram.com/calebmills99'],
  ['Caleb on Facebook', 'https://facebook.com/calebmills99'],
  ['X', 'https://www.x.com/calebmills99'],
  ['Bluesky', 'https://bsky.app/profile/golden-wings-robyn.com'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s) => String(s || '').replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const metaOf = (html, attr, name) => { const m = html.match(new RegExp(`<meta\\s+${attr}="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+content="([^"]*)"`, 'i')) || html.match(new RegExp(`<meta\\s+content="([^"]*)"\\s+${attr}="${name}"`, 'i')); return m ? unesc(m[1]) : ''; };
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

// original page for each post: /indie-doc-journey/<slug>  ->  journey-<slug>.html
const postDirs = existsSync(join(CRAWL, 'indie-doc-journey')) ? readdirSync(join(CRAWL, 'indie-doc-journey'), { withFileTypes: true }).filter((e) => e.isDirectory() && !['tag', 'category'].includes(e.name)) : [];
const originalFor = (page) => {
  if (!page.startsWith('journey-')) return null;
  const slug = page.slice('journey-'.length, -'.html'.length);
  const dir = postDirs.find((e) => e.name === slug) || postDirs.find((e) => e.name.startsWith(slug));
  if (!dir) return null;
  return walk(join(CRAWL, 'indie-doc-journey', dir.name)).find((f) => f.endsWith('index.html')) || null;
};
const crawlImages = existsSync(join(RAW, 'images.squarespace-cdn.com')) ? walk(join(RAW, 'images.squarespace-cdn.com')) : [];
const findImage = (url) => {
  if (!url) return null;
  const name = decodeURIComponent(url.split('?')[0].split('/').pop()).replace(/ /g, '+');
  if (!name) return null;
  const stem = name.replace(/\.[^.]+$/, ''), ext = extname(name).toLowerCase();
  const hits = crawlImages.filter((f) => { const b = f.split(/[\\/]/).pop(); return b.startsWith(stem + '__format=') && b.toLowerCase().endsWith(ext) || b === name; });
  if (!hits.length) return null;
  const width = (f) => +(f.match(/__format=(\d+)w/) || [0, 0])[1];
  const good = hits.filter((f) => width(f) >= 1000 && width(f) <= 1500).sort((a, b) => width(b) - width(a))[0];
  return good || hits.sort((a, b) => width(b) - width(a))[0];
};

const pages = readdirSync(SITE).filter((f) => f.endsWith('.html') && !/^index-\d|^404\.html$/.test(f)).sort();
const report = []; let changed = 0; const sitemap = [];
for (const page of pages) {
  const file = join(SITE, page); const before = readFileSync(file, 'utf8'); let html = before;
  if (/http-equiv="refresh"/i.test(html) && !/<main/i.test(html)) continue;
  const nl = html.includes('\r\n') ? '\r\n' : '\n';
  const clean = page === 'index.html' ? '/' : '/' + page.replace(/\.html$/, '');
  const url = ORIGIN + clean;
  const cur = { title: unesc((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]), description: metaOf(html, 'name', 'description'), image: metaOf(html, 'property', 'og:image') };
  const oFile = originalFor(page); const o = oFile ? readFileSync(oFile, 'utf8') : null; const isPost = page.startsWith('journey-');
  const O = o ? { title: unesc((o.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]), description: metaOf(o, 'name', 'description'), ogTitle: metaOf(o, 'property', 'og:title'), ogDescription: metaOf(o, 'property', 'og:description'), image: metaOf(o, 'property', 'og:image'), published: metaOf(o, 'itemprop', 'datePublished'), modified: metaOf(o, 'itemprop', 'dateModified'), author: metaOf(o, 'itemprop', 'author'), headline: metaOf(o, 'itemprop', 'headline') } : null;
  const iso = (d) => d ? d.replace(/([+-]\d{2})(\d{2})$/, '$1:$2') : '';
  const title = O?.title || cur.title;
  const description = O?.description || cur.description;
  const ogTitle = O?.ogTitle || O?.headline || title;
  const ogDescription = O?.ogDescription || description;
  // share image: the original page's own image, copied out of the crawl; otherwise whatever the page had
  let image = cur.image; let imageNote = 'kept';
  let src = O ? findImage(O.image) : null;
  if (!src && isPost && O) { // fall back to the post's own lead image, kept in the retired originals
    const lead = join(ROOT, '_retired', 'img-originals-2026-11-26-112104', 'journey', page.slice('journey-'.length, -'.html'.length));
    if (existsSync(lead)) { const first = readdirSync(lead).filter((n) => /^01\.(png|jpe?g)$/i.test(n))[0]; if (first) src = join(lead, first); }
  }
  if (src && statSync(src).size > 3000) {
    const rel = `assets/img/social/${page.replace(/\.html$/, '')}${extname(src).toLowerCase()}`;
    if (!dry) { mkdirSync(join(SITE, 'assets', 'img', 'social'), { recursive: true }); copyFileSync(src, join(SITE, rel)); }
    image = `${ORIGIN}/${rel}`; imageNote = 'own image from the original';
  } else if (O && O.image) imageNote = 'original image not in the crawl, kept current';
  const tags = [
    `<title>${esc(title)}</title>`,
    description && `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${esc(ogTitle)}">`,
    ogDescription && `<meta property="og:description" content="${esc(ogDescription)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:type" content="${isPost ? 'article' : 'website'}">`,
    image && `<meta property="og:image" content="${image}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(ogTitle)}">`,
    ogDescription && `<meta name="twitter:description" content="${esc(ogDescription)}">`,
    image && `<meta name="twitter:image" content="${image}">`,
    isPost && O?.published && `<meta property="article:published_time" content="${iso(O.published)}">`,
    isPost && O?.modified && `<meta property="article:modified_time" content="${iso(O.modified)}">`,
    isPost && O?.author && `<meta name="author" content="${esc(O.author)}">`,
  ].filter(Boolean);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: ORIGIN + '/' },
    { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: ORIGIN + '/', email: 'info@golden-wings-robyn.com', logo: `${ORIGIN}/assets/img/android-chrome-512x512.png`, sameAs: SOCIAL.map((s) => s[1]) },
  ];
  if (isPost) ld.push({ '@context': 'https://schema.org', '@type': 'Article', headline: O?.headline || ogTitle, name: title, url, mainEntityOfPage: url, ...(O?.published ? { datePublished: iso(O.published) } : {}), ...(O?.modified ? { dateModified: iso(O.modified) } : {}), ...(O?.author ? { author: { '@type': 'Person', name: O.author } } : {}), publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${ORIGIN}/assets/img/android-chrome-512x512.png` } }, ...(image ? { image } : {}), ...(description ? { description } : {}) });
  tags.push(...ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`));
  tags.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`, `<script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${GA_ID}');</script>`);
  // remove what this script owns, then insert the fresh block right after the viewport tag
  const line = (re) => { html = html.replace(new RegExp(`^[ \\t]*${re}[ \\t]*\\r?\\n`, 'gmi'), ''); };
  line('<title>[\\s\\S]*?</title>'); line('<meta\\s+name="(?:description|author|twitter:[a-z:]+)"[^>]*>'); line('<meta\\s+property="(?:og:[a-z_:]+|article:[a-z_]+)"[^>]*>'); line('<link\\s+rel="canonical"[^>]*>'); line('<script type="application/ld\\+json">[\\s\\S]*?</script>'); line('<script async src="https://www\\.googletagmanager\\.com/gtag/js[^"]*"></script>'); line('<script>window\\.dataLayer[\\s\\S]*?</script>');
  const anchor = html.match(/^([ \t]*)<meta name="viewport"[^>]*>\r?\n/m);
  if (!anchor) { report.push(`${page}: SKIPPED, no viewport tag to anchor on`); continue; }
  html = html.replace(anchor[0], anchor[0] + tags.map((t) => anchor[1] + t).join(nl) + nl);
  // footer: social profile links
  if (/<footer class="gw-footer"/.test(html)) {
    html = html.replace(/[ \t]*<nav class="gw-footer__social"[\s\S]*?<\/nav>\r?\n?/g, '');
    const social = `<nav class="gw-footer__social" aria-label="Golden Wings on social media">${SOCIAL.map(([label, href]) => `<a href="${href}" target="_blank" rel="me noopener">${label}</a>`).join('')}</nav>`;
    html = html.replace(/(<nav class="gw-footer__nav"[\s\S]*?<\/nav>)/, `$1${nl}            ${social}`);
  }
  sitemap.push({ url, lastmod: O?.modified || O?.published || '' });
  report.push(`${page.slice(0, 58).padEnd(58)} ${O ? 'original post' : 'no original'} | share image: ${imageNote}`);
  if (html !== before) { changed++; if (!dry) writeFileSync(file, html); }
}
// sitemap + robots
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((s) => `  <url><loc>${s.url}</loc>${s.lastmod ? `<lastmod>${s.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
if (!dry) { writeFileSync(join(SITE, 'sitemap.xml'), xml); writeFileSync(join(SITE, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`); }
// footer style for the social row, once
const cssFile = join(SITE, 'assets', 'css', 'golden-wings.css');
if (existsSync(cssFile)) { const css = readFileSync(cssFile, 'utf8'); if (!css.includes('.gw-footer__social')) { const add = `\n/* Footer: social profile links */\n.gw-footer__social {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tgap: 8px 20px;\n\tflex-basis: 100%;\n\tjustify-content: center;\n\tfont-family: var(--font-typewriter);\n\tfont-size: 13px;\n}\n\n.gw-footer__social a {\n\tcolor: inherit;\n\ttext-decoration: underline;\n\ttext-decoration-color: var(--gw-gold);\n\ttext-underline-offset: 3px;\n}\n`; if (!dry) writeFileSync(cssFile, css + add); } }
console.log(report.join('\n'));
console.log(`${dry ? 'Would change' : 'Changed'} ${changed} pages; sitemap lists ${sitemap.length} addresses.`);
