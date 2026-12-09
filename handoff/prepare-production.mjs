import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareSearch } from './prepare-search.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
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

const pages = readdirSync(root).filter(name => name.endsWith('.html') && name !== 'Goldie Gate 404.html');
let restoredVideos = 0;
let restoredPosters = 0;
for (const name of pages) {
  let html = readFileSync(join(root, name), 'utf8');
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
  writeFileSync(join(output, name), html);
}
copyFileSync(join(root, 'assets/img/img/gwigl-emblem-crop.png'), join(output, 'assets/img/gwigl-emblem-crop.png'));
copyFileSync(join(root, 'index.html.pre-export/assets/img/brand/poster-2026.png'), join(output, 'assets/img/brand/poster-2026.png'));
for (const name of ['sitemap.xml', 'robots.txt', '_headers']) {
  if (existsSync(join(root, name))) copyFileSync(join(root, name), join(output, name));
}
// Keep historical page redirects; the old package's image redirects would override local assets.
const redirects = readFileSync(join(root, 'cloudflare-upload/_redirects'), 'utf8').split(/\r?\n/)
  .filter(line => line.trim() && !line.startsWith('/assets/') && !line.startsWith('/favicon.ico'));
redirects.push('/press-kit /press 301', '/people /credits 301', '/favicon.ico /assets/img/favicon-32x32.png 302');
writeFileSync(join(output, '_redirects'), redirects.join('\n') + '\n');
writeFileSync(join(output, '.assetsignore'), '*.md\n*.mjs\n');
const search = prepareSearch(output, pages);
writeFileSync(join(state, 'production-search.json'), JSON.stringify(search, null, 2) + '\n');
const report = { output, pages: pages.length, restoredVideos, restoredPosters, redirects: redirects.length, sitemapUrls: search.sitemapUrls };
writeFileSync(join(state, 'production-preparation.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
