# Essay judgment and university program matching — 2026-12-23

All cases are fictional. `judgment-after.json` records 12 actual replies from the existing Cloudflare Llama model through production's mentorAnswer helper in a localhost-only evaluator. It does not use a student's identity or essay. `judgment-rejected.json` records an earlier failed iteration, retained as evidence rather than presented as approved advice.

## Findings and fixes

The initial run rejected paraphrased quotations and misread an essay-planning question as a draft. A longer Nursing recommendation bypassed retrieval and produced unsupported Minnesota cost/aid figures. “Universities, not liberal arts colleges” also failed to exclude LACs. These failures now have targeted regression checks.

- Essay requests supply numbered passages. The model selects a schema-constrained passage ID; the renderer supplies the actual quotation from the original draft. Invalid IDs never produce invented quotations. Missing final punctuation in a complete short reason is normalized rather than discarding the review. Internal JSON stays hidden.
- The rubric distinguishes generic virtue lists from meaningful prior beliefs, preserves reflection, considers supplied prompts, and does not pressure a student to disclose trauma or invent experiences. Planning questions without an actual draft use the normal counseling path.
- Long recommendation requests enter directory matching. Negated institution types are respected, exclusions persist through major changes, and university deadline arrays now expose the same named round fields used by LAC matching.
- [78 program selections across six universities](../college-program-evidence.md) now feed the recommendation index, cards, searches and generated profiles. Historical degree fields remain separate; minor-only and certificate-only entries are not promoted to majors. Nursing at Penn is not generalized to every university with a health degree field.

## Final sample

All five essay turns produced anchored feedback: the radio excerpt developed its prior belief; the volunteer essay cut a generic conclusion and its follow-up explored an existing decision; the quiet garden topic received a reflection question without a demand for drama; the already-reflective tutoring excerpt retained its insight and targeted an earlier decision. Feedback remains subjective: explaining a prior belief further is not always necessary, and the follow-up chose a different valid target rather than repeating the first edit.

The low-budget Nursing case used Penn's recorded program, retained the $7,000 annual budget, and did not invent a cost or award. Changing to EA returned no recorded match under that round. The university-only CS/EA case used MIT's actual degree title and calendar without a LAC substitution. Brown remained excluded after the major changed to Economics. The explicit Duke comparison did not assert that a Creative Writing major was verified. The hardship-planning response did not request trauma details.

This is a small qualitative test, not a guarantee of editorial quality or factual correctness. Advice can still be repetitive, ask more than one question, or overstate what a reader needs explained. The model cannot browse. Only six of 200 universities now have transcribed named-program selections, each partial; the remaining 194 remain gaps. Scores/GPA do not establish odds, budgets do not establish affordability, and current-cycle eligibility still requires official confirmation. No claim is made that all catalogs are complete.

## Verification and free setup

Backend/security tests, directory checks, profile generation, mocked signed-in browser checks, program search/source links and mobile/desktop chat accessibility checks passed locally. CI reruns the existing directory, browser, capacity and Firestore checks. Real inference is distinct from authenticated live-user testing. No new Google identity transfer was performed. Local/mock load checks do not certify production chat concurrency.

No new runtime dependency, provider key, paid model, billing change, automatic retry or paid fallback was introduced. The same native Workers AI binding and Free plan are used; shared free quotas can exhaust. Sources and check dates are in the linked program evidence report. The models were prompted, not fine-tuned.
