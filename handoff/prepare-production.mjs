import { verifyExport } from './verify-export.mjs';
import { repair, aliases as retired } from './repair-export.mjs';
import { cabin, cabinPage } from './cabin.mjs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareSearch } from './prepare-search.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
repair();
// Studio already initializes Bootstrap 5 tooltips. Drop the retired jQuery call on re-export.
const bundlePath = 'assets/js/script.min.js';
const bundle = readFileSync(join(root, bundlePath), 'utf8').replaceAll('href="/charter.html"', 'href="/charter"').replaceAll('$("[data-toggle=tooltip]").tooltip(),', '');
new Script(bundle);
const bundleHash = createHash('md5').update(bundle).digest('hex');
const filmScript = readFileSync(join(root, 'assets/js/gw-film.js'), 'utf8');
new Script(filmScript);
const filmHash = createHash('sha256').update(filmScript).digest('hex').slice(0, 12);
const cabinHash = createHash('sha256').update(readFileSync(join(root,'assets/js/gw-cabin.js'))).digest('hex').slice(0,12);
const styleHash = createHash('sha256').update(readFileSync(join(root,'assets/css/styles.min.css'))).digest('hex').slice(0,12);
// League pages share the site stylesheet and opt into scoped rules.
const leaguePages = new Set(['charter.html', 'membership.html']);
const leagueScript = readFileSync(join(root, 'assets/gwigl/league.js'), 'utf8');
new Script(leagueScript);
const leagueHash = createHash('sha256').update(leagueScript)
  .digest('hex').slice(0, 12);
const state = join(root, '.wrangler');
mkdirSync(state, { recursive: true });
if (!realpathSync(state).startsWith(realpathSync(root) + sep)) {
  throw new Error('The staging directory must remain inside this checkout.');
}
const output = resolve(state, 'production-assets');
if (output !== join(realpathSync(state), 'production-assets')) {
  throw new Error('Unexpected production staging path.');
}
if (existsSync(output)) rmSync(output, { recursive: true });
mkdirSync(output, { recursive: true });
cpSync(join(root, 'assets'), join(output, 'assets'), { recursive: true });
writeFileSync(join(output, bundlePath), bundle);

