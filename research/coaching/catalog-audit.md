# Catalog expansion and recommendation constraints — 2026-12-23

This release adds 276 official undergraduate program selections across 23 universities, for 354 selections at 29 universities. The remaining 171 have no named-program transcription. None is marked as a complete catalog. [Source table and limits](../college-program-evidence.md); [all 200 status records](../program-catalog-status.json).

## Matching changes

- State preferences, including multiple states, and public/private preferences affect candidate selection and carry across turns. A later explicit state replaces earlier states; “any state” resets the constraint. This is limited phrase parsing, not a general location interpreter. It recognizes a state name or uppercase postal code after “universities/colleges in” or “only in”. A city or unparsed region yields an explicit limitation instead of silently ignoring the request. Location/control use existing directory records, not fresh geographic research. LAC control data remain unknown and cannot satisfy a hard public/private filter.
- A clearly requested but unrecognized replacement major stops old-major recommendations. Aliases point to transcribed official titles, including Wisconsin Computer Sciences and Northwestern Computer Science (BS). Sub-majors, minors, graduate-only and additional-major-only entries are not automatically treated as primary bachelor majors.
- “I do not want to commit to ED” is not a positive ED request; Restrictive Early Action is distinct from EA. Existing dates keep their provenance and cycle caveats.
- Geographic context no longer turns “in Illinois” into Illinois College or “in Boston” into Boston College. Public reference lookup and recommendation matching share the same school resolver. Ambiguous geographic shorthand may require a full institution name.
- University search/cards and generated profiles share the program module. A “Has named major records” filter makes the partially documented subset accessible. No data-download control was added.

## Real-model evaluation

`catalog-after.json` records ten actual replies using fictional cases through production's mentorAnswer helper and the native Cloudflare AI binding in a localhost evaluator. It covers public California CS, a change to public Wisconsin Economics, Illinois with international need-based aid while avoiding ED commitment, an unknown replacement major, Wisconsin's exact major title, Dartmouth's minor-only Public Policy, a Boston-only request, private Texas Engineering with aid, and a two-state request without admission-odds claims. No student identity, private essay or Firebase token was used.

The earlier `catalog-rejected.json` sample caught geographic shorthand resolving to named colleges, inappropriate ED boilerplate, and funding summaries too incomplete to support Rice/Northwestern aid matching. The final sample used the recorded public/state constraints, Northwestern rather than Illinois College, explicit city-match limitations rather than an unsupported Boston list, and Rice with its limited-recipient first-year aid conditions. The unknown major did not resurrect CS. No sample established a student's award, eligibility or admission probability.

Remaining weaknesses: model plans can repeat facts already rendered by the app, ask to reconfirm an already-recorded policy, or provide generic funding advice. Two examples are not a balanced admissions list. Scores and GPA do not determine ranking or odds; a budget does not establish affordability. Personal eligibility, direct-entry routes, city/region/campus-setting preferences and most current university catalogs remain unverified. Program selection does not establish that a student can enter it directly as a first-year.

## Checks and free boundary

Backend/security regressions, directory checks, profile generation, mocked signed-in chat, the new evidence filter and official program links passed locally. Chat accessibility passed at 320/375/768/1280 px. CI runs the browser, source, local-capacity and Firestore tests. Local/mock load checks are not production concurrency certification. Real-model evaluation is separate from live-user Google sign-in.

No runtime dependency, key, paid provider, subscription change, automatic retry or paid fallback was added. The existing Llama model and Workers Free setup are retained; shared free quotas still apply. The model is prompted and grounded, not fine-tuned. Rice/Northwestern funding summaries alone were freshly rechecked in this batch; deadlines, English tests, CDS, SAT and GPA records were not wholesale reverified.
