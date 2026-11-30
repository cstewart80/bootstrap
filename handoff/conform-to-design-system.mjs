// Apply the conformance handoff to a Bootstrap Studio export, not the archive.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Optional: --site <folder> runs against another copy of the site (used for testing).
const siteArg = process.argv.indexOf('--site');
const site = siteArg > -1 ? pathToFileURL(process.argv[siteArg + 1].replace(/[\\/]*$/, '/')) : new URL('../index.html/', import.meta.url);
const dry = process.argv.includes('--dry-run');
let changed = 0;
function update(path, transform) {
  const file = new URL(path, site);
  const before = readFileSync(file, 'utf8');
  const after = transform(before);
  if (before === after) return;
  console.log(path);
  if (!dry) writeFileSync(file, after);
  changed++;
}

// A Bootstrap Studio export writes the design's own stylesheets (golden-wings-2.css, styles-1.css, styles-2.css)
// and one sheet per font family. The site links exactly two: fonts.css, then golden-wings.css. Rebuild those two
// from the export, in the order Bootstrap Studio loads them, so the design stays the single source of the styles.
const cssDir = new URL('assets/css/', site);
const DESIGN_NAMES = ['golden-wings-2.css', 'styles-1.css', 'styles-2.css'];
// Join them in the order the exported pages link them, which is the order Bootstrap Studio loads them.
const linked = (() => { for (const n of readdirSync(site)) { if (!n.endsWith('.html')) continue; const found = [...readFileSync(new URL(encodeURIComponent(n), site), 'utf8').matchAll(/<link\b[^>]*href="[^"]*\/(golden-wings-2|styles-1|styles-2)\.css/g)].map(m => m[1] + '.css'); if (found.length === DESIGN_NAMES.length) return found; } return null; })();
const DESIGN_SHEETS = linked || ['styles-1.css', 'styles-2.css', 'golden-wings-2.css'];
const KEEP = new Set(['fonts.css', 'golden-wings.css', 'styles.css', ...DESIGN_SHEETS]);
if (existsSync(cssDir) && DESIGN_SHEETS.every(n => existsSync(new URL(n, cssDir)))) {
  const merged = DESIGN_SHEETS.map(n => `/* ===== from ${n} ===== */\n${readFileSync(new URL(n, cssDir), 'utf8').trim()}\n`).join('\n');
  const fontSheets = readdirSync(cssDir).filter(n => n.endsWith('.css') && !KEEP.has(n) && /@font-face/.test(readFileSync(new URL(encodeURIComponent(n), cssDir), 'utf8'))).sort();
  const fonts = fontSheets.map(n => readFileSync(new URL(encodeURIComponent(n), cssDir), 'utf8').trim().replace(/format\((['"])otf\1\)/g, "format('opentype')")).join('\n\n') + '\n';
  console.log(`rebuild golden-wings.css from ${DESIGN_SHEETS.join(', ')}; fonts.css from ${fontSheets.length} font sheets`);
  if (!dry) {
    writeFileSync(new URL('golden-wings.css', cssDir), merged);
    if (fontSheets.length) writeFileSync(new URL('fonts.css', cssDir), fonts);
    for (const n of [...DESIGN_SHEETS, 'styles.css', ...fontSheets]) rmSync(new URL(encodeURIComponent(n), cssDir), { force: true });
  }
  changed++;
}

for (const name of readdirSync(site)) {
  if (!name.endsWith('.html') || name === 'index-2.html') continue;
  update(name, html => {
    if (!html.includes('golden-wings.css') && html.includes('http-equiv="refresh"')) return html;
    if (!/<link\b[^>]*href="[^"]*\.css/.test(html.replace(/fonts\.googleapis\.com[^"]*/g, ''))) return html; // standalone page with its own styles (404.html)
    const stylesheet = '    <link rel="stylesheet" href="/assets/css/fonts.css">\n    <link rel="stylesheet" href="/assets/css/golden-wings.css">';
    return html.replace('data-bs-theme="dark"', 'data-bs-theme="light"')
      .replace(/^[ \t]*<link\b[^>]*href="[^"]*(?:\/(?:golden-wings(?:-2)?|styles(?:-[12])?|fonts|bss-overrides|Pacifico|Airstream|Comma(?:%20| )Sans|Helvetica(?:%20| )GW|Monument(?:%20| )Extended|Redondo(?:%20| )Ave|Special(?:%20| )Elite)\.css|use\.typekit\.net\/vvd4xah\.css)(?:\?[^"]*)?"[^>]*>\r?\n/gmi, '')
      .replace('</head>', `${stylesheet}\n</head>`)
      .replace(/(class="gw-footer__logo" src="\/assets\/img\/brand\/)logo-consolidated\.webp(?:\?[^"]*)?/g, '$1logo-mark-wink.webp')
      .replace(/^[ \t]*<script\b[^>]*src="[^"]*\/handoff\/[^"]+\.mjs(?:\?[^"]*)?"[^>]*><\/script>\r?\n/gm, '')
      .replace(/^[ \t]*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/bootstrap@5\.3\.3\/dist\/js\/bootstrap\.bundle\.min\.js"><\/script>\r?\n/gm,
        tag => html.includes('bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js') ? '' : tag)
      .replace(/<meta\b[^>]*>/gi, tag => tag.replaceAll('title-card.png', 'poster-2026.png')
        .replace(/(?:53-year|five-decade) career/gi, '55-year career').replace('Queen nis', 'Queen is'))
      .replace(/\bclass="([^"]*)"/g, (attr, classes) => {
        const old = classes.split(/\s+/);
        const kept = old.filter(c => c !== 'gw-title--akira' && !/^rounded(?:-|$)/.test(c));
        if (name.startsWith('journey-') && kept.includes('gw-prose') && !kept.includes('gw-post-prose')) kept.push('gw-post-prose');
        return old.join(' ') === kept.join(' ') ? attr : `class="${kept.join(' ')}"`;
      })
      .replace(/#(?:000000|000)\b/gi, '#1A1208');
  });
}

update('assets/css/golden-wings.css', css => {
  if (!css.includes('--font-script-test:')) return css;
  const faces = [
    ['Redondo Ave', 'RedondoAve-Regular.ttf', 'truetype', 400],
    ['Redondo Ave', 'RedondoAve-Bold.ttf', 'truetype', 700],
    ['Comma Sans', 'CommaSans-Regular.woff2', 'woff2', 400],
    ['Pacifico', 'Pacifico-14a97d648a236b5034bfe92b6620be95.ttf', 'truetype', 400],
  ].map(([family, file, format, weight]) =>
    `@font-face {\n  font-family: "${family}";\n  src: url("../fonts/${file}") format("${format}");\n  font-weight: ${weight};\n  font-style: normal;\n  font-display: swap;\n}`).join('\n\n');
  return css.replace(':root {', `${faces}\n\n:root {`)
    .replace(/--font-script-test:[^;]*;/, '--font-script-small: "Redondo Ave",cursive;\n  --font-casual: "Pacifico",cursive;')
    .replace(/^\s*--font-title:[^;]*;/m, '')
    .replace(/--font-body:[^;]*;/, '--font-body: "Helvetica GW",Helvetica,Arial,sans-serif;\n  --font-prose: "Comma Sans",var(--font-body);')
    .replace('var(--font-script-test)', 'var(--font-script-small)')
    .replace(/\.gw-title--akira\s*\{[^}]*\}/, '.gw-post-prose {\n  font-family: var(--font-prose);\n}');
});
console.log(`${dry ? 'Would change' : 'Changed'} ${changed} files.`);
