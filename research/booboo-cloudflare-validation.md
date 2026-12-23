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
- Cloud chat browser test: mocked model/Google service; signed-in chat gate, recent user/assistant context, no automatic profile/identity fields, safe text rendering, quota errors, desktop/mobile bounds and cancellation/clearing on account change.
- Source checks and existing directory, university tracking and polished UI browser suites passed locally. CI runs these checks without making model calls.
- Wrangler dry-run successfully bundled the Worker; the real Worker deployments succeeded.
- Production dependency audit: zero known vulnerabilities at the time checked.

## Live endpoint checks and remaining limits

From a real Chromium page on the deployed Pages origin, the enabled Worker rejected missing and invalid tokens with HTTP 401 and unknown routes with 404. Unsupported GET requests returned 405; unsupported PUT requests were blocked by browser CORS preflight. Tests never bypassed production authentication.

A real Google-authenticated browser session → Worker → model → chat response was observed on December 23. The account finished signing in during the session. After explicit permission, three synthetic questions were submitted through the actual chat UI. Replies covered a fictional chemistry applicant with a $5,000 budget, a short radio-repair essay review and a follow-up that correctly remembered the major/budget and declined to invent a current Pomona deadline. No credentials were extracted, no authentication bypass was added, and no real financial records or essays were submitted. Capacity at 10 users/minute or 100/hour has **not** been certified. Free allowances are shared account-wide; approximate per-location throttles do not establish global capacity or availability. Stateless Firebase token validation also does not immediately check account revocation; tokens may remain usable until expiry, up to one hour.

The owner subsequently requested removing the cloud toggle and extra composer copy. Signed-in messages now use the configured AI directly; the compact Privacy link describes the same processing. The signed-in flow and quota errors are covered by mocked browser checks. Live sign-out was not forced, so the user’s browser session stayed intact; automated account-change tests cover chat clearing and cancellation. The supplied tulip-cat illustration is the chat avatar, with a lavender header/History panel. The perched cat keeps its separate 3D artwork, periodic eye openings, hover wake-up and short pointer/touch feedback. Reduced-motion and non-overlap checks cover these changes. Do not upgrade plans if the free quota is exhausted.
