# Navora release checks

Run node build-directory.mjs and node build-universities.mjs before node check.mjs. The browser suite covers mobile widths down to 320px, navigation, logo spacing, application tracking and simulated AI streaming. Run node load-check.mjs separately.

## Capacity

A loopback run completed 7,000 HTTP requests from 1,000 simultaneous simulated sessions, with 374 ms at the 95th percentile for the seven-request sequence. The server uses precompressed, in-memory assets. This measures a local static workload only. It excludes network transit, browser rendering, cold origin fetches, authentication, Firestore, images and model inference. Production capacity remains unverified. Monitor hosting bandwidth and Firebase quotas before a large launch. Run authenticated load tests only in an isolated staging project.

## Asset coverage

The interactive logo styles now reference individual lossless WebP files. The eight style batches total about 32 KiB on disk before image requests. Of 400 profiles, 366 have stored icons, including all 200 liberal arts listings. 237 are at least 96 pixels wide. The others need better originals for dense displays. 34 universities use text initials. Campus website icons are not necessarily official full branding. See campus-icons.json for sources and widths.

## Admissions coverage

Common App test options identify exam types only. Missing minimums and waiver policies still need institution-specific research. International-address counts in CDS C1 are separate from citizenship. Do not derive a rate from enrollment. H6 is an institutional aid average across recipients. Dartmouth reports the recipient count and average on adjacent pages 23 and 24. International admission totals alone cannot establish the numerator there. Retain the unknown value. Duke's report headers conflict with the filename year, so further confirmation is needed before publication.

Booboo uses local directory data and optional browser model support. It cannot verify a policy change in real time. Regression checks cover campus follow-ups and missing figures. They cannot guarantee free-form model responses.

## Directory and counselor audit follow-up

Fixed university recommendations that treated any funding note as an award opportunity. Explicit no-aid, first-year-ineligible and enrolled-student-only notes are excluded from general first-year aid suggestions. These are conservative text safeguards, not an aid eligibility assessment. An unverified English policy no longer falls through to a SAT answer when the question includes “scores.”

University results initially render 25 summaries, with additional batches on request. Individual details continue to populate on activation. Filter URLs use u- parameters and retain the directory choice. Added evidence filters, English-policy distinctions, zero-result feedback, retry after failed HTTP responses, alias search and a six-round deadline calendar. Blank rounds say “Not listed” without inferring a round is unavailable.

The published privacy page describes guest storage, Google authentication, Firestore, tab-only conversations, and hosting providers. No permissions or authentication rules were relaxed. Continuous integration now regenerates both university and liberal arts profiles and checks that committed outputs are current.

Verification passed the main browser suite, all 400 profile checks, funding safeguards and international-admission arithmetic. Additional browser checks exercised university filter reloads, keyboard expansion, 320/390px layout, no-match/reset states and recovery after an HTTP 503 response.

### Reassessment

- University tracking and cross-device notes still need integration with the existing liberal arts tracker.
- University rankings use graduation outcomes. This differs from a general academic ranking and remains labeled.
- University majors represent historical degree fields rather than complete current major catalogs.
- University aid, English policies, admission rates and mascots still have substantial research gaps.
- Browser AI is optional and device-dependent. Hosted conversational inference is not configured.
- The prior 1,000-session local test does not establish production Firebase or GitHub Pages capacity.

The visual follow-up also fixed CSS overriding the hidden Show more button and off-screen liberal arts guide sections reserving blank space in university mode.

## University tracker integration

University plans now appear in the Tracker alongside liberal arts plans. They reuse the existing owner-only Firestore applications collection with university-prefixed IDs; no database permissions changed. Guest university plans use separate browser storage and require an explicit move into an account. Existing account records are preserved during migration.

The university browser suite checks guest persistence, coexistence with college plans, account switching, retry after failed writes/removals, notes remaining private from Booboo responses, and layouts at 320, 390 and 1440 pixels. Firestore emulator checks now also exercise university IDs with owner, other-account, unverified and anonymous clients. UI tests use disposable mocked accounts, not production student records.

Booboo can summarize tracked university progress, unchecked tasks and personal dates. Private application notes are excluded. Tracker questions take precedence over a previously discussed university. This is directory-based planning; it does not turn the browser assistant into a hosted frontier model. REA and special rounds currently use the other-round/notes workflow. The browser form warns before leaving with unsaved university notes or failed/pending cloud writes.

Funding recommendations now evaluate individual policy sentences. A separate restriction on need-based aid no longer hides a verified merit opportunity. Explicit no-aid and currently-enrolled-only policies remain excluded.

## Neutral interface refinement

Changed the shared visual direction to warm white, charcoal and muted slate, with lavender confined to small brand and selection details. Removed botanical backdrops, pink gradients and oversized pill treatments. The filter toolbar retains a restrained translucent surface. A shared neutral stylesheet also applies to all 400 standalone institution profiles; privacy and state pages use the same neutral base.

