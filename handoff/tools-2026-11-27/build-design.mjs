// Usage: node build-design.mjs <base.bsdesign (his latest autosave)> <ref.bsdesign (10am backup, for stylesheet rules)> <repoDir> <out.bsdesign>
// Brings the design in line with the migrated site folder, as native Bootstrap Studio components:
//  A. page title, meta tags, canonical + structured data (per-page head code), analytics (design head code)
//  B. social profile links in every footer
//  C. Journey post text with links, bold and italics (Paragraph / Heading / List components), media left where it is
//  D. stylesheet rules that scripts need (video player, focus rings, lightbox backdrop) + footer social styles
//  E. nav highlight on the five converted pages   F. spaces in the Home title
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import * as cheerio from 'cheerio';
const [baseF, refF, repo, outF] = process.argv.slice(2); const site = path.join(repo, 'index.html');
const load = (f) => JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')); const d = load(baseF), ref = load(refF); const clone = (x) => JSON.parse(JSON.stringify(x));
const report = {}; const pages = d.design.pages.children; const walk = (n, fn) => { if (!n || typeof n !== 'object') return; fn(n); (n.children || []).forEach((c) => walk(c, fn)); };
const cls = (n) => n?.overrides?.['/']?.class || ''; const find = (root, pred) => { const out = []; walk(root, (n) => { if (pred(n)) out.push(n); }); return out; };
const IC = (o = {}) => ({ class: 'InlineCharacter', char: '', weight: '', style: '', strike: false, underline: false, link: false, target: '', title: '', rel: '', ariaLabel: '', color: '', bgColor: '', sub: false, sup: false, ...o });
// prototypes taken from the design itself, so every generated component has exactly the app's own shape
let protoP, protoH, protoList, protoLI, protoCC, protoA, protoNav;
for (const p of pages) walk(p.html, (n) => { if (!protoP && n.class === 'Paragraph' && !cls(n)) protoP = n; if (!protoH && n.class === 'Heading' && !cls(n)) protoH = n; if (!protoList && n.class === 'List') protoList = n; if (!protoLI && n.class === 'ListItem') protoLI = n; if (!protoCC && n.class === 'CustomCode') protoCC = n; if (!protoNav && n.class === 'NavHTML' && cls(n) === 'gw-footer__nav') { protoNav = n; protoA = n.children.find((c) => c.class === 'Anchor' && !cls(c)); } });
if (!protoP || !protoH || !protoList || !protoLI || !protoCC || !protoA || !protoNav) throw new Error('missing a prototype component');
const mk = (proto, extra) => { const n = clone(proto); n.overrides = {}; n.children = []; Object.assign(n, extra || {}); return n; };

// ---------- A. head
report.head = { pages: 0, metaTags: 0 };
const GA = /googletagmanager\.com\/gtag\/js\?id=(G-[A-Z0-9]+)/; let gaId = null;
for (const p of pages) { const f = path.join(site, p.name); if (!fs.existsSync(f) || p.name === '404.html') continue; const $ = cheerio.load(fs.readFileSync(f, 'utf8'));
  const title = $('title').first().text().trim(); if (title) p.properties.title = title;
  const meta = []; $('head meta').each((i, e) => { const a = e.attribs; if (a.name && a.content !== undefined && !['viewport'].includes(a.name)) meta.push({ type: 'name', key: a.name, content: a.content }); else if (a.property && a.content !== undefined) meta.push({ type: 'property', key: a.property, content: a.content }); });
  if (meta.length) { p.meta = meta; report.head.metaTags += meta.length; }
  const extra = []; const canon = $('link[rel="canonical"]').attr('href'); if (canon) extra.push(`<link rel="canonical" href="${canon}">`); $('script[type="application/ld+json"]').each((i, e) => extra.push(`<script type="application/ld+json">${$(e).contents().text()}</script>`));
  p.properties.headSettings = extra.length ? { after: { content: extra.join('\n') } } : (p.properties.headSettings || {});
  const m = fs.readFileSync(f, 'utf8').match(GA); if (m) gaId = m[1]; report.head.pages++; }
if (gaId) d.design.settings.headSettings = { after: { content: `<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>\n<script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${gaId}');</script>` } };
report.head.analytics = gaId;

// ---------- B. footer social links
const SOCIAL = (() => { const $ = cheerio.load(fs.readFileSync(path.join(site, 'journey.html'), 'utf8')); return $('.gw-footer__social a').map((i, e) => ({ label: $(e).text().trim(), href: $(e).attr('href') })).get(); })();
report.footerSocial = 0;
for (const p of pages) walk(p.html, (n) => { if (!Array.isArray(n.children)) return; const i = n.children.findIndex((c) => c && c.class === 'NavHTML' && cls(c) === 'gw-footer__nav'); if (i < 0 || n.children.some((c) => c && cls(c) === 'gw-footer__social')) return;
  const nav = mk(protoNav); nav.overrides = { '/': { class: 'gw-footer__social', 'aria-label': 'Golden Wings on social media' } }; nav.children = SOCIAL.map((s) => { const a = mk(protoA); a.overrides = { '/': { href: s.href, target: '_blank', rel: 'me noopener' } }; a.children = [IC(), s.label]; return a; }); n.children.splice(i + 1, 0, nav); report.footerSocial++; });

