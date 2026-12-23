# Funding, identity marks and mentor access — December 23, 2026

## Funding gap jump

Reproduced from Funding → college details → Annual cost & funding gap → Estimate my funding gap. Before the repair, navigating to `#budget` selected the default college view and replaced the longer Funding list. The calculator moved from document Y ≈5813 to ≈3533 in the observed desktop session. The link also focused the input before hash navigation had settled. A separate `.budget-form` rule painted a white rectangle inside the gray section.

The calculator anchor now preserves the current directory view and DOM, skips unnecessary hash/popstate list rebuilding, scrolls once and focuses without an additional scroll. The interactive calculator is excluded from reveal/fade entrances. The form uses a transparent surface and a consistent result panel. Regression checks assert unchanged Funding rows, DOM identity, calculator position, input focus and arithmetic.

## Logo coverage

All 200 LAC WebP files were present. However, seven additional logo CSS batches were loaded only after filtering or paging; this could temporarily leave otherwise available marks blank. The main app now loads a single 18.6 KB combined stylesheet. Only images used by displayed rows are requested. Existing batch files remain available to static college profiles, and a consistency check covers the combined file.

Twenty-nine university marks were missing from the published image index/assets. They have been restored locally and added to the university index and individual profiles. The directory now has image files for all 200 universities and all 200 LACs. Image proportions are preserved, and a failed university image request retains the institution initials instead of a broken-image overlay. Official site icons, institutional seals and an athletics mark are identifying references, not claims of affiliation.

Provenance and native dimensions for the restored images are in `university-logo-restoration.json`. Higher-resolution/vector sources were used where accessible. Some available originals are small raster icons; they have not been falsely described as HD. Wikimedia rate limits were respected rather than bypassed.

## Additional source issue found

Oakland City University's website was unreachable during the logo audit. Official educational/accreditor sources identify a 2026–27 undergraduate suspension and a voluntary accreditation resignation effective June 30, 2027. Its older June 1 deadline must not be presented as a verified Fall 2027 route. The record now flags admissions status for confirmation, removes that undated deadline and links the HLC statement and IECC suspension notice. This does not label every program permanently closed. The static profile and Booboo reference snapshot were rebuilt.

- HLC: https://www.hlcommission.org/institution/1767/
- IECC: https://iecc.edu/iecc/iecc-support-students-impacted-oakland-city-university-undergraduate-program-suspension

## Mentor entry and checks

“Need a mentor?” is immediately beside Tracker and opens the existing Booboo dialog. It also dismisses the first-visit nudge. The navigation uses six columns on narrow screens.

The new browser regression checks Funding gap stability, calculator calculation, mentor entry, navigation bounds at 320/390/768/1024/1440 pixels and successful decoding of all 200 university images. Existing directory, companion/reduced-motion and university tracker suites were also run. No paid service was enabled.
