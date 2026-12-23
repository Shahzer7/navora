# Booboo: free Cloudflare setup

The owner selected **Workers Free + Workers AI**, keeping Firebase Authentication and GitHub Pages. This supersedes the earlier Firebase Cloud Functions proposal. Do not enable Blaze, Workers Paid, AI Gateway credits, external paid models or paid fallbacks.

## Account and activation

Cloudflare OAuth is connected using account/user read and Workers Scripts/AI write permissions, without billing permissions. Credentials use the OS keychain, outside GitHub. The owner confirmed the Workers plan says **Free**; the limited OAuth authorization cannot independently read the subscription endpoint. `default_usage_model: standard` does not prove a paid or free plan.

The Worker is deployed, its `ENABLED` switch is on, and its public endpoint is configured in `booboo-cloud-config.mjs`. Pages and the Worker are active. No model API key is used. Real Google-authenticated browser chat, model calls and deployed rejection paths have been checked. See `booboo-cloudflare-validation.md`. Set `ENABLED` false and redeploy to disable cloud replies.

From `cloudflare/`:

1. `npm ci` and `npm test` run offline/mocked checks.
2. If needed, `npx wrangler login --scopes account:read user:read workers_scripts:write ai:write --use-keyring` opens authorization without billing scope.
3. Keep `ENABLED` false for the first `npm run deploy`. Provision only the Worker, AI binding and rate-limit bindings. Stop if a paid plan is requested.
4. Check the selected model with synthetic messages within the free allocation. Confirm actual output shape, latency and availability; never use student records as fixtures.
5. Enable the Worker, test rejection paths live, configure its public `/chat` endpoint and deploy Pages. A real Google-signed-in chat must be tested separately from mocked authentication.

## Free limits

The [Workers Free allowance](https://developers.cloudflare.com/workers/platform/pricing/) includes 100,000 requests/day; [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) includes a shared 10,000 neurons/day. Free-plan quota exhaustion causes errors rather than automatic upgrades. Account workloads, token counts and reply lengths affect capacity. This is not an unlimited service or a guarantee of 100 active students/hour.

The single model is [Cloudflare-hosted Llama 3.3 70B](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/), a Meta model, **not ChatGPT**. It uses the native AI binding, with no external model key, fallback provider, paid subscription command or automatic upgrade. When cloud AI is unavailable, the directory remains accessible. Changing the Cloudflare account to Paid later removes the free plan's hard usage boundary and requires a separate owner decision.

## Security and privacy

The server uses `jose` to verify Firebase ID tokens against Google's public JWKS. It checks signature, issuer, audience, expiry, token age, subject, authentication time, verified email and Google provider. This stateless verification does not query account revocation on each request; a token may remain valid until expiry (up to one hour) after account disable/delete. The Worker has no Firestore binding or conversation database.

CORS restricts the browser origin but is not authentication. Firebase token verification is independently required. No App Check claim is made. Input bytes, message lengths, role ordering and output size are bounded. Client-supplied system roles are rejected; prompting does not guarantee immunity to model errors or prompt injection.

Sending a signed-in chat message requests AI processing; there is no separate cloud toggle. The composer retains a compact AI label and Privacy link, and the privacy page explains the provider and data flow. The client sends up to eleven recent turns, bounded to 12,000 characters. It does not automatically append profile fields, saved application notes or documents. The optional Add study preferences to draft button copies only visible academic/entry-year/aid-target fields into an editable draft; the student must choose Send. Anything sent in the conversation can be processed by the AI service. The Firebase ID token authenticates the Worker and is not included in the model prompt. Requests omit cookies/referrers and are not cached. Replies render as text, not HTML. Identity changes clear chat and cancel pending output.

Worker logging is disabled. Cloudflare still processes requests under its [privacy policy](https://www.cloudflare.com/privacypolicy/) and [AI data usage practices](https://developers.cloudflare.com/workers-ai/platform/data-usage/).

The [rate-limit binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) allows approximately six requests/minute/user and twenty/minute/site **per Cloudflare location**. Counts are eventually consistent, not a strict global daily budget. A signed-in abusive user can exhaust the shared free allowance. The Free plan is the cost boundary; these limits only reduce abuse.

## Checks

- `npm test --prefix cloudflare`: real JWT verification using disposable test keys; invalid claims, origin/auth rejection, bounded input, consent, throttling and provider failure. Inference is mocked.
- `node cloud-browser-check.cjs`: mocked provider, automatic signed-in chat, payload isolation, contextual turns, safe text, quota errors, desktop/mobile layout and cancellation.
- Existing `node check.mjs`, `node browser-check.cjs`, `node university-tracker-check.cjs`, `node polish-browser-check.cjs`: directory, tracker, account and presentation regressions.
- `npx wrangler deploy --dry-run --outdir dist` inside `cloudflare/`: bundle/configuration check, without inference or deployment.

Report live authentication, model quality and realistic capacity separately. The AI cannot browse or verify current institutional policies. It can use up to two matching records from the generated public directory reference index and display recorded source links. Unknown values and old-cycle caveats remain unknown or historical; official college sources remain authoritative. See `booboo-mentor-ui-audit.md`.

## Coaching retrieval and essay rendering

Unnamed recommendations search exact transcribed majors and recorded first-year rounds/funding policies. School facts render directly, with up to four source links for two leads. Missing catalogs remain explicit gaps. Essays use internal JSON Mode with exact-quote validation; JSON is never displayed. One model call maximum, no automatic retry. See [evaluation and limitations](coaching/README.md).

Essay targets now use draft passage IDs constrained by the response schema; the server inserts the actual source quotation. Official university program selections are shared with profiles and search. See [follow-up audit](coaching/judgment-audit.md) for coverage counts and remaining limitations.

State and public/private constraints now participate in discovery when explicitly parsed; city-only requests remain unsupported and are disclosed. Geographic names in location phrases no longer implicitly name colleges. See [catalog matching evaluation](coaching/catalog-audit.md) for the exact supported scope and ten real-model replies.
