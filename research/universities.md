# US university directory

The 200 positions reflect a single outcome, six-year completion (C150_4), among public and private nonprofit doctoral institutions (CCBASIC 15–17) with nonmissing institution-level admission and completion rates. Alphabetical order breaks ties. These positions are independent of the liberal arts rankings. They do not measure fit, selectivity or financial aid.

## Reproduction

Download the [November College Scorecard institution release](https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_11022026.zip) and extract Most-Recent-Cohorts-Institution.csv. The archive SHA-256 is 4c31be45bb6defc17a972a8084a88d3d7ba4a4044884ea9529c03c7570a7305d.

The [Common App first-year grid](https://content.commonapp.org/Files/ReqGrid.pdf) changes in place. This import uses the 2026–27 edition dated December 4, 2026, SHA-256 4a58d91bc2dcc1c10e5d2db52b4f7b7262e6ef676814c0224df29634e5c37725. Check layout, campus matches and clipped labels again before using a new edition.

With Python 3.9+ and PyMuPDF installed, run from the repository root

    python3 research/universities.py Most-Recent-Cohorts-Institution.csv ReqGrid.pdf
    python3 research/verify-universities.py Most-Recent-Cohorts-Institution.csv ReqGrid.pdf

The first pass uses PDF row borders. The second compares the CSV by federal ID and uses PDF name searches to locate rows. Neither verifies university policy independently. The grid array holds ED, ED II, EA, EA II, REA, RD or rolling, international fee, personal essay, teacher evaluations, midyear report and counselor recommendation. Empty cells convey no affirmative requirement. PCIP fields with positive shares identify historical subject areas. Scorecard admissions and SAT metrics are institution-wide. Source years vary. Never substitute domestic aid or out-of-state tuition for an international award or family contribution.
