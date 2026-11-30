// extract-warc-html.mjs
// Pulls every original golden-wings-robyn.com HTML page (plus its CSS, JS, images and fonts)
// out of the Browsertrix WARC files into a browsable folder.
//
// Usage (from the bootstrap folder):
//   npm i warcio            # one-time; the only dependency
//   node handoff/extract-warc-html.mjs [collection] [outDir]
//   node handoff/extract-warc-html.mjs golden-wings-full site-archive-raw
//
// Output:
//   <outDir>/www.golden-wings-robyn.com/<path>/index.html   one folder per URL, original markup
//   <outDir>/<other-hosts>/...                               Squarespace CDN assets, fonts, scripts
//   <outDir>/MANIFEST.csv                                     url, status, mime, bytes, file
//   <outDir>/sitemap.xml                                      every 200 text/html page on the main host
import { createReadStream, mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGunzip } from 'node:zlib';
import { WARCParser } from 'warcio';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const collection = process.argv[2] || 'golden-wings-full';
const outDir = join(ROOT, process.argv[3] || 'site-archive-raw');
const archiveDir = join(ROOT, 'collections', collection, 'archive');
if (!existsSync(archiveDir)) { console.error('No archive dir at ' + archiveDir); process.exit(1); }

const MAIN_HOST = 'www.golden-wings-robyn.com';
const KEEP_MIME = /^(text\/html|text\/css|application\/javascript|text\/javascript|application\/json|image\/|font\/|application\/font|application\/x-font|application\/octet-stream)/;
const EXT_BY_MIME = { 'text/html': '.html', 'text/css': '.css', 'application/javascript': '.js', 'text/javascript': '.js', 'application/json': '.json', 'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp', 'image/svg+xml': '.svg', 'image/x-icon': '.ico', 'font/woff2': '.woff2', 'font/woff': '.woff', 'font/ttf': '.ttf', 'application/font-woff': '.woff', 'application/font-woff2': '.woff2' };

function safeSeg(s) { return s.replace(/[<>:"\\|?*\u0000-\u001f]/g, '_').replace(/\.+$/, '_').slice(0, 180) || '_'; }
function fileFor(url, mime) {
  const u = new URL(url);
  let path = decodeURIComponent(u.pathname);
  if (path.endsWith('/')) path += 'index';
  const isHtml = mime.startsWith('text/html');
  // HTML pages get a folder + index.html so relative links resolve when opened locally
  if (isHtml && !/\.html?$/.test(path)) path = path + '/index.html';
  else if (!extname(path)) path += EXT_BY_MIME[mime.split(';')[0]] || '';
  // keep query strings distinct for assets (Squarespace uses ?format=1500w)
  if (u.search && !isHtml) { const e = extname(path); path = path.slice(0, path.length - e.length) + '__' + safeSeg(u.search.slice(1)).slice(0, 60) + e; }
  if (u.search && isHtml) { path = path.replace(/\/index\.html$/, '') + '__' + safeSeg(u.search.slice(1)).slice(0, 60) + '/index.html'; }
  return join(outDir, safeSeg(u.hostname), ...path.split('/').filter(Boolean).map(safeSeg));
}

const manifest = [['url', 'status', 'mime', 'bytes', 'file', 'warc_date']];
const htmlPages = new Map(); // url -> {date} keep latest capture per url
const written = new Set();
let n = 0, skipped = 0;

async function processWarc(file) {
  const stream = createReadStream(file).pipe(createGunzip());
  const parser = new WARCParser(stream);
  for await (const record of parser) {
    if (record.warcType !== 'response') continue;
    const url = record.warcTargetURI;
    if (!url || !/^https?:/.test(url)) continue;
    const status = record.httpHeaders?.statusCode ?? 0;
    const mime = (record.httpHeaders?.headers.get('content-type') || '').toLowerCase();
    if (status !== 200 || !KEEP_MIME.test(mime)) { skipped++; continue; }
    const body = await record.readFully();
    const out = fileFor(url, mime);
    const date = record.warcDate;
    if (written.has(out)) { // later capture of same URL wins only if newer
      const prev = htmlPages.get(url); if (prev && prev >= date) { skipped++; continue; }
    }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, body);
    written.add(out);
    if (mime.startsWith('text/html')) htmlPages.set(url, date);
    manifest.push([url, status, mime.split(';')[0], body.length, out.slice(outDir.length + 1).replace(/\\/g, '/'), date]);
    if (++n % 200 === 0) process.stdout.write(`\r${n} files written, ${skipped} skipped`);
  }
}

const warcs = readdirSync(archiveDir).filter(f => f.endsWith('.warc.gz') && !f.startsWith('screenshots')).map(f => join(archiveDir, f));
console.log(`Reading ${warcs.length} WARC(s) from ${archiveDir}\n(screenshots-*.warc.gz skipped; add it to the list if you want the page screenshots too)`);
for (const w of warcs) { console.log('\n' + w); await processWarc(w); }

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'MANIFEST.csv'), manifest.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'));
const mainPages = [...htmlPages.entries()].filter(([u]) => new URL(u).hostname === MAIN_HOST && !new URL(u).search).sort();
writeFileSync(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mainPages.map(([u, d]) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${d.slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
const idx = mainPages.map(([u]) => `<li><a href="${fileFor(u, 'text/html').slice(outDir.length + 1).replace(/\\/g, '/')}">${new URL(u).pathname}</a></li>`).join('\n');
writeFileSync(join(outDir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>golden-wings-robyn.com archive</title><body style="font:16px/1.5 Helvetica,Arial,sans-serif;max-width:800px;margin:40px auto;padding:0 20px"><h1>golden-wings-robyn.com · ${mainPages.length} pages</h1><p>Original markup from the ${collection} crawl. Assets are under their own hostnames; absolute Squarespace CDN links will still fetch live.</p><ul>${idx}</ul></body>`);
console.log(`\n\nDone. ${n} files written, ${skipped} skipped.\n${mainPages.length} HTML pages on ${MAIN_HOST}.\nOpen ${join(outDir, 'index.html')}`);
