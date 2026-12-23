# Free-tier capacity and audit follow-up — December 23, 2026

Navora passed a **local 1,000-virtual-session HTTP burst**, not a certification of 1,000 concurrent production users. With the current free service and configured guard, **1,000 simultaneous Booboo conversations are not supported**. No paid plan, provider fallback, API purchase, public load generator or billing permission was enabled.

## What was fixed

- Reserved 60vh while college results are loading. Previously the funding calculator and research note briefly appeared in the initial viewport, then moved away when rows arrived. A held-response browser regression now checks this exact condition.
- Fixed low-contrast rank text in Deadlines, Funding and SAT & aid (75 visible instances across the three default views). All ranks now inherit the same readable secondary ink.
- Removed 52 obsolete campus/garden illustration rules (no corresponding markup), unused path-card JavaScript, leftover reveal styles and introductory/card entrances. Reduced the base stylesheet by 2,990 bytes without a runtime dependency.
- Consolidated shared control/panel/dialog radii into three named tokens in the final theme. Deliberate shapes such as the cat dock and chat bubbles retain their own geometry. Historical CSS overrides still exist; this is not a claim of a complete stylesheet rewrite.
- University profile fonts now use `font-display:swap`; profile section links have 44px targets and a visible focus ring.
- Booboo's hosted instructions now explicitly assess the student's situation like an experienced admissions manager, distinguish academic fit/affordability/application round, separate application/aid/decision dates, and request an actual draft before essay review. It remains an AI adviser, not a college employee. The optional on-device adviser uses the same professional AI identity. This is instruction tuning, not model training or fine-tuning.
- Temporary service failures are marked as errors and excluded from later model conversation payloads. Student questions remain; the next request no longer treats “Booboo is busy” as counselling content. Browser regression added.

## Load test

Run from the authenticated checkout after installing the existing backend dependencies:

```sh
npm ci --prefix cloudflare --ignore-scripts --no-audit --no-fund
node capacity-check.mjs /tmp/navora-capacity.json
```

The script binds only to `127.0.0.1` on an ephemeral port and cannot be aimed at an external URL. It preloads and gzips 19 real site assets, records and profiles in memory. All 1,000 HTTP virtual users start together and each loads two sequential rounds. It does not execute JavaScript, sign in or use Firestore.

| Local measurement | Result |
| --- | ---: |
| Concurrent virtual sessions / peak client requests | 1,000 / 1,000 |
| HTTP requests | 38,000 |
| HTTP 200 / errors | 38,000 / 0 |
| Duration | 2.177 seconds |
| Request p50 / p95 / p99 | 2 / 6 / 1,074 ms |
| Session p95 | 2,151 ms |
| Gzipped fixture response bodies | 569.37 MiB |

Raw output: [local-1000.json](local-1000.json). This short burst measures the local fixture and client together. Precompression and warm memory omit storage work. It is **not** sustained production traffic, 1,000 rendered browsers, a GitHub CDN benchmark, a WAN/slow-client test or an uptime guarantee. Timing varies by machine; no claim of improved throughput is based on comparing separate runs.

The same script dispatches 1,000 requests to the actual Worker handler with synthetic identities and mocked auth, AI and rate-limit bindings. Its single-location 20-request gate returns **20 HTTP 200 and 980 HTTP 429**, invokes mocked inference only 20 times, preserves `Retry-After: 60` and `Cache-Control: no-store`, and fails if rejected requests invoke inference. This validates graceful admission behavior, not Cloudflare's actual rate limiter, JWT throughput or GPU concurrency. Production JWT verification is covered separately using disposable real signed test tokens.

This local test is now part of the source-check workflow, with no external test traffic or model use.

## Browser profiling

A reproducible optional profiler is included:

```sh
NODE_PATH=/path/to/isolated/playwright/node_modules node performance-browser-check.cjs /tmp/navora-browser-lab.json
```

It starts a local Python fixture, uses six fresh browser contexts at 375/1280px, CPU 4x slowdown and a 150ms/200KB-per-second network, and records LCP, CLS, long tasks, directory readiness and automated search wall time. Pass a third argument with the public site URL for a small production sample. Local Chrome installations may require `chromium.launch({channel:'chrome'})`; CI uses its installed Chromium. No production load test or authenticated data operation is involved.

Recorded [before/after browser samples](browser-lab.json):

