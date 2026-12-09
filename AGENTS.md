# Repository Guidelines

## Project Structure & Module Organization

Golden Wings is a Bootstrap Studio static website ([README.md](README.md)). The export lives in `index.html/`, a directory containing the homepage, other pages, and `assets/{css,js,fonts,img,video}/`; [wrangler.toml](wrangler.toml) selects it as the asset root. Root-level HTML files are separate copies.

- `handoff/`: export cleanup, media, link, and redirect utilities.
- `screener-worker/src/`: separate screener service; see its [package.json](screener-worker/package.json).
- `src/bootstrap/`: ancillary Python scaffold, not the website entry point ([source](src/bootstrap/__init__.py)).

Keep visual edits in the Bootstrap Studio design and export them; generated CSS edits can be overwritten. Preserve media, icons, `_redirects`, and `.assetsignore` after exports ([README.md](README.md)).

## Build, Test, and Development Commands

Run from the repository root unless stated otherwise:

- `python -m http.server 8000 --bind 127.0.0.1 --directory index.html`: preview the export locally; options verified with `python -m http.server --help`.
- `node handoff/conform-to-design-system.mjs --dry-run`: preview export cleanup. Remove `--dry-run` to apply it ([script](handoff/conform-to-design-system.mjs)).
- `npm run redirects`: regenerate redirect files ([script](handoff/make-redirects.mjs)).
- `npm run handoff`: run image and link dry runs ([package.json](package.json)). Currently fails with `EISDIR` because the [link scanner](handoff/fix-local-links.mjs) treats `index.html/` as a file; this is not a passing validation command.
- In `screener-worker/`, `npm run dev` starts local service development ([manifest](screener-worker/package.json)).

## Coding Style & Naming Conventions

Match surrounding code: two-space indentation in JavaScript/CSS and four spaces in exported HTML. Use ES modules for `.mjs` utilities. Follow `journey-<slug>.html`, `gw-*` classes, and `data-gw-*` attributes ([examples](index.html/assets/js/golden-wings.js)). Keep stylesheet order `bootstrap.min.css`, `fonts.css`, then `golden-wings.css` ([README.md](README.md)). Avoid unrelated reformatting.

## Testing Guidelines

The root and worker manifests define no test or lint scripts. No established test naming convention or coverage threshold was found in tracked files (`git ls-files '*test*' '*spec*'`).

Run the export cleanup dry run. Check changed pages at desktop and phone widths, including navigation, fonts, images, video controls, and relevant forms. Record commands, results, and untested behavior; distinguish missing local media from code defects.

## Commit & Pull Request Guidelines

Recent history uses short, descriptive subjects, such as “Consolidate site CSS into golden-wings.css and fonts.css” (`git log -12 --pretty=format:'%s'`). Follow that style and keep commits focused.

For pull requests, explain the affected pages and behavior, link relevant issues, report validation, and include desktop/mobile screenshots for visual changes. Identify generated export changes explicitly.