// Bootstrap Studio imports flat filenames. Only the published assets use /people/.
const pageSources = new Map();
for (const file of readdirSync(root)) {
  if (!file.endsWith('.html') || file === 'Goldie Gate 404.html') continue;
  const slug = file.slice(0,-5);
  if (retired.has(slug) && existsSync(join(root,retired.get(slug)+'.html'))) continue;
  const target = file.replace(/^people-([a-z0-9-]+)\.html$/, 'people/$1.html');
  pageSources.set(target, file);
}
// Keep stable public URLs while Studio exports the revised files with -1 suffixes.
for (const slug of ['privacy-policy','henny']) {
  if (existsSync(join(root,slug+'-1.html'))) {
    pageSources.delete(slug+'-1.html');
    pageSources.set(slug+'.html',slug+'-1.html');
  }
}
const pages = [...pageSources.keys()];
mkdirSync(join(output, 'people'), { recursive: true });
if (!pages.includes('in-flight.html')) pages.push('in-flight.html');
let restoredVideos = 0;
let restoredPosters = 0;
for (const name of pages) {
  const source = pageSources.get(name);
  let html = source ? readFileSync(join(root, source), 'utf8') : cabinPage(readFileSync(join(root,'journey.html'),'utf8'));
  html = html.replace(/(\bhref\s*=\s*["'])(?:\.?\/)?people-([a-z0-9-]+)\.html(?=[?#"'])/gi,
    (_, prefix, slug) => {
      const target = 'people/' + slug + '.html';
      if (!pageSources.has(target)) throw new Error('Missing profile linked from ' + name + ': ' + slug);
      return prefix + '/' + target;
    });
  const isLeague = leaguePages.has(name);
  if (isLeague !== /<html\b[^>]*\bdata-gwigl\b/i.test(html) || isLeague !== html.includes('/assets/gwigl/league.js')) {
    throw new Error(name + ' has incorrect GWIGL markup or script');
  }
  html = html.replace('src="/assets/js/gw-cabin.js"', 'src="/assets/js/gw-cabin.js?h='+cabinHash+'"');
  if (isLeague) {
    html = html.replaceAll('/assets/gwigl/league.js', '/assets/gwigl/league.js?h=' + leagueHash);
  } else {
    html = cabin(name, html);
  }
  html = html.replace(/\/assets\/js\/script\.min\.js\?h=[a-f0-9]+/g, '/assets/js/script.min.js?h=' + bundleHash);
  if ((html.includes('/assets/video/journey/') || html.includes('data-reel')) && !html.includes('/assets/js/gw-film.js')) {
    html = html.replace('</head>', '<script defer src="/assets/js/gw-film.js"></script></head>');
  }
  html = html.replaceAll('src="/assets/js/gw-film.js"', 'src="/assets/js/gw-film.js?h=' + filmHash + '"');
  // Bootstrap Studio already exports Bootstrap locally; a second copy double-handles the mobile menu.
  if (html.includes('/assets/bootstrap/js/bootstrap.min.js')) {
    html = html.replace(/<script\b[^>]*src="https:\/\/cdn\.jsdelivr\.net\/npm\/bootstrap@[^"\s]+\/dist\/js\/bootstrap\.bundle\.min\.js"[^>]*><\/script>/g, '');
  }
  // Restore the exported homepage logo reference to its matching 595 x 546 asset.
  html = html.replaceAll('/assets/img/g?', '/assets/img/gwssq-GWSSQLOGO2026-tiny%20.png?');
  for (const [, id] of html.matchAll(/\/?assets\/video\/journey\/([a-f0-9]+)\.mp4/g)) {
    const relative = `assets/video/journey/${id}.mp4`;
    const target = join(output, relative);
    if (!existsSync(target)) {
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(join(root, 'cloudflare-upload', relative), target);
      restoredVideos++;
    }
  }
  html = html.replace(/\/?assets\/img\/journey\/video-posters\/([a-f0-9]+)\.avif/g, (url, id) => {
    if (existsSync(join(output, url.replace(/^\//, '')))) return url;
    const relative = `assets/img/journey/video-posters/${id}.webp`;
    const target = join(output, relative);
    if (!existsSync(target)) {
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(join(root, 'index.html.pre-export', relative), target);
      restoredPosters++;
    }
    return '/' + relative;
  });
  html = html.replace(/<link rel="stylesheet" href="\/assets\/css\/[^"]+">/g,'')
    .replace('</head>', '<link rel="stylesheet" href="/assets/css/styles.min.css?h='+styleHash+'"></head>');
  writeFileSync(join(output, name), html);
}
copyFileSync(join(root, 'assets/img/img/gwigl-emblem-crop.png'), join(output, 'assets/img/gwigl-emblem-crop.png'));
copyFileSync(join(root, 'index.html.pre-export/assets/img/brand/poster-2026.png'), join(output, 'assets/img/brand/poster-2026.png'));
for (const name of ['robots.txt', '_headers']) {
  if (existsSync(join(root, name))) copyFileSync(join(root, name), join(output, name));
}
// Keep historical page redirects; the old package's image redirects would override local assets.
const redirects = readFileSync(join(root, 'cloudflare-upload/_redirects'), 'utf8').split(/\r?\n/)
  .filter(line => line.trim() && !line.startsWith('/assets/') && !line.startsWith('/favicon.ico'))
  .map(line => {
    const [source, target, status] = line.trim().split(/\s+/);
    if (!target || !target.startsWith('/') || target.startsWith('/assets/')) return line;
    const cleanTarget = target === '/index.html' || target === '/home.html' ? '/' : target.replace(/\.html(?=([?#]|$))/i, '');
    return [source, cleanTarget, status].filter(Boolean).join(' ');
  });
redirects.push(
  '/press-kit /press 301',
  '/people /credits 301',
  '/people/ /credits 301',
  '/crew-lounge /charter 301',
  '/goldreels /trailer 301',
  '/special-dispatch/facebook-banned-on-christmas-eve /journey-zucked-on-christmas-eve-part-1 301',
  '/indie-doc-journey/from-the-galley-how-this-works /journey 301',
  '/indie-doc-journey/tag/* /journey 301',
  '/indie-doc-journey/category/* /journey 301',
  '/favicon.ico /assets/img/favicon-32x32.png 302'
);
const search = prepareSearch(output, pages);
verifyExport(output, pages);
// Redirect only known exported pages. Leave files, API endpoints and unknown paths alone.
const aliases = new Map();
for (const [old, current] of retired) {
  if (!pageSources.has(current+'.html')) continue;
  const target = current === 'index' ? '/' : '/'+current;
  for (const suffix of ['', '/', '.html']) aliases.set('/'+old+suffix,target);
  for (let i=0; i<redirects.length; i++) {
    redirects[i] = redirects[i].replace(' /'+old+' ', ' '+target+' ');
  }
}
for (const url of search.urls) {
  const path = new URL(url).pathname;
  if (path === '/') continue;
  aliases.set(path + '.html', path);
  aliases.set(path + '/', path);
}
for (const base of ['/home', '/index']) {
  for (const suffix of ['', '/', '.html']) aliases.set(base + suffix, '/');
}
const sources = new Set(redirects.map(rule => rule.trim().split(/\s+/)[0]));
for (const url of search.urls) {
  if (sources.has(new URL(url).pathname)) throw new Error('Sitemap contains a redirect: ' + url);
}
for (const [source, target] of aliases) {
  if (!sources.has(source)) redirects.push(source + ' ' + target + ' 301');
}
// Exact rules precede wildcard fallbacks. Keep relative order within each group.
redirects.sort((a, b) => Number(a.split(' ')[0].includes('*')) - Number(b.split(' ')[0].includes('*')));
writeFileSync(join(output, '_redirects'), redirects.join('\n') + '\n');
writeFileSync(join(output, '.assetsignore'), '*.md\n*.mjs\n');
// Keep the root copy used by other export workflows identical to the Cloudflare artifact.
copyFileSync(join(output, 'sitemap.xml'), join(root, 'sitemap.xml'));
writeFileSync(join(state, 'production-search.json'), JSON.stringify(search, null, 2) + '\n');
const report = { output, pages: pages.length, restoredVideos, restoredPosters, redirects: redirects.length, sitemapUrls: search.sitemapUrls };
writeFileSync(join(state, 'production-preparation.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