University search now keeps search, round and sorting visible while secondary filters live in a native More filters disclosure. Active filters are counted, and URL-restored filters reopen the disclosure. Mobile layouts retain readable deadlines and accessible targets. The mobile Booboo launcher is a compact cat button with its accessible text name retained; chat text remains 12px.

Visual references reviewed: [Dribbble Web UI](https://dribbble.com/tags/web-ui) and [Damir Sokolovsky’s Unslop](https://github.com/heydamir/unslop). This pass uses original CSS rather than copying a reference template. Browser verification now checks navigation/action text contrast instead of enforcing the old magenta palette.

## Profile and mobile navigation follow-up

The mobile filter panel now offers a result-count action that closes its controls and focuses the results heading without clearing selections. College dialogs have persistent section shortcuts that open and focus dates, funding, English, document, CDS and source sections. Neutral surfaces now also cover the dialog header, metric tiles and deadline rows. Keyboard search shortcuts leave open dialogs alone.

University directory buttons now identify their institution to assistive technology and switch to View plan for tracked universities. The existing plan is opened without replacing its notes. Browser regressions exercise profile shortcuts at 320px and 390px, the mobile results action, and reopening a saved university plan.

## Companion and consistency audit

Reviewed the main directories, funding and SAT views, empty tracker, profile dialogs, comparison forms, Google sign-in and chat on desktop and mobile. Compact comparison fields now share the neutral form system; longer methodology text sits in an accessible disclosure. The mobile results action validates and applies entered profile values before closing. An empty tracker now offers both directories without duplicating its empty-state guidance. Hidden university tracker content is cleared so account changes cannot leave another account's notes in hidden form elements.

Restrained lavender and sky-blue accents now appear in filter surfaces and navigation icons, including mobile navigation. Google marks are local assets. The Booboo illustration is original native SVG based on the supplied black-and-white cat reference, with a white blaze/chest, golden eyes and pink nose. CSS moves the companion along a bounded lower-window path; the SVG supplies small paw, tail and blink animations. Hover/focus pauses travel, open dialogs hide the companion, and reduced-motion preferences disable animation. A browser-local boolean remembers Hide/Show; Booboo remains available through its regular launcher. No animation library or external image service was added.

Local answers of at least 650 characters show a 280ms preparation indicator; shorter answers remain immediate. Actual model generation has a preparation state until streaming begins. Both respect reduced motion, and identity changes cancel pending presentation without restoring old messages. This is a presentation change, not a change to the model's knowledge or reasoning capabilities.

A dedicated browser suite verifies companion preference persistence, viewport bounds, reduced motion, Google logo loading, profile validation/application, the single empty tracker state, long/short reply presentation, and cancellation. Existing account isolation and tracker suites remain in CI.

## Sleeping cat perched above the brand

Replaced the free-roaming presentation with a generated 3D sleeping-cat illustration based on the supplied tuxedo-cat references. The optimized transparent WebP is 22 KiB at 512px wide; a separate small face crop serves chat avatars. The production assets live in the repository, without external image requests or a 3D rendering library.

The cat now has a reserved 150×52px perch above the top-left wordmark. It drifts only 8px with alternating eased travel and a small breathing motion; there are no flips or path jumps. The chat control shares the same reserved area, so it no longer floats over directory content. Hiding the illustration leaves an Ask Booboo button. The preference, hover/focus pause, modal hiding and reduced-motion support remain. Old bottom spacing was removed and long search placeholders shortened.

The companion suite samples seven positions in the animation at 320, 390, 768, 844, 1024 and 1440px widths, including landscape. It checks viewport/perch bounds and non-overlap with the logo, hide control, sign-in, navigation and main content. It also verifies that the cat scrolls out of view with the header instead of following reading content.

## Larger resting companion and mobile action cleanup

The perched mascot is about 20% larger (96×64px desktop; 88×60px mobile), in a larger reserved header area. Continuous lateral drifting has been removed. A slower 6.5-second breath and an occasional 17-second localized, feathered tail twitch use the existing cached illustration; no animation library or new image request is needed. Hover/focus pauses both layers and reduced motion removes them. The chat header uses the previous 2D vector illustration again; the brand perch retains the sleeping 3D artwork.

The mobile profile form now has one primary Apply & show results action, with validation and the separate clear action retained. Its label distinguishes an unapplied profile from an already filtered directory count. Companion tests exercise both animations and non-overlap across nine sampled phases at six viewport sizes.

## Hosted counselor readiness

Added a Firebase-specific setup and capacity assessment in `research/booboo-hosted-ai-setup.md`. No hosted model or paid service was activated: model credentials, provider quota and a billing-enabled protected backend remain owner prerequisites. The current browser-local writing coach now receives recent student and assistant turns, alongside the intended major/year, and allows a more useful response length. Existing regressions continue to check that saved notes and unintended identity fields do not enter the model prompt. This improves supported browser-local writing help; it does not make hosted AI available to all visitors.
