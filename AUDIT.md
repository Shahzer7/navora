# Shavora audit and repair log

Reviewed 13 December 2026. This is a review of the current source, research dataset and observed browser behavior, not a claim that every possible defect has been found. The earlier mobile/glass update was published and verified first at commit c902182163a68c81db68c63e11bfec431bf15f35.

## Findings addressed in this release

| Finding | Impact | Change | Verification |
|---|---|---|---|
| Mobile results required sideways table scrolling. | Dates and funding were difficult to compare on phones. | College and deadline rows become labeled cards below 720px; desktop tables remain. | Browser checks at 390px and 320px; native row/cell roles retained. |
| Research caveats were mostly inside detail dialogs. | Visitors could mistake unversioned dates for confirmed current-cycle deadlines. | Added a research snapshot notice above results and a direct filter for 41 records with extra review notes. | Browser review-filter check returns 41 colleges. This improves disclosure; it does not resolve the underlying source conflicts. |
| An em dash displayed as “Not offered.” | A missing/unlisted round could be mistaken for proof that a college does not offer it. | Display now says “Not listed,” matching the dataset’s stated uncertainty. | Source inspection and rendered results. |
| Shortlists were persisted by ranking number. | A future reranking could silently change which college a saved number represents. | Added immutable college IDs, stored IDs under navora-shortlist and migrated existing numeric selections. | Unique-ID validation; browser save/reload check. Keep each ID unchanged during future rank edits. |
| Saving rerendered the button and dialog content. | Keyboard focus could disappear, especially inside details. | Save states update in the existing dialog; results restore focus to the saved button or heading. | Keyboard Enter preserves the active Save button and aria-pressed state; reload restores the saved college. |
| Validation omitted several fields used during rendering. | Incomplete data could pass validation and then fail in the UI. | Validate IDs, review/cycle/funding strings, dates, source arrays and their HTTPS URLs. | Added malformed-field, duplicate-ID and unsafe-additional-source regression checks. |
| Search distinguished straight and curly apostrophes. | “Saint John's” did not reliably match “Saint John’s.” | Normalize punctuation, accents, ampersands and case for search. | Native regression check and browser search. |
| Filters were lost on reload and could not be shared. | Visitors had to repeat their search. | Filter values are encoded in the URL and restored on reload/back navigation; unknown select values are rejected. | Browser reload check and URL inspection. Shortlists remain private to the browser. |
| The no-JavaScript path offered only a raw JSON file. | A failed script or disabled JavaScript left no friendly directory. | Added directory.html with all 100 records, source links and cycle notes; linked from footer and noscript text. | Generated page has 100 articles and no scripts. |
| No automated source checks ran on commits. | Later edits could break validation or leave the static directory stale. | Added a read-only GitHub Actions workflow for syntax, data/logic assertions and generated-directory consistency. | Check its GitHub run before treating the CI setup as verified. |
| Some secondary labels were too small/light. | Decorative styling competed with readability. | Increased key mobile labels and darkened secondary card labels. | Visual review; this is not a complete contrast or assistive-technology certification. |
| Publisher rank and list position were treated identically. | The final Niche listing lacks a visible numerical badge. | Tables say list position; college 100’s detail caption explicitly uses list position. | Dataset flag and rendered caption. |
| Search previews lacked explicit sharing metadata. | Link previews had limited context. | Added canonical and Open Graph title, description and URL metadata for the current public address. | Source check. A dedicated social preview image remains optional. |
| An unused round export and unused download-state attribute remained. | Small amounts of avoidable code increased maintenance noise. | Removed both. | Syntax/data checks. |

## Remaining limitations and how to resolve them