// ---------- C. Journey post text as components
const inline = ($, el) => { const out = [IC()]; const state = { weight: '', style: '', link: false, target: '', rel: '', strike: false, underline: false, sub: false, sup: false }; let last = JSON.stringify(state); let first = true;
  const push = (text) => { if (!text) return; const key = JSON.stringify(state); if (key !== last || first) { if (!(first && key === JSON.stringify({ weight: '', style: '', link: false, target: '', rel: '', strike: false, underline: false, sub: false, sup: false }))) out.push(IC(state)); last = key; } first = false; if (typeof out[out.length - 1] === 'string') out[out.length - 1] += text; else out.push(text); };
  const rec = (node) => { for (const c of node.childNodes || []) { if (c.type === 'text') { push(c.data.replace(/\s+/g, ' ')); continue; } if (c.type !== 'tag') continue; const t = c.tagName; if (t === 'br') { push(' '); continue; } const saved = { ...state };
      if (t === 'strong' || t === 'b') state.weight = 'bold'; if (t === 'em' || t === 'i') state.style = 'italic'; if (t === 's') state.strike = true; if (t === 'u') state.underline = true; if (t === 'sub') state.sub = true; if (t === 'sup') state.sup = true; if (t === 'a' && c.attribs.href) { state.link = c.attribs.href; state.target = c.attribs.target || ''; state.rel = c.attribs.rel || ''; }
      rec(c); Object.assign(state, saved); } };
  rec(el); if (typeof out[1] === 'string') out[1] = out[1].replace(/^\s+/, ''); const li = out.length - 1; if (typeof out[li] === 'string') out[li] = out[li].replace(/\s+$/, ''); return out.filter((x) => x !== ''); };
const toComp = ($, e) => { const t = e.tagName; if (t === 'p') { const n = mk(protoP); n.children = inline($, e); return n; } if (/^h[1-6]$/.test(t)) { const n = mk(protoH); n.properties = { ...clone(protoH.properties), type: t }; n.children = inline($, e); return n; }
  if (t === 'ul' || t === 'ol') { const n = mk(protoList); n.properties = { ...clone(protoList.properties), style: t }; n.children = $(e).children('li').map((i, li) => { const x = mk(protoLI); x.children = inline($, li); return x; }).get(); return n; }
  const n = mk(protoCC); n.value = $.html(e); return n; };
