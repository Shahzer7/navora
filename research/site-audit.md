# Navora release checks

Run node build-directory.mjs and node build-universities.mjs before node check.mjs. The browser suite covers mobile widths down to 320px, navigation, logo spacing, application tracking and simulated AI streaming. Run node load-check.mjs separately.

## Capacity

A loopback run completed 7,000 HTTP requests from 1,000 simultaneous simulated sessions, with 374 ms at the 95th percentile for the seven-request sequence. The server uses precompressed, in-memory assets. This measures a local static workload only. It excludes network transit, browser rendering, cold origin fetches, authentication, Firestore, images and model inference. Production capacity remains unverified. Monitor hosting bandwidth and Firebase quotas before a large launch. Run authenticated load tests only in an isolated staging project.

## Asset coverage

The interactive logo styles now reference individual lossless WebP files. The eight style batches total about 32 KiB on disk before image requests. Of 400 profiles, 366 have stored icons, including all 200 liberal arts listings. 237 are at least 96 pixels wide. The others need better originals for dense displays. 34 universities use text initials. Campus website icons are not necessarily official full branding. See campus-icons.json for sources and widths.

## Admissions coverage

Common App test options identify exam types only. Missing minimums and waiver policies still need institution-specific research. International-address counts in CDS C1 are separate from citizenship. Do not derive a rate from enrollment. H6 is an institutional aid average across recipients. Dartmouth reports the recipient count and average on adjacent pages 23 and 24. International admission totals alone cannot establish the numerator there. Retain the unknown value. Duke's report headers conflict with the filename year, so further confirmation is needed before publication.

Booboo uses local directory data and optional browser model support. It cannot verify a policy change in real time. Regression checks cover campus follow-ups and missing figures. They cannot guarantee free-form model responses.
