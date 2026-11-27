# Golden Wings: Bootstrap Studio export

Bootstrap 5.3 pages with the Golden Wings design system on top.

## Import into Bootstrap Studio
1. New design → Blank (Bootstrap 5).
2. File → Import → **Website**, and pick this folder. Or drag the folder into the Design panel.
3. Export into the `index.html` directory, the static asset root for Wrangler. Run `node handoff/conform-to-design-system.mjs --dry-run` to preview the mechanical cleanup, then run it without the flag. The script rebuilds the site's two stylesheets from the export: the design's `golden-wings-2.css`, `styles-1.css`, and `styles-2.css` are joined, in that order, into `golden-wings.css`, and the per-font sheets are joined into `fonts.css`. It then removes the exported originals and relinks every page. Every page links three stylesheets in this order: `bootstrap.min.css`, `fonts.css`, `golden-wings.css`. Keep `golden-wings.css` last. Edit styles in the design, not in `golden-wings.css`, or the next export will overwrite them. After the conform script, run `node handoff/migrate-seo.mjs`: it refills each page's title, description, canonical address, share image, structured data, analytics tag, and footer social links from the original crawl, and rewrites `sitemap.xml` and `robots.txt`. After an export, check that `assets/video/journey/`, `_redirects`, `.assetsignore`, `favicon.ico`, and the PNG icons in `assets/img/` are still present.
4. Fonts load locally from `assets/fonts/`. Body copy uses Helvetica GW, Journey posts use Comma Sans, and the footer sign-off uses Redondo Ave. No Adobe Fonts kit is required.

## Pages
- The export contains Home (`index.html`), Film (`synopsis.html`), credits, laurels, press, contact, Journey and its posts, and the legal pages. The similarly named HTML files at the repository root are not the deployed export.
- Run `node handoff/make-redirects.mjs` after changing redirect mappings. It writes `handoff/redirects.csv` for bulk import and `index.html/_redirects` for the retired site pages. Goldreels and SBIFF are separate products and are not redirected here.

## Styling
- Brand colors, fonts and square corners are mapped onto Bootstrap's CSS variables, so stock Bootstrap components already look on-brand.
- Brand pieces are classes you can apply in Bootstrap Studio's Attributes panel:
  - Buttons: `btn btn-gw` (gold), `btn-gw-red`, `btn-gw-ghost`, `btn-gw-light` (on dark), plus `btn-sm` / `btn-lg`
  - Section backgrounds: `bg-gw-cream`, `bg-gw-cream-light`, `bg-gw-gold`, `bg-gw-teal`, `bg-gw-navy`, `bg-gw-ink`; add `gw-grain` for film grain and `gw-on-dark` on dark sections
  - Type: `gw-eyebrow`, `gw-title`, `gw-lead`, `gw-prose`, `gw-post-prose`, `gw-script`, `gw-mono`
  - Pieces: `gw-plate`, `badge gw-badge` (`--red`, `--teal`, `--ink`, `--outline`), `card gw-card`, `gw-still`, `gw-subject`, `gw-rows`, `gw-quote`, `gw-frame`, `gw-tilt`, `gw-form`
- Spacing: `gw-section` is 80px top and bottom (56px on mobile).
- Behaviour: `assets/js/golden-wings.js` runs the Journey tag filter, the poster lightbox (a Bootstrap modal), the hero video pause button and the screener form.

## Reusable components
To reuse the nav, footer, buttons and cards, right-click them in Bootstrap Studio and choose **Copy to Library**.
