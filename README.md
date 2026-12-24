# Shavora

Live website: https://shahzer7.github.io/navora/

Static directory of 100 US liberal arts colleges with application deadlines, international student funding and official source links. Original lavender palette, SVG campus illustration, tulip symbol and path-drawn wordmark. No external UI or icon libraries.

GitHub Pages deploys the main branch root automatically. The deployment files in this package belong at the repository root.

College data is a December 13, 2026 research snapshot. Preserve the cycle evidence and review notes when updating dates. Shortlists are stored only in the visitor’s browser.

## Development

Run `python3 -m http.server 4173` from this repository and open http://localhost:4173. Run `node check.mjs` and `node --check app.mjs` to verify the code. No install or build step is required.

## Credits

Developed by Hasan Nawaz Shahzer. Designed by Jannatul Ferdous Rawha.

## Custom domain

No domain is currently registered for this project. Keep GitHub Pages on the existing URL until ownership and DNS are configured. Do not add an unowned domain to CNAME or Pages settings.

## Research and accessibility

Read [AUDIT.md](AUDIT.md) for the findings, completed repairs and remaining limitations. [directory.html](directory.html) contains all 100 records without JavaScript.

When changing colleges.json, preserve immutable college IDs, update source/cycle notes, run `node build-directory.mjs`, then `node check.mjs`. Commit directory.html with the data change. The source-check workflow checks this consistency on pushes and pull requests.

## 200-college research build

The current directory contains 200 publisher listings. Research remains in progress: see RESEARCH-200.md for exact coverage. CDS H6 aid averages and C9 SAT percentiles preserve the reporting cohort and source; missing figures are not zero. Run `node build-directory.mjs`, `node check.mjs`, and `node --check app.mjs` in the published root layout. Commit both generated `directory.html` and `navora-200-research.csv` after data edits. In the local project layout, scripts use dist/ automatically.
