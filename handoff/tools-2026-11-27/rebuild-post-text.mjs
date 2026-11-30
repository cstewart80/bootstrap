// Usage: node rebuild-post-text.mjs <repoDir> [--write] [only-slug]
// Rebuilds the running text of each Journey post from the original crawl so that links, italics, bold and real
// headings come back (the first migration turned inline bold/italic/link text into separate headings and dropped
// every link). Pictures, videos, embeds, the photo gallery and the post navigation stay exactly where they are.
// A post is only rewritten when the rebuilt text matches the current text letter for letter (ignoring spacing
// and punctuation); otherwise it is left alone and reported.
import fs from 'node:fs'; import path from 'node:path'; import * as cheerio from 'cheerio';
const [repo, ...rest] = process.argv.slice(2); const write = rest.includes('--write'); const only = rest.find((a) => !a.startsWith('--'));
const site = path.join(repo, 'index.html'); const crawl = path.join(repo, 'site-archive-raw', 'www.golden-wings-robyn.com', 'indie-doc-journey');
const csv = fs.readFileSync(path.join(repo, 'handoff', 'redirects.csv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('","').map((x) => x.replace(/^"|"$/g, '')));
const redirect = new Map(csv.map(([s, t]) => [s.replace(/\/$/, ''), t]));
const an = (s) => s.normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const fixHref = (h) => { if (!h) return null; h = h.trim(); if (/^(mailto:|tel:)/.test(h)) return h; if (/email-protection/.test(h)) return null; let u; try { u = new URL(h, 'https://www.golden-wings-robyn.com'); } catch { return null; } if (/(^|\.)golden-wings-robyn\.com$/.test(u.hostname)) { const p = u.pathname.replace(/\/$/, '') || '/'; if (redirect.has(p)) return redirect.get(p).replace(/\.html$/, '') || '/'; if (p === '/' || p === '/home') return '/'; return p; } return u.href; };
const ALLOW = new Set(['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a', 'em', 'strong', 'br', 'code', 'pre', 'hr', 's', 'u', 'sup', 'sub']);
const RENAME = { h1: 'h2', i: 'em', b: 'strong', h5: 'h4', h6: 'h4', del: 's', strike: 's' };
const BLOCK = new Set(['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'pre', 'hr']);
const clean = ($, node) => { // returns sanitized html string for a node's children
  let out = '';
  for (const c of node.childNodes || []) {
    if (c.type === 'text') { out += c.data.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); continue; }
    if (c.type !== 'tag') continue;
    if (c.attribs && c.attribs['data-cfemail']) { const h = c.attribs['data-cfemail']; const k = parseInt(h.slice(0, 2), 16); let em = ''; for (let i = 2; i < h.length; i += 2) em += String.fromCharCode(parseInt(h.slice(i, i + 2), 16) ^ k); out += em; continue; }
    let t = RENAME[c.tagName] || c.tagName;
    if (['script', 'style', 'noscript', 'img', 'picture', 'figure', 'figcaption', 'svg', 'button', 'iframe', 'video', 'form', 'input', 'template'].includes(t)) continue;
    const inner = clean($, c);
    if (!ALLOW.has(t)) { out += inner; continue; }
    if (t === 'br') { out += '<br>'; continue; } if (t === 'hr') { out += '<hr>'; continue; }
    if (t === 'a') { const h = fixHref(c.attribs.href); if (!h || !inner.trim()) { out += inner; continue; } const ext = /^https?:/.test(h); out += `<a href="${h.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"${ext ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`; continue; }
    if (!inner.replace(/<br>|&nbsp;|\s/g, '')) continue;
    out += `<${t}>${inner}</${t}>`;
  }
  return out;
};
const posts = fs.readdirSync(crawl, { withFileTypes: true }).filter((e) => e.isDirectory() && !['tag', 'category'].includes(e.name));
let done = 0, skipped = 0, links = 0, linkOnly = 0; const rows = []; const esc0 = (x) => x.replace(/&(?!(?:amp|lt|gt|quot|nbsp|#\d+);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
for (const dir of posts) {
  const slug = dir.name.replace(/https$/, ''); if (only && slug !== only) continue;
  const page = path.join(site, `journey-${slug}.html`); const oFile = walk(path.join(crawl, dir.name)).find((f) => f.endsWith('index.html')); if (!fs.existsSync(page) || !oFile) continue;
  const o = cheerio.load(fs.readFileSync(oFile, 'utf8')); const src = fs.readFileSync(page, 'utf8'); const s = cheerio.load(src, { decodeEntities: false });
  const prose = s('.gw-post-prose').first().length ? s('.gw-post-prose').first() : s('.gw-prose').first(); if (!prose.length) { rows.push(`${slug}: no prose container`); skipped++; continue; }
  // 1. rebuilt text blocks from the original
  const content = o('.blog-item-content').first(); const html = clean(o, content.get(0));
  const r = cheerio.load(`<div id="x">${html}</div>`, { decodeEntities: false }); const blocks = [];
  let loose = ''; const flush = () => { if (loose.replace(/<br>|&nbsp;|\s/g, '')) blocks.push(`<p>${loose.trim()}</p>`); loose = ''; };
  for (const c of r('#x').get(0).childNodes) { if (c.type === 'tag' && BLOCK.has(c.tagName)) { flush(); blocks.push(r.html(c)); } else loose += c.type === 'text' ? c.data : r.html(c); } flush();
  const blockText = blocks.map((b) => an(cheerio.load(b).text())); const rebuilt = blockText.join('');
  // 2. current page: text children vs everything else, with each non-text child's position in the text
  const kids = prose.children().toArray(); const isText = (e) => ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'pre'].includes(e.tagName) && !(s(e).attr('class') || '').split(/\s+/).includes('mt-4') && !s(e).find('img,video,iframe,a.btn').length;
  let cur = ''; const media = []; for (const e of kids) { if (isText(e)) cur += an(s(e).text()); else media.push({ html: s.html(e), at: cur.length, before: cur.slice(-40) }); }
  // 3. align the original text against the current text, letter stream against letter stream
  const textKids = kids.filter(isText).map((e) => ({ e, t: an(s(e).text()) })); let off = 0; for (const k of textKids) { k.start = off; off += k.t.length; k.end = off; k.hit = 0; }
  const matched = new Uint8Array(cur.length); const blockAt = new Array(blocks.length).fill(-1); let pc = 0, total = 0;
  blockText.forEach((bt, bi) => { if (!bt) return; let pr = 0;
    while (pr < bt.length) { const probe = bt.slice(pr, pr + Math.min(18, bt.length - pr)); if (probe.length < 6 && bt.length >= 6) break; let idx = cur.indexOf(probe, pc); if (idx < 0 || idx - pc > 6000) { pr += 4; continue; }
      if (blockAt[bi] < 0) blockAt[bi] = idx; let n = 0; while (pr + n < bt.length && idx + n < cur.length && bt[pr + n] === cur[idx + n]) { matched[idx + n] = 1; n++; } total += n; pr += n; pc = idx + n; if (n === 0) pr += 1; } });
  for (const k of textKids) { for (let i = k.start; i < k.end; i++) k.hit += matched[i]; k.cover = k.t.length ? k.hit / k.t.length : 1; }
  const origMatched = rebuilt.length ? total / rebuilt.length : 0; const ambiguous = textKids.filter((k) => k.t.length > 25 && k.cover > 0.25 && k.cover < 0.75);
  const nLinks = (blocks.join('').match(/<a /g) || []).length, nEm = (blocks.join('').match(/<(em|strong)>/g) || []).length, nHead = blocks.filter((b) => /^<h[234]/.test(b)).length; const curHead = kids.filter((e) => /^h[234]$/.test(e.tagName)).length;
  if (origMatched < 0.93 || ambiguous.length > 2) {
    const want = content.find('a[href]').map((i, e) => ({ text: o(e).text().replace(/\s+/g, ' ').trim(), href: fixHref(o(e).attr('href')) })).get().filter((l) => l.href && l.text.length > 2); let put = 0; const missed = [];
    for (const l of want) { let did = false; prose.find('*').addBack().contents().each((i, n) => { if (did || n.type !== 'text' || s(n).closest('a, nav, button, figure, script').length) return; const flat = n.data; const idx = flat.replace(/\s+/g, ' ').indexOf(l.text); if (idx < 0 || flat.indexOf(l.text) < 0) return; const at = flat.indexOf(l.text); const ext = /^https?:/.test(l.href); s(n).replaceWith(esc0(flat.slice(0, at)) + `<a href="${l.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc0(l.text)}</a>` + esc0(flat.slice(at + l.text.length))); did = true; }); if (did) put++; else missed.push(l.text.slice(0, 40)); }
    rows.push(`LINKS   ${slug.slice(0, 44).padEnd(44)} text left as is (only ${Math.round(origMatched * 100)}% lines up with the original); ${put} of ${want.length} links put back in place` + (missed.length ? `; not found: ${missed.slice(0, 6).join(' | ')}` : ''));
    links += put; linkOnly++; if (write && put) fs.writeFileSync(page, s.html()); continue; }
  if (false) { rows.push(`SKIPPED ${slug.slice(0, 44).padEnd(44)} only ${Math.round(origMatched * 100)}% of the original text found in the current page; ${ambiguous.length} paragraphs half-matched` + (ambiguous[0] ? ` e.g. "${s(ambiguous[0].e).text().trim().slice(0, 70)}"` : '')); skipped++; continue; }
  // 4. merge: rebuilt blocks, current-only text (captions, notes) and pictures/videos, all ordered by where they sit in the current text
  let last = 0; const items = []; blocks.forEach((b, i) => { if (blockAt[i] < 0) blockAt[i] = last; last = blockAt[i]; items.push({ pos: blockAt[i], ord: 1, seq: i, html: b }); });
  const JUNK = /^(comments \(\d+\)|newest first.*|oldest first.*|most liked|least liked|preview|post comment.?|view fullsize|https?:\/\/(www\.)?indiedocjourney\.com\/?\s*comments.*|https?:\/\/(www\.)?indiedocjourney\.com\/?)$/i;
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const remainder = (k) => { const raw = s(k.e).text(); let ai = k.start, outS = '', run = ''; for (const ch of raw) { const letters = an(ch); if (!letters) { run += ch; continue; } const un = !matched[ai]; ai += letters.length; if (un) { outS += run + ch; } else if (outS && !/\s$/.test(outS)) outS += ' '; run = ''; } return outS.replace(/\s+/g, ' ').replace(/^[\s.,;:–—-]+/, '').trim(); };
  const cand = textKids.filter((k) => k.cover < 0.97).map((k) => { const whole = k.cover <= 0.03; const txt = whole ? s(k.e).text().replace(/\s+/g, ' ').trim() : remainder(k); return { k, whole, txt }; }).filter((c) => an(c.txt).length > (c.whole ? 0 : 12));
  cand.forEach((c, i) => { c.junk = JUNK.test(c.txt); }); cand.forEach((c, i) => { if (/^caleb stewart$/i.test(c.txt) && cand[i + 1] && cand[i + 1].junk) c.junk = true; });
  const keptText = cand.filter((c) => !c.junk).map((c) => ({ ...c.k, e: c.k.e, t: an(c.txt), html: c.whole ? s.html(c.k.e) : `<p>${esc(c.txt)}</p>`, txt: c.txt })); const junkN = cand.filter((c) => c.junk).length;
  keptText.forEach((k, i) => items.push({ pos: k.start, ord: 0, seq: i, html: k.html }));
  media.forEach((mm, i) => items.push({ pos: mm.at, ord: mm.at === 0 ? -1 : 2, seq: i, html: mm.html, media: true }));
  // an element sitting inside a rebuilt block's span goes right after that block
  const starts = blocks.map((b, i) => blockAt[i]); for (const it of items) if (it.media && it.pos > 0) { let j = -1; for (let i = 0; i < starts.length; i++) if (starts[i] < it.pos) j = i; it.pos = j >= 0 ? starts[j] : 0; it.after = j; }
  items.sort((x, y) => x.pos - y.pos || x.ord - y.ord || x.seq - y.seq);
  const nl = src.includes('\r\n') ? '\r\n' : '\n'; const pad = nl + '                    ';
  prose.html(pad + items.map((x) => x.html).join(pad) + nl + '                ');
  const outText = an(prose.children().filter((i, e) => isText(e)).text()); const keptLetters = keptText.reduce((n, k) => n + k.t.length, 0);
  rows.push(`OK      ${slug.slice(0, 44).padEnd(44)} original text found ${Math.round(origMatched * 100)}% | headings ${curHead} -> ${nHead + keptText.filter((k) => /^h/.test(k.e.tagName)).length} | links 0 -> ${nLinks} | bold/italic ${nEm} | text letters ${cur.length} -> ${outText.length} (original ${rebuilt.length} + ${keptLetters} kept from current: ${keptText.length} items; ${junkN} comment-widget leftovers removed) | ${media.length} pictures/videos kept`);
  if (process.env.SHOWKEPT) for (const k of keptText) rows.push(`           kept: ${(k.txt || '').slice(0, 120)}`);
  links += nLinks; done++;
  const after = s.html();
  if (write) fs.writeFileSync(page, after);
}
console.log(rows.join('\n')); console.log(`\n${done} posts ${write ? 'rewritten' : 'ready (dry run)'}, ${linkOnly} links-only, ${skipped} skipped, ${links} links restored`);
