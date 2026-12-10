# Golden Wings: Bootstrap Studio export

Bootstrap 5.3 pages with the Golden Wings design system on top.

## Current production deployment

Production uses the current Bootstrap Studio export at the repository root: the HTML files and `assets/`. It is deployed to `golden-wings-robyn.com` and `www.golden-wings-robyn.com` using `wrangler.production.toml`. The existing `wrangler.toml` still describes the separate development deployment.

```sh
npm run check:production
npm run deploy:production
```

The production preparation script creates `.wrangler/production-assets/`, restores Journey videos and poster images from the existing local export backups, preserves historical page redirects, and fixes exported asset references and duplicate Bootstrap loading. It leaves the Bootstrap Studio source and original export files untouched. These commands use the pinned project-local Wrangler version.

The root `robots.txt` is intentionally permissive (`User-agent: *`, `Allow: /`); production preparation preserves those rules and refreshes its sitemap URL. `home.html` remains available as a compatibility copy of the homepage with the root URL as its canonical, but is excluded from the sitemap.

The package also generates `sitemap.xml` from its indexable pages and `robots.txt` with the sitemap address. Canonical and Open Graph URLs use the live site's final HTTPS, non-www, extensionless addresses. Error pages and pages already marked `noindex` are omitted from the sitemap. Changes happen in the deployment package; Bootstrap Studio remains the source for page content and design.

## Google Search Console automation

Use Google's own Search Console REST API through the dependency-free Python helper:

```powershell
uv run --no-project python handoff/search_console.py
```

The default `run` command does the complete workflow: refresh the saved login, find the verified property, download the live sitemap, register it if missing, check every live sitemap URL, retrieve page/query performance, and write `.wrangler/search-console/report.md` plus JSON and CSV details. It reuses successful URL inspections from the previous hour when resuming an interrupted run. It uses the live sitemap rather than an unpublished local export. No secrets are printed.

Each run also checks the actual HTTP response, final destination, canonical, robots directives, page title, and incoming links from other sitemap pages. The report gives per-page actions and direct Google inspection links, separating site edits from pages ready for Google's next crawl. `actions.json` contains the same evidence and instructions in structured form.

To perform Search Console cleanup and generate that action report in one command:

```powershell
uv run --no-project python handoff/search_console.py repair
```

`repair` resubmits the published sitemap and removes only the three known obsolete registrations (`sitemap-0.xml`, HTTPS www sitemap, and HTTP www sitemap). It saves their previous records before removal and verifies the remaining registrations. It does not delete pages or remove URLs from Google's index. The receipt is `.wrangler/search-console/repair-receipt.json`. Page titles and visible links remain authored in Bootstrap Studio; the report names the affected page and required edit.

`status` discovers the verified Golden Wings property and reads its submitted sitemaps. `audit` inspects the URLs in `.wrangler/production-assets/sitemap.xml` and saves Google's indexed-page status, selected canonical URLs, and last crawl times to `.wrangler/search-console/inspections.csv` and `inspections.json`. `performance` saves the latest requested 28-day page/query report; use `--start-date YYYY-MM-DD --end-date YYYY-MM-DD` for a specific period. All reports stay in the git-ignored `.wrangler/search-console/` directory. These results describe Google's stored index; URL inspection is not a live crawl or an indexing request.

Provide an OAuth access token through the `GOOGLE_SEARCH_CONSOLE_ACCESS_TOKEN` environment variable (Windows User scope is also supported), `--token-file <local-file>`, or `--credentials <authorized-user-json>`. Never put the token itself in command arguments or source files. Refresh credentials must include `client_id`, `client_secret`, and `refresh_token`. Existing Google Cloud application-default credentials are tried only as a fallback; `cloud-platform` permission and API keys alone do not grant Search Console access. The helper requires `webmasters.readonly` for reports or `webmasters` to submit the sitemap.

After the updated sitemap has actually been deployed, this command submits its existing public URL:

```powershell
python handoff/search_console.py submit
```

Submission does not guarantee crawling or indexing. The helper does not delete existing properties or sitemaps. API documentation: [Search Console reference](https://developers.google.com/webmaster-tools/v1/api_reference_index), [authorization](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing), and [URL inspection](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect).

Migration backups are in `backups/production-migration-20261208/`, including the previous Worker script, deployment metadata, and routing configuration. The two old main-domain wildcard routes to `golden-wings-robyn-home` were removed so the production Worker's custom domains receive requests directly. The older import instructions below refer to the prior, unminified `index.html/` export layout.

## Import into Bootstrap Studio
1. New design → Blank (Bootstrap 5).
2. File → Import → **Website**, and pick this folder. Or drag the folder into the Design panel.
3. Export into the `index.html` directory, the static asset root for Wrangler. Run `node handoff/conform-to-design-system.mjs --dry-run` to preview the mechanical cleanup, then run it without the flag. The script rebuilds the site's two stylesheets from the export: the design's `golden-wings-2.css`, `styles-1.css`, and `styles-2.css` are joined, in that order, into `golden-wings.css`, and the per-font sheets are joined into `fonts.css`. It then removes the exported originals and relinks every page. Every page links three stylesheets in this order: `bootstrap.min.css`, `fonts.css`, `golden-wings.css`. Keep `golden-wings.css` last. Edit styles in the design, not in `golden-wings.css`, or the next export will overwrite them. After an export, check that `assets/video/journey/`, `_redirects`, `.assetsignore`, `favicon.ico`, and the PNG icons in `assets/img/` are still present.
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