| Three-run local medians | Before | After |
| --- | ---: | ---: |
| Mobile CLS | 0.12814 | 0.00036 |
| Desktop CLS | 0.24589 | 0.00314 |
| Mobile directory ready | 12,557 ms | 12,544 ms |
| Desktop directory ready | 12,552 ms | 12,553 ms |
| Mobile automated search wall time | 44 ms | 44 ms |
| Desktop automated search wall time | 42 ms | 44 ms |

Startup speed did not materially improve in the uncompressed, bandwidth-limited fixture. Desktop LCP changed from approximately 2.47s to 12.31s because the former funding-form candidate no longer flashes before real results; directory readiness did not regress. It would be misleading to claim an equivalent-content LCP speedup or to hide this change. Production compression matters: the four pre-deployment hosted baseline samples reached results in 5.42–6.26s under the same artificial throttling. A speculative JSON preload was tested and removed because it produced no useful improvement.

These are short lab samples, not field Core Web Vitals, measured INP, or a physical-device benchmark. The decoded initial resource footprint remains about 2.43MB; a future lightweight list-data split would require separate data-parity and profile-loading work rather than stripping required admissions evidence during this patch.

## Functional and accessibility checks

- Six routes × four widths (375, 768, 1280, 1920) × two OS color preferences: 48 overflow checks. Product retains its intentional light palette under dark OS settings.
- axe WCAG A/AA checks across 11 states at both 375 and 1280px: zero automated violations after the fixes. States include both directories, three data views, Tracker, expanded university, college modal, chat and both static profile types. This is not a full screen-reader certification.
- Existing five Chromium suites passed: all 200 college logo/name interactions, filters, profiles, university tracking, private account isolation, cat/keyboard/reduced-motion behavior, cloud-chat presentation, quota failures, funding calculation and 200 university logo decodes.
- Expanded tests cover loading-space reservation, enlarged funding fields, valid active directory links and exclusion of service failures from model context.
- Catalog/source checks, generated-profile parity and Worker auth/quota tests passed. School facts, ranking, source dates, missing-data markers and private database permissions are unchanged.
- Updated Worker deployed successfully as version `b29747e4-9fa6-4262-92d8-7315c1e6a6c7`. A missing-token smoke request must still return 401; there is no test-auth bypass in production.

## What “free” permits

Checked official documentation on December 23, 2026:

- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): 100GB/month soft bandwidth limit; Pages may return 429. A concurrency guarantee is not published there. Static browsing does not require a Firestore read per page, but traffic still consumes hosting bandwidth.
- [Firestore quota](https://firebase.google.com/docs/firestore/quotas): free database allowance includes 50,000 document reads and 20,000 writes per day, and 10GiB/month outbound transfer. For scale only: 1,000 people each making 20 document writes would consume the entire stated daily write allowance, before any other writes. Listener/reconnect/security-rule behavior can add reads; this arithmetic is not a capacity test. Owner-only rules remain unchanged.
- [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/): 100,000 Worker requests per day, with a per-invocation CPU allowance. Authentication and inference do not become unlimited because the frontend is static.
- [Workers AI allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/): 10,000 Neurons/day on Free, after which further operations fail. Neurons are model/token dependent, not one free request each. No fixed number of successful chats can be promised.
- Existing application guards remain 6 requests/user/minute and approximately 20/site/minute **per location**, not a globally exact counter. Free AI quota is the account-wide hard stop under the owner's previously confirmed Free plan. Limited CLI authorization cannot independently verify the subscription; no billing changes were made.

## Remaining limits

A production 1,000-user guarantee is **not established**. No 1,000-account OAuth run, production Firestore stress, live 1,000-request AI burst, sustained distributed soak, physical phones or full assistive-technology audit was performed. Automated Google sign-in uses a mock provider; live inference quality for the newly tuned instructions was not re-certified in this pass. A local model probe was attempted, but Wrangler reported that the AI binding requires remote execution; the temporary probe was stopped and removed, without changing production authentication. Earlier real-model checks are documented separately in [the Booboo validation report](../booboo-cloudflare-validation.md).

The original owner-approved lavender/glass, tulip identity, calendar placeholders, cat size/placement, 12px replies and navigation positions remain. Header height is a deliberate tradeoff with those requested controls. No user-facing copy was rewritten in this pass.
