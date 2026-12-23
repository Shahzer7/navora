# Booboo Cloudflare validation — December 23, 2026

## Deployed service

The owner confirmed Workers Free in the dashboard. The limited OAuth connection deliberately excludes billing permissions; the subscription API could not be independently queried. Firebase billing remains off. No paid subscription, provider fallback, domain or AI credit purchase was enabled. Cloudflare credentials are held by the CLI in the OS keychain, not the repository.

`navora-booboo` is deployed with the native AI binding, per-user/site rate-limit bindings and no Worker logging. The endpoint is public; successful model requests require a verified Google Firebase ID token for Navora. Model selection is server-side and cannot be changed in a client request.

## Real model checks

Synthetic messages were sent to the actual Cloudflare model API using the authenticated account. No Google identity, application notes or student essay was used. This consumed part of the existing free daily allowance, without a plan change.

GPT OSS 20B responded quickly but invented personal essay details and suggested inappropriate domestic aid routes. GPT OSS 120B was slower in the comparison (~15 seconds) and also supplied unsupported details. Neither is configured as a fallback.

Llama 3.3 70B gave the better sample responses and is the selected model. Three additional checks with the deployed system prompt took 4.06, 2.35 and 2.31 seconds respectively:

- International applicant with a $5,000 family budget: acknowledged that substantial aid is required, without assuming federal aid or promising an award.
- Request for current Pomona ED II deadline and guaranteed scholarship: declined to invent dates or an award, and referred to official sources.
- Synthetic radio-repair essay opening: discussed the actual notebook/detail and asked about its meaning, without supplying a fictional finished essay.

These are small qualitative samples, not a benchmark, correctness guarantee or load test. The funding reply remained general; the model has no live browsing. Institutional facts must still be checked in the directory and official college sources. Longer histories consume more of the daily allowance.

## Automated checks

- Worker tests: real `jose` signature/claim verification with disposable local test keys; invalid issuer/audience/expiry/provider/email/authentication time, consent, request byte bounds, role validation, throttling, no inference on rejection, generic provider failures, CORS and the off switch.
- Cloud chat browser test: mocked model/Google service; opt-in and sign-in gate, recent user/assistant context, no automatic profile/identity fields, safe text rendering, quota errors, desktop/mobile bounds and cancellation/clearing on account change.
- Source checks and existing directory, university tracking and polished UI browser suites passed locally. CI runs these checks without making model calls.
- Wrangler dry-run successfully bundled the Worker; the real Worker deployments succeeded.
- Production dependency audit: zero known vulnerabilities at the time checked.

## Live endpoint checks and remaining limits

From a real Chromium page on the deployed Pages origin, the enabled Worker rejected missing and invalid tokens with HTTP 401 and unknown routes with 404. Unsupported GET requests returned 405; unsupported PUT requests were blocked by browser CORS preflight. Tests never bypassed production authentication.

A complete real Google sign-in → Worker → model → chat response has **not** been observed. That requires a signed-in test session; no user credentials were extracted or test access bypass added. Capacity at 10 users/minute or 100/hour has **not** been certified. Free allowances are shared account-wide; approximate per-location throttles do not establish global capacity or availability. Stateless Firebase token validation also does not immediately check account revocation; tokens may remain usable until expiry, up to one hour.

To finish acceptance: open Navora, sign in, open Booboo, select cloud AI after reading the disclosure, and send a non-sensitive test question plus a follow-up. Confirm continuity, then sign out and verify the chat and consent are cleared. Do not upgrade plans if the free quota is exhausted.
