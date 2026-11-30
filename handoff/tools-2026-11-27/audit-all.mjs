// Usage: node audit-all.mjs <repoDir> <outDir>
// READ ONLY. Three-way audit: ORIGINAL (the crawl of the old site) vs SITE (index.html folder) vs DESIGN (what Bootstrap Studio's preview serves right now).
import fs from 'node:fs'; import path from 'node:path'; import * as cheerio from 'cheerio';
const [repo, outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const site = path.join(repo, 'index.html'); const crawl = path.join(repo, 'site-archive-raw', 'www.golden-wings-robyn.com'); const PREVIEW = 'http://127.0.0.1:7212';
const csv = fs.readFileSync(path.join(repo, 'handoff', 'redirects.csv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('","').map((x) => x.replace(/^"|"$/g, '')));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const crawlPages = walk(crawl).filter((f) => f.endsWith('index.html') && !/[\\/](category|tag|api|cart)[\\/]/.test(f)).map((f) => ({ file: f, url: '/' + path.relative(crawl, path.dirname(f)).split(path.sep).join('/') }));
const sitePages = fs.readdirSync(site).filter((f) => f.endsWith('.html') && !/^index-\d/.test(f));
// map original url -> site page
const origFor = {}; for (const [src, target] of csv) { const t = target.replace(/^\//, '').replace(/[#?].*/, '') || 'index.html'; const c = crawlPages.find((p) => p.url === src || p.url.startsWith(src + 'https')); if (c && sitePages.includes(t)) (origFor[t] ||= []).push(c); }
const direct = { 'index.html': ['/home', '/index'], 'contact.html': ['/contact'], 'synopsis.html': ['/film', '/about-the-film'], 'caleb-blog-preview.html': ['/caleb-blog-preview'], 'journey.html': ['/indie-doc-journey'], 'stewardess-college-1968.html': ['/1971'] };
for (const [t, urls] of Object.entries(direct)) for (const u of urls) { const c = crawlPages.find((p) => p.url === u); if (c && !(origFor[t] || []).includes(c)) (origFor[t] ||= []).push(c); }

const head = ($) => { const m = (sel, attr = 'content') => ($(sel).first().attr(attr) || '').trim(); const o = {
  title: $('title').first().text().trim(), description: m('meta[name="description"]'), canonical: m('link[rel="canonical"]', 'href'), robots: m('meta[name="robots"]'), lang: $('html').attr('lang') || '',
  'og:title': m('meta[property="og:title"]'), 'og:description': m('meta[property="og:description"]'), 'og:image': m('meta[property="og:image"]'), 'og:url': m('meta[property="og:url"]'), 'og:type': m('meta[property="og:type"]'), 'og:site_name': m('meta[property="og:site_name"]'),
  'twitter:card': m('meta[name="twitter:card"]'), 'twitter:title': m('meta[name="twitter:title"]'), 'twitter:description': m('meta[name="twitter:description"]'), 'twitter:image': m('meta[name="twitter:image"]'),
  'itemprop:name': m('meta[itemprop="name"]'), 'itemprop:description': m('meta[itemprop="description"]'), 'itemprop:image': m('meta[itemprop="image"]'), 'article:published': m('meta[itemprop="datePublished"]') || m('meta[property="article:published_time"]'), 'article:author': m('meta[itemprop="author"]') || m('meta[name="author"]'),
  jsonld: $('script[type="application/ld+json"]').map((i, e) => { try { const j = JSON.parse($(e).contents().text()); return [].concat(j).map((x) => x['@type']).join('+'); } catch { return 'unparseable'; } }).get().join(', '),
  icons: $('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"], link[rel="mask-icon"]').map((i, e) => `${$(e).attr('rel')}|${$(e).attr('sizes') || ''}|${($(e).attr('href') || '').split('?')[0].split('/').pop()}`).get().join(' ; '),
  manifest: m('link[rel="manifest"]', 'href'), themeColor: m('meta[name="theme-color"]'), viewport: m('meta[name="viewport"]'), hreflang: $('link[hreflang]').length,
  gtm: [...new Set(($.html().match(/GTM-[A-Z0-9]+|G-[A-Z0-9]{8,}|UA-\d+-\d+/g) || []))].join(','), mailchimp: /mailchimp|list-manage\.com/i.test($.html()), weglot: /weglot/i.test($.html()), cfInsights: /cloudflareinsights/i.test($.html()),
}; return o; };
const SOCIAL = /(instagram|facebook|fb|twitter|x|youtube|youtu|tiktok|imdb|linkedin|vimeo|letterboxd|threads|bsky|filmfreeway|patreon|substack|gofundme|linktr|spotify|pinterest)\.(com|be|app|net|ee)/i;
const socials = ($) => [...new Set($('a[href]').map((i, e) => $(e).attr('href')).get().filter((h) => { try { return SOCIAL.test(new URL(h, 'https://x.invalid').hostname); } catch { return false; } }).map((h) => h.replace(/[?#].*$/, '').replace(/\/$/, '')))];
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const body = ($) => { $('script,style,noscript,template').remove(); const main = $('main').length ? $('main') : $('body'); const text = norm(main.text()); return { words: text.split(' ').filter(Boolean).length, h: main.find('h1,h2,h3,h4').map((i, e) => `${e.tagName}:${norm($(e).text()).slice(0, 70)}`).get(), imgs: main.find('img').length, noAlt: main.find('img').filter((i, e) => !($(e).attr('alt') || '').trim()).length, iframes: main.find('iframe').map((i, e) => { try { return new URL($(e).attr('src') || $(e).attr('data-src') || '', 'https://x.invalid').hostname; } catch { return '?'; } }).get(), videos: main.find('video').length, forms: main.find('form').length, inputs: main.find('input,textarea,select').length, links: main.find('a[href]').length, text }; };

const out = { pages: {}, siteWide: {} }; let previewOk = true;
const getDesign = async (f) => { try { const r = await fetch(PREVIEW + '/' + encodeURIComponent(f)); const t = await r.text(); if (!r.ok || /http-equiv="refresh" content="0; url=\/"/.test(t) && f !== 'index-1.html') return null; return t; } catch { previewOk = false; return null; } };
const allSocial = { original: new Map(), site: new Map(), design: new Map() };
for (const f of sitePages) {
  const s$ = cheerio.load(fs.readFileSync(path.join(site, f), 'utf8')); const dHtml = await getDesign(f); const d$ = dHtml ? cheerio.load(dHtml) : null; const origs = (origFor[f] || []);
  const o$ = origs.length ? cheerio.load(fs.readFileSync(origs[0].file, 'utf8')) : null;
  const rec = { original: origs.map((o) => o.url), head: { site: head(s$), design: d$ ? head(d$) : null, original: o$ ? head(o$) : null } };
  for (const [k, $] of [['site', s$], ['design', d$], ['original', o$]]) if ($) for (const h of socials($)) allSocial[k].set(h, (allSocial[k].get(h) || 0) + 1);
  rec.body = { site: body(s$), design: d$ ? body(d$) : null, original: o$ ? body(o$) : null };
  out.pages[f] = rec;
}
out.designPagesMissing = Object.entries(out.pages).filter(([, r]) => !r.head.design).map(([f]) => f);
out.originalPagesWithNoSitePage = crawlPages.filter((c) => !Object.values(origFor).flat().includes(c)).map((c) => c.url);
out.siteWide.socialLinks = Object.fromEntries(Object.entries(allSocial).map(([k, m]) => [k, [...m].sort((a, b) => b[1] - a[1]).map(([h, n]) => `${h} (x${n} pages)`)]));
// original-site-wide: any page
const o$any = cheerio.load(fs.readFileSync(crawlPages.find((p) => p.url === '/home' || p.url === '/index').file, 'utf8'));
out.siteWide.originalHeadLinks = o$any('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"], link[rel="canonical"], link[rel="alternate"], link[rel="manifest"]').map((i, e) => `${o$any(e).attr('rel')} ${o$any(e).attr('type') || ''} ${o$any(e).attr('sizes') || ''} ${(o$any(e).attr('href') || '').slice(0, 110)}`).get();
out.siteWide.originalMetaNames = [...new Set(o$any('meta').map((i, e) => o$any(e).attr('name') || o$any(e).attr('property') || o$any(e).attr('itemprop') || o$any(e).attr('http-equiv')).get().filter(Boolean))];
out.siteWide.files = Object.fromEntries(['robots.txt', 'sitemap.xml', 'sitemap-index.xml', 'favicon.ico', 'site.webmanifest', 'manifest.json', '_redirects', '_headers', '404.html', 'ads.txt', 'humans.txt'].map((n) => [n, fs.existsSync(path.join(site, n)) ? fs.statSync(path.join(site, n)).size + ' bytes' : 'MISSING']));
out.siteWide.robotsTxt = fs.existsSync(path.join(site, 'robots.txt')) ? fs.readFileSync(path.join(site, 'robots.txt'), 'utf8').trim() : null;
out.previewReachable = previewOk;
for (const r of Object.values(out.pages)) for (const k of ['site', 'design', 'original']) if (r.body[k]) { r.body[k].textLen = r.body[k].text.length; r.body[k].textHash = r.body[k].text.replace(/\W+/g, '').toLowerCase().length; delete r.body[k].text; }
fs.writeFileSync(path.join(outDir, 'audit-three-way.json'), JSON.stringify(out, null, 1));

// ---------- summaries
const FIELDS = ['title', 'description', 'canonical', 'robots', 'lang', 'og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:site_name', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'jsonld', 'icons', 'article:published', 'article:author'];
const tally = (k) => { const t = {}; for (const f of FIELDS) t[f] = Object.values(out.pages).filter((r) => r.head[k] && r.head[k][f]).length; return t; };
const nS = Object.keys(out.pages).length, nD = Object.values(out.pages).filter((r) => r.head.design).length, nO = Object.values(out.pages).filter((r) => r.head.original).length;
console.log(`PAGES: site ${nS} | design preview has ${nD} of them | original crawl counterpart found for ${nO}`);
console.log('design pages missing:', out.designPagesMissing.join(', ') || 'none');
console.log('\nHEAD FIELD PRESENT ON HOW MANY PAGES   original(of ' + nO + ')  site(of ' + nS + ')  design(of ' + nD + ')');
const tO = tally('original'), tS = tally('site'), tD = tally('design'); for (const f of FIELDS) console.log(`  ${f.padEnd(20)} ${String(tO[f]).padStart(8)} ${String(tS[f]).padStart(10)} ${String(tD[f]).padStart(12)}`);
console.log('\nHEAD VALUE DIFFERENCES site vs design (per field, pages where both exist):'); for (const f of FIELDS) { const diff = Object.entries(out.pages).filter(([, r]) => r.head.design && norm(r.head.site[f]) !== norm(r.head.design[f])); if (diff.length) console.log(`  ${f}: ${diff.length} pages differ. e.g. ${diff[0][0].slice(0, 34)}: site="${norm(diff[0][1].head.site[f]).slice(0, 80)}" design="${norm(diff[0][1].head.design[f]).slice(0, 80)}"`); }
console.log('\nSOCIAL LINKS'); for (const k of ['original', 'site', 'design']) console.log(`  ${k}: ${out.siteWide.socialLinks[k].length} distinct` + (out.siteWide.socialLinks[k].length ? '\n     ' + out.siteWide.socialLinks[k].slice(0, 25).join('\n     ') : ''));
console.log('\nORIGINAL SITE head links:\n   ' + out.siteWide.originalHeadLinks.join('\n   ')); console.log('ORIGINAL meta names:', out.siteWide.originalMetaNames.join(', '));
const h0 = Object.values(out.pages).find((r) => r.head.original)?.head.original; console.log('ORIGINAL integrations (first mapped page): gtm/ga=', h0?.gtm, 'mailchimp=', h0?.mailchimp, 'weglot=', h0?.weglot, 'cfInsights=', h0?.cfInsights);
const anyS = Object.values(out.pages).map((r) => r.head.site); console.log('SITE integrations: analytics ids=', [...new Set(anyS.map((h) => h.gtm).filter(Boolean))].join(',') || 'none', '| mailchimp on', anyS.filter((h) => h.mailchimp).length, 'pages | cf insights on', anyS.filter((h) => h.cfInsights).length);
console.log('\nSITE ROOT FILES:', JSON.stringify(out.siteWide.files)); console.log('robots.txt:', JSON.stringify(out.siteWide.robotsTxt));
console.log('\nORIGINAL PAGES WITH NO PAGE ON THE NEW SITE (' + out.originalPagesWithNoSitePage.length + '):', out.originalPagesWithNoSitePage.join(', '));
console.log('\nCONTENT original -> site -> design (words | headings | images | iframes | videos | forms)');
for (const [f, r] of Object.entries(out.pages)) { const c = (b) => b ? `${b.words}w ${b.h.length}h ${b.imgs}img ${b.iframes.length}ifr ${b.videos}vid ${b.forms}form` : '—'; console.log(`  ${f.slice(0, 46).padEnd(46)} O ${c(r.body.original).padEnd(34)} S ${c(r.body.site).padEnd(34)} D ${c(r.body.design)}`); }