| Priority | Drawback / limit | Solution / next action |
|---|---|---|
| High | All 41 initially flagged colleges have been rechecked, including a second pass over 38 on December 15; 35 retain review flags. Six application-date caveats across the two passes have current-cycle supporting evidence. Other records can still rely on unversioned official pages. Some pages disagree, and some evidence is from an earlier cycle. | Reconfirm each affected admission and aid rule with a current official page or college response; record the exact cycle and checked date. Never change “Not verified” into a guessed deadline. |
| High | Funding amounts, country restrictions, family-contribution rules and award eligibility can change. | Recheck the linked international aid page before applications; model restrictions explicitly only after current evidence is obtained. Existing summaries are not guarantees of an award. |
| Medium | Research is a manual December 2026 snapshot rather than a live admissions feed. | Assign a data editor and review checklist before each application cycle; regenerate directory.html and run checks after edits. Automated scraping alone would not resolve contradictory pages. |
| Medium | One publisher’s list is not a universal measure of fit or academic quality. | Keep Niche attribution; add subject/location/cost data from identified sources before building richer comparison filters. |
| Medium | Browser-only shortlists do not sync across devices and can be removed by privacy settings. | Existing JSON export provides a backup. Add a validated import flow or an account/sync service only if cross-device use is needed. No account infrastructure was added in this pass. |
| Medium | College dialogs have no individual shareable profile URLs; deadline sorting and date-window filtering are absent. | Add stable-ID profile links and structured, cycle-confirmed deadline fields before offering reliable date sorting or calendar exports. |
| Medium | The stylesheet has accumulated design overrides (roughly 49KB before the audit’s mobile-card rules). | Consolidate by component and breakpoint, with desktop/mobile visual checks. A broad CSS rewrite was deferred to avoid combining unrelated regression risk with data/state repairs. |
| Medium | Blur effects and the approximately 545KB tulip image can cost more on low-end phones or slow connections. Four self-hosted font files add approximately 253KB. | Keep reduced-motion/transparency fallbacks; measure real mobile performance, then produce WebP/AVIF and WOFF2 assets if those measurements justify it. Existing assets are local and the tulip was already resized. |
| Medium | Keyboard paths were checked, but VoiceOver/NVDA and low-end physical devices were not fully tested. | Run screen-reader, zoom, contrast and physical-device checks before claiming full accessibility conformance. Mobile table/card semantics need special attention. |
| Medium | External official links can move or temporarily block automated requests. | Include link health in each editorial review and replace moved links with current official destinations. This audit did not certify every external URL as reachable. |
| Low | The custom .com domain is not owned. A .edu domain is restricted to eligible institutions. | Register an available domain first, verify ownership, then configure GitHub Pages and DNS. Do not set an unowned domain as CNAME. Current URL remains https://shahzer7.github.io/navora/. |
| Low | Multiple historical logo/vector assets remain available as design source material. | Move them into an archive if deployment size or repository clarity becomes a concern; they are not downloaded by the main page unless referenced. No new tulip was needed for these functional repairs. |
| Low | The private Sites preview is an older publication. | Use GitHub Pages as the current public source of truth; update or retire the separate preview deliberately if it is no longer needed. |

## Data maintenance

1. Keep a college’s `id` stable even when its rank or display name changes.
2. Record official sources and the precise application year. Preserve conflicting evidence in notes until resolved.
3. Run `node build-directory.mjs`, `node check.mjs` and `node --check app.mjs` in the GitHub repository root.
4. Commit the data, generated directory and any changed code together. Confirm both source checks and Pages deployment succeeded.
5. Recheck the live site’s filters, shortlist and one detail dialog.

## Follow-up research pass

All 41 flagged records were rechecked on 13 December 2026. See [VERIFICATION.md](VERIFICATION.md) for findings, official sources and unresolved questions. Corrections include Hendrix international May 12, W&J international March 1, DePauw international aid dates, Puget Sound scholarship values and removal of unsupported international round assumptions. The review filter now returns 38; flags were retained wherever source conflicts, entry-year ambiguity or funding eligibility remain. Follow-up evidence and totals are validated in the shared catalog module. The three resolved application-cycle caveats do not guarantee current scholarship amounts.

## December 15 follow-up

Revisited all 38 retained flags. Furman, Transylvania and Scripps now have additional current-cycle application evidence; 35 records retain review notes. New findings include Colgate CSS fee-waiver date disagreement, CMC international merit credential conflict, Willamette financial certification and award ceiling, F&M prior-cycle merit amount, and Lewis & Clark international ED II uncertainty. See VERIFICATION.md for the full evidence table. Fixed missing additional official source links in the plain HTML fallback, and distinguished the dataset update date from each college’s source-check date. Automated checks validate latest-pass totals and resolved records; flags remain where official evidence is insufficient.

## 200-listing expansion

Added explicit CDS H1/H6/C9 cohorts, source links and missing-data states; SATs are enrolled submitters across citizenships, never an invented international-admit distribution. Added a local arithmetic funding-gap planner and partial document checklist status. A closure notice supersedes Hampshire’s cached application/ranking listing. Service-academy routes are identified separately. There are 53 newly transcribed calendars, 7 H6 averages and 9 SAT records; remaining research is explicitly pending. No admissions-guaranteeing family contribution is claimed. See RESEARCH-200.md for coverage, caveats and outstanding verification.