const siteIsText = ($, e) => ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'pre', 'hr'].includes(e.tagName) && !($(e).attr('class') || '').split(/\s+/).includes('mt-4') && !$(e).find('img,video,iframe,a.btn').length;
const designIsText = (n) => typeof n === 'object' && ['Paragraph', 'Heading', 'List'].includes(n.class) && !/\bmt-4\b/.test(cls(n)) && !find(n, (x) => ['Button', 'Image', 'Anchor', 'Video', 'CustomCode'].includes(x.class)).length;
report.posts = []; let linkCount = 0;
for (const p of pages) { if (!p.name.startsWith('journey-')) continue; const f = path.join(site, p.name); if (!fs.existsSync(f)) continue; const $ = cheerio.load(fs.readFileSync(f, 'utf8')); const sp = $('.gw-post-prose').first(); const prose = find(p.html, (n) => /\bgw-post-prose\b/.test(cls(n)))[0]; if (!sp.length || !prose) { report.posts.push(p.name + ': no prose container'); continue; }
  const sKids = sp.children().toArray(); const sMedia = sKids.filter((e) => !siteIsText($, e)); const dMedia = prose.children.filter((n) => !designIsText(n));
  if (sMedia.length !== dMedia.length) { report.posts.push(`${p.name.slice(8, 50)}: SKIPPED, ${sMedia.length} media items on site vs ${dMedia.length} in design`); continue; }
  let mi = 0; const before = prose.children.filter(designIsText).length; prose.children = sKids.map((e) => siteIsText($, e) ? toComp($, e) : dMedia[mi++]);
  const nl = (JSON.stringify(prose.children).match(/"link":"/g) || []).length; linkCount += nl; report.posts.push(`${p.name.slice(8, 50).padEnd(42)} text components ${before} -> ${prose.children.length - dMedia.length}, links ${nl}, media kept ${dMedia.length}`); }
report.postLinks = linkCount;

// ---------- D. stylesheet rules
const key = (b) => `${b.mediaQuery || ''}|${b.selector}`; const hay = pages.map((p) => JSON.stringify(p.html)).join('') + fs.readFileSync(path.join(site, 'assets/js/golden-wings.js'), 'utf8') + ' modal-backdrop show fade collapsing is-playing is-muted ';
const used = (sel) => { const c = [...sel.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]); return c.length ? c.every((x) => hay.includes(x)) : true; }; report.cssRestored = 0;
for (const sheet of d.design.assets.css.children) { const r = ref.design.assets.css.children.find((c) => c.name === sheet.name); if (!r) continue; const have = new Map(); for (const b of sheet.blocks) if (b.rules) { const k = key(b); (have.get(k) || have.set(k, []).get(k)).push(b); }
  const refKeys = new Set(r.blocks.filter((b) => b.rules).map(key)); const out = []; for (const b of r.blocks) { if (!b.rules) continue; const k = key(b); const q = have.get(k); if (q && q.length) out.push(q.shift()); else if (used(b.selector)) { out.push(clone(b)); report.cssRestored++; } }
  for (const b of sheet.blocks) if (b.rules && !refKeys.has(key(b))) out.push(b); for (const q of have.values()) for (const b of q) if (refKeys.has(key(b)) && !out.includes(b)) out.push(b); sheet.blocks = out; }
const last = d.design.assets.css.children.filter((c) => c.blocks.some((b) => b.rules)).sort((a, b) => a.priority - b.priority)[0];
const addRule = (selector, decls) => { if (last.blocks.some((b) => b.selector === selector && !b.mediaQuery)) return; last.blocks.push({ selector, mediaQuery: false, containerQuery: false, system: false, enabled: true, rules: Object.entries(decls).map(([property, value]) => ({ property, value, enabled: true, system: false })) }); };
addRule('.gw-footer__social', { display: 'flex', 'flex-wrap': 'wrap', gap: '8px 20px', 'flex-basis': '100%', 'justify-content': 'center', 'font-family': 'var(--font-typewriter)', 'font-size': '13px' }); addRule('.gw-footer__social a', { color: 'inherit', 'text-decoration': 'underline', 'text-decoration-color': 'var(--gw-gold)', 'text-underline-offset': '3px' });
report.css = d.design.assets.css.children.map((c) => `${c.name}:${c.blocks.filter((b) => b.rules).length}`).join(' ');

// ---------- E. nav highlight
const OWN = { 'synopsis.html': '/synopsis.html', 'credits.html': '/credits.html', 'laurels.html': '/laurels.html', 'press.html': '/press.html', 'contact.html': null }; report.navFixed = [];
for (const p of pages) { if (!(p.name in OWN)) continue; let ch = 0; walk(p.html, (n) => { if (n.class !== 'Anchor' || !/nav-link/.test(n.cssClasses?.system?.main || '')) return; const href = n.overrides?.['/']?.href; const want = href === OWN[p.name]; const is = / active/.test(n.cssClasses.parent || ''); if (want !== is || (!!n.overrides['/']['aria-current']) !== want) { n.cssClasses.parent = want ? ' active' : ''; if (want) n.overrides['/']['aria-current'] = 'page'; else delete n.overrides['/']['aria-current']; ch++; } }); if (ch) report.navFixed.push(`${p.name} (${ch})`); }

// ---------- F. Home title spaces
report.titleSpaces = 0; walk(pages.find((p) => p.name === 'index.html').html, (n) => { if (n.class === 'Span' && /\bgw-plate\b/.test(cls(n)) && Array.isArray(n.children)) { const out = []; n.children.forEach((c, i) => { out.push(c); const nx = n.children[i + 1]; if (c && typeof c === 'object' && c.class === 'Span' && nx && typeof nx === 'object' && nx.class === 'Span') { out.push(' '); report.titleSpaces++; } }); n.children = out; } });

fs.writeFileSync(outF + '.tmp', zlib.gzipSync(Buffer.from(JSON.stringify(d), 'utf8'), { level: 6 })); const back = load(outF + '.tmp'), orig = load(baseF);
const strip = (x) => { const c = clone(x); c.design.pages = null; c.design.assets.css = null; c.design.settings.headSettings = null; return JSON.stringify(c); };
report.imagesFontsScriptsSettingsUnchanged = strip(back) === strip(orig); report.pages = `${orig.design.pages.children.length} -> ${back.design.pages.children.length}`;
console.log(JSON.stringify(report, null, 1)); if (!report.imagesFontsScriptsSettingsUnchanged) { fs.unlinkSync(outF + '.tmp'); throw new Error('verification failed; nothing written'); }
fs.renameSync(outF + '.tmp', outF); console.log('written', outF, fs.statSync(outF).size, 'bytes');
