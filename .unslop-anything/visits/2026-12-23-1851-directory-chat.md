# Navora: directory and chat treatment

Verdict: Mobile navigation and source links were too cramped; enlarged funding inputs exceeded their form.
Stack: HTML/CSS/ES modules, Firebase and a Cloudflare Worker. Profile: web app with source.
Reviewed: Running college/university discovery, deadlines, funding, SAT & aid, Tracker, college details and Booboo. Four widths: 375, 768, 1280, 1920. Light and dark OS preferences use the existing light product theme.
Score: Before 17/24; after 18/24. Task path 3 → 3; Truth 3 → 3; Native fit 3 → 3; States 3 → 3; Access 2 → 3; Specificity 3 → 3.
Performance: Not profiled. No new dependencies, SDKs, external requests or paid services. Removed an unnecessary entrance observer; this is not a measured speed or concurrency claim.

## Method

Applied the [Unslop Anything treat workflow](https://github.com/erkamyaman/unslop-anything/blob/main/skills/unslop-anything/SKILL.md), reference revision `7fc2494c100267c7d3b0c7e4e6ce22dc1aa467eb`. Read the web, profiles, treatment, report, tells, performance and chart guides. Reviewed native scripts before executing; no installer or global agent configuration changes.

Read before detection as three users: a first-time applicant needs the search and round comparison; a returning phone/keyboard user needs legible destinations and source targets; a reader enlarging text needs contained inputs and wrapping controls. This was a light treatment of the existing editorial directory, not a replacement identity.

## Fixed

- `neutral.css`: Six compressed mobile columns became two rows of three, maintaining destination order and Mentor directly after Tracker. Navigation labels are now 12px instead of roughly 10px, with 44px targets. The second row costs vertical space; it buys readable destinations.
- `neutral.css`: Funding inputs use zero minimum intrinsic width and an auto-fitting grid. A regression test checks their bounds at 200% CSS zoom. Pagination wraps instead of forcing width.
- `neutral.css`: Secondary ink changed from #65707c to #5e6975. The DOM probe had reported 4.46:1 on the light-gray surface; subsequent axe checks found no contrast violations in either directory.
- `neutral.css`: College CDS links now have a 44px-high target; footer links have a 24px minimum. Institutions and deadlines remain the visual focus.
- `styles.css`, `app.mjs`: Removed staggered introduction/row entrances, hidden reveal states and the obsolete IntersectionObserver. Kept a short dialog entrance and owner-requested cat/loading motion with existing reduced-motion support.
- `universities.mjs`, `neutral.css`, `booboo.css`: Directory links now use `aria-current="page"`, not invalid `aria-pressed` on links. Active styling and real link navigation are preserved.
- Module and stylesheet cache versions were advanced consistently so existing visitors receive the fixes without duplicate shared modules.

[Mobile before](../evidence/mobile-before.png) · [Mobile after](../evidence/mobile-after.png)

## Verification

- All five existing Chromium suites passed: directory/filters/profiles; private university tracking; cat/forms/motion; mocked signed-in cloud chat; funding navigation and all 200 university logo decodes.
- Extended the last suite to cover enlarged funding fields and valid directory selection semantics.
- Six main routes × four widths × two OS preferences: 48 overflow checks passed. Chat opened and Escape closed it at all eight width/theme combinations.
- Baseline screenshots at all four widths; after screenshots at the same widths. CSS-zoom and narrower viewport reflow examined. CSS zoom is a lab approximation, not a physical browser/device certification.
- axe WCAG A/AA checks on the two directories: the two invalid ARIA states were corrected; zero remaining automated violations on those screens. Keyboard focus/Enter/Escape checked with existing browser suites. No claim of a full screen-reader audit.
- `node check.mjs`, generated-directory/profile parity, Worker security/quota tests and `git diff --check` passed. Worker inference mocked; no personal conversations or credentials were used.
- Native detector: 29 leads before, 28 after. These counts are not quality scores. The hidden-at-rest lead was removed. Remaining leads are historical declarations overridden by the final neutral stylesheet, brand glass/lavender/cat decisions, heading emphasis neutralized by final CSS, functional notice stripes, or minor legacy token variation. No detector findings were silently suppressed.

## Wiring / approved maintenance exceptions

Recorded the pre-treatment wiring in `../wiring.json`. The check retains all 118 IDs, 14 fields and eight files; its static parser reports zero handlers, so interaction preservation is supported by browser tests rather than that count.

Five reported missing link occurrences are accounted for: four resource URLs received cache-version updates (`styles.css`, `neutral.css`, `booboo.css`, chat preload); one duplicate CSS `#shortlist` selector was consolidated. The real Tracker href, route, controls and behavior remain. No destination was removed or repurposed; these are routine changes within the user's authorized implementation scope.

## Worth keeping / accepted

Tulip type and mark, institution marks, tabular deadlines, restrained lavender/sky glass, 12px chat text, bottom-right launcher, top Mentor entry and the sleeping cat are owner decisions recorded in the chart. User-requested unavailable-round calendar icons remain; changing them to dashes would contradict that choice. The taller mobile header remains a tradeoff with those requested controls.

Fresh-context screenshot reviewer judged the screen editorial rather than generic, and flagged header height and calendar semantics. These were retained for the owner preferences above. A confirming look found the three-column mobile navigation readable and clearly separated from directory content.

## Self-check

1. Cover the logo: actual institution marks, admissions rounds, source evidence and editorial type still identify the task.
2. Neighbor test: retained the directory's tabular deadlines and college identity rather than adding generic feature cards.
3. Containers: unchanged; no new cards or panels.
4. Colors: lavender/sky selection and glass are accepted brand; darker secondary text improves reading.
5. Dots/badges: none added. Active navigation has text and an underline.
6. Task: search remains in place; destinations and source targets are easier to read/tap.
7. Detector and wiring rerun; exceptions accounted for above.
8. Fresh look completed and confirmed; owner-specific tradeoffs retained.
9. Limits below remain explicit.

## Not checked / remaining work

No physical iOS/Android devices, full assistive-technology run, production performance profile, real-user metrics, sustained concurrency/load test, new live AI model inference, new OAuth sign-in or school-fact research in this visual pass. The 400 records retain their existing dates, provenance, gaps and caveats. Legacy CSS still contains superseded declarations and varied radii; a larger stylesheet migration should be separately reviewed rather than mixed with visual fixes. This pass does not certify the entire app or its data as perfect.

## Rewritten

No user-facing copy changed. Accessible selection state changed from pressed to current page; existing labels, privacy notices, data caveats and control names remain.
