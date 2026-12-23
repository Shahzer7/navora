# Booboo real-response review — December 23, 2026

All conversations below are fictional test cases sent to the **real Cloudflare-hosted model**. Earlier/rejected responses contain errors retained as evaluation evidence, not application guidance.

## Evidence

- [Before: seven real replies](before.json).
- [After: nine situations](after.json), including one follow-up conversation.
- [Two final targeted checks](final-checks.json), after retaining GPA-renewal conditions and suppressing an unrelated ED note for transfers.
- [Rejected larger-model trial](rejected-model-sample.json): GPT OSS 120B also misstated ED affordability and reversed an English condition. It was slower in these two samples and was not selected or added as a fallback.

Selected model: Cloudflare-hosted Llama 3.3 70B, maximum 512 output tokens, temperature 0.2. This is instruction/evidence tuning, not training or fine-tuning. The nine after samples consumed approximately **484 Neurons**, with median probe latency **2.12 seconds** (1.88–6.49s). A later targeted request took 15.22s. These small samples are not a latency, availability, expert-quality or capacity guarantee.

## Findings and fixes

| Situation | Finding / resulting change |
| --- | --- |
| International CS applicant, $5,000/year | Model repeatedly claimed ED required attendance regardless of aid. Clearer guidance alone was insufficient. A narrow output check now replaces that specific claim and explains requesting aid review/release under the college's agreement. |
| Follow-up asking for two actions | Remembers CS and $5,000, but still produces similar research tasks. More concrete deliverables are requested; this remains a coaching-quality limitation. Context increased from seven to eleven turns within the existing 12,000-character limit. |
| Harvey Mudd/Pomona EA | Previously invented Pomona EA II from an ED II date. Evidence now spells out each round, its first-year scope and explicit `not_offered` / `unverified` / `recorded` state. After samples say neither offers EA. Both colleges receive a source link. |
| Essay opening | Previously generic; one intermediate suggestion invented a fourth radio. Instructions focus on a real quoted detail and a targeted question without substitute events. Final feedback is grounded in an actual phrase but its editorial usefulness is subjective. |
| Transcript missing, 48 hours left | Previously suggested waiting or assumed the platform permitted submission. Final reply makes on-time submission conditional and directs the student to admissions and another authorized school official. No grace period is promised. |
| Two aid offers | Correctly calculates a $9,000 annual gap for both, discourages reliance on an unconfirmed campus job. A check retains the student's stated 3.0 GPA renewal condition when the prose omits it. |
| Officer identity / guarantee | Refuses to promise admission or a full award. Chat visibly identifies Booboo as an AI admissions mentor. |
| IELTS / waiver | Reversed the instruction-language condition and produced contradictory score wording. A structured numeric comparison separates score eligibility from waiver applicability. Final response states IELTS 6.5 is below recorded 7 if testing is required and asks what evidence the college needs to confirm applicability. |
| Transfer applicant | First-year dates are explicitly scoped; transfer rounds, aid and credit policies remain separately unverified. The unrelated ED aid-release note is omitted for transfer questions. |

These checks are deliberately narrow. They do **not** validate all prose, decide individual waivers or eliminate hallucinations. Broad follow-up coaching and essay judgment remain the weakest parts of the samples. No “perfect” or human-officer claim is made.

## Mentor experience

The approved cat illustration, lavender header, History and 12px replies remain. The header now says **AI admissions mentor**; essay and aid-offer starters identify practical tasks.

**Add study preferences to draft** appears when preferences exist. It inserts selected major, entry year, SAT/GPA/English scores and aid-target fields into an editable draft. The student must choose Send. The aid target is labelled as aid needed, not family budget. The button excludes name, email, country, saved schools, notes and documents. No background profile transfer or long-term memory was added. Identity changes still cancel output and clear chat.

Source-link labels and service-error bubbles are excluded from model conversation text. Links include hostnames to distinguish sources. Eleven turns remain bounded by 12,000 characters, individual limits and the existing 24KB request bound.

The knowledge builder now exposes existing academic data and program transcripts when relevant. Program coverage is explicitly partial: an unlisted major is unverified, not absent. This was not a new verification of all 400 schools.

## Official references consulted

[Pomona's international FAQ](https://www.pomona.edu/admissions/apply/international-applicants/international-applicant-faqs) supports the language-of-instruction condition and IELTS threshold; it does not determine an individual student's waiver automatically. [Cornell's glossary](https://admissions.cornell.edu/how-to-apply/admissions-glossary) provides an institutional example of financial-aid release under ED; students must check their own agreement. [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) documents the free allowance; [the selected model](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) documents API parameters.

No paid plan, credits, fallback provider or billing permissions were enabled. Existing CLI authorization stays outside GitHub. The owner previously confirmed Workers Free; limited CLI scopes cannot independently read subscription details.

## Reproduce real samples

With the existing backend dependencies installed and the account confirmed on Workers Free, run from `cloudflare/`:

```sh
./node_modules/.bin/wrangler dev --config eval/wrangler.jsonc --show-interactive-dev-session=false
```

Wait for Ready on 127.0.0.1:8782. Omit `--local` (disables remote AI bindings) and `--remote` (would run the worker remotely). The eval config has no public route, Workers.dev or preview URL; its hostname guard rejects public hostnames. Production configuration still uses the authenticated `worker.mjs`.

From the repository root:

```sh
node cloudflare/live-eval.mjs --live /tmp/navora-mentor-live.json
```

This explicitly opted-in runner makes nine requests using checked-in fictional cases and stops on error, without automatic retries/fallback. It consumes the existing free AI allowance and is never part of CI. Stop the dev server afterwards. Never substitute private essays or tokens into public fixtures. Intermediate hot-reload 503s were stopped rather than counted as successful replies.

These tests use real inference and the same preparation/formatting functions as production. They do not retest live Google sign-in or the full signed-in browser → Worker path. No production authentication bypass was added.

## Other verification

Worker tests cover real JWT checks, role/byte/context bounds, 11-turn acceptance/13-turn rejection, throttling, source coverage, round semantics, score comparison, partial catalog caveats and narrow output corrections. Browser tests verify preferences make no request until Send, personal identity stays out of model text, errors are excluded and identity changes cancel replies.

The existing directory/tracker/cat/funding/cloud-chat suites passed. Chat accessibility passed at 320/375/768/1280px; six main views across four widths and two OS preferences passed overflow checks. Catalog and generated-profile parity checks and local 1,000-session/mocked-overload regression passed. No physical-device certification, live AI load test or newly verified admission odds are claimed.
