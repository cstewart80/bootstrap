# GWIGL charter — Bootstrap Studio import

The charter and membership pages are ordinary HTML with shared CSS and JavaScript. Their content is present in the HTML files; React, JSX, Babel, npm, and a build step are not required.

## Files

- `charter.html` — the charter, hero, navigation, and founder card.
- `membership.html` — the pledge form, live Winger ID preview, and confirmation dialog.
- `assets/css/gwigl.css` — original design tokens and component styles, plus responsive layout and native control states.
- `assets/js/gwigl.js` — form validation, preview updates, dialog controls, and success messages.
- `assets/img/`, `assets/fonts/`, `assets/icons/` — local assets. Fonts were extracted from the supplied bundled HTML; its font notices remain in the CSS.

## Import

1. Open your existing `.bsdesign` project in Bootstrap Studio.
2. Drag **both HTML files** into the application, keeping the `assets` folder beside them on disk.
3. Enable parsing into components and scanning for assets; import the shared stylesheet, script, and detected assets.
4. Preview both pages and save the design.

Official instructions: https://bootstrapstudio.io/docs/html.html#importing-html

The pages can also be opened directly in a browser from this folder. Keep the `gwigl-page` class on each page's body, and keep the control IDs and `data-*` attributes when editing: the shared script uses them. The stylesheet contains page-scoped rules to preserve the source layout alongside Bootstrap's defaults.

## Behavior and verification

The original charter text and desktop styling are preserved. The single React screen switch is now navigation between two editable HTML pages. The pledge flow retains name validation, all three required pledges, era and member-kind selection, the Slayton glow switch, live ID preview, confirmation, and the success toast. Narrow screens use a stacked layout.

Like the source, this is a browser-only pledge demonstration. It does not submit a membership record to a server. The original Terms of Use and Privacy Policy placeholder links remain unchanged.

Verified in Chromium: complete pledge flow, invalid/blank inputs, keyboard dialog navigation, local-file use, blocked session storage, no external network requests, and layouts at 320, 390, 768, and 1280 pixels. Also checked with Bootstrap 5.3.8 CSS applied. Import and save inside Bootstrap Studio itself have **not** been tested.

Original source files were left unchanged; this folder is the converted copy.
