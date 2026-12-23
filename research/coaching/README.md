# Booboo coaching audit

Synthetic prompts only: `before.json`, `rejected-sample.json` and `after.json` contain actual Cloudflare model samples. No private essays, account identities or credentials are included.

## Changes

Unnamed college discovery now compares exact transcribed majors, recorded first-year rounds and international funding policies. Major corrections, institution type and rounds carry across user turns; exclusions apply to the latest request. Closure/restricted-admission flags exclude records. School facts render directly from records, with up to four source links. The model adds a short plan; narrow checks reject extra schools, unsupported costs and some unsupported admissions claims. These are not comprehensive factual checks.

No recorded match returns a coverage-gap explanation without inference. Partial catalogs do not establish program absence. Historical university degree fields do not count as current catalogs. SAT/GPA do not become admission probabilities; aid averages do not become individual awards or prices. Location, personal eligibility and actual affordability are not matched. Current cycles and incomplete catalogs remain limitations.

Essay reviews use internal JSON Mode: one exact passage, edit action, reason and optional question. Invalid quotes or malformed output produce a recovery message; JSON is never displayed. Follow-ups reuse the draft, and exact duplicate questions are removed. This is prompting and validation, not model training.

## Results and limits

The baseline invented cost figures, ignored EA and invented a nursing partnership after a major correction. The final eight-turn sample used recorded CS/physics leads, preserved the nursing correction, requested a missing draft and declined an unsupported major/award guarantee. All three essay turns returned anchored feedback, including the follow-up.

An earlier sample rejected all three essay reviews. Restarting the local evaluator produced the final sample, but this does not establish the cause or eliminate variability. Rejection remains possible. Quote validation does not prove sound editorial judgment: the radio review preferred cutting a prior-belief sentence, while developing its meaning is also reasonable. The final follow-up duplicated a question; a renderer regression now removes exact repeats. A small alternative-model trial was rejected for rewriting the essay.

## Checks and free boundary

Backend unit/security tests, directory checks, mocked signed-in browser tests and existing desktop/mobile checks passed. Real inference used fictional prompts through production's mentorAnswer helper via a localhost evaluator and native AI binding. This is separate from real-user Google sign-in. Local capacity tests are not production concurrency certification.

Llama 3.3 70B remains the model. No runtime package, provider key, paid plan, upgrade or paid fallback was added. Each normal answer uses one model call maximum; no-match discovery uses none. Free quotas can exhaust. See [setup](../booboo-hosted-ai-setup.md), [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) and [JSON Mode](https://developers.cloudflare.com/workers-ai/features/json-mode/).

Follow-up release: [essay judgment and university program evidence audit](judgment-audit.md), including twelve new real replies and remaining catalog gaps. Passage IDs now replace model-copied quotations.

Latest batch: [catalog expansion and personalized constraints](catalog-audit.md), with 23 additional universities, state/public-private matching, ten real replies and a complete inventory of remaining transcription gaps.
